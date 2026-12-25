import * as Phaser from "phaser"
import { playMusic } from "../objects/backgroundMusic"
import { MessageBox } from "../objects/MessageBox"
import {
	type Cover,
	ROOM_COVERS,
	SHAKE_RADIUS,
	SHELF_COVERS,
	TREAT_TOTAL,
	TREATS_IN_ROOM,
	TREATS_ON_SHELF,
} from "../data/luckyRoom"
import { BED, Lucky } from "../objects/Lucky"
import { collectTreat, knockAway, mergeTreats } from "../objects/treats"
import { progress, saveScene } from "../state/progress"
import {
	addBackground,
	addNavbar,
	addProp,
	enableRoomScroll,
	fadeIn,
	goToScene,
} from "../ui"
import { SCREEN_WIDTH } from "../constant"

const LUCKY_VIEW = BED.x - SCREEN_WIDTH / 2 // camera position with Lucky in the middle
const ITEM_SCALE = 0.75 // fits a shelf box
const TICKET_SCALE = 1.5

// find the treats → they become one big treat → shake it near Lucky → take the ticket
type Phase = "search" | "merge" | "shake" | "done"

export class LuckyRoomScene extends Phaser.Scene {
	private phase: Phase = "search"
	private message!: MessageBox
	private lucky!: Lucky
	private counter!: Phaser.GameObjects.Text
	private treatCovers: Cover[] = [] // the covers with a treat under them
	private found = 0
	private roomLocked = false // true from the last treat until Lucky is up

	constructor() {
		super("LuckyRoom")
	}

	create() {
		playMusic()
		fadeIn(this)
		this.phase = progress.hasTicket ? "done" : "search"
		addBackground(this, "luckyRoom")
		this.roomLocked = false
		this.found = 0
		enableRoomScroll(this, () => !this.roomLocked)
		this.cameras.main.scrollX = LUCKY_VIEW
		this.message = new MessageBox(this, 66)
		this.lucky = new Lucky(this, progress.hasTicket, () => {
			this.lucky.rollOver()
			this.message.setText("ลักกี้: Zzz... ไม่ลุกหรอก")
		})
		this.counter = addNavbar(this, { title: "ห้องลักกี้" }).status

		if (this.phase === "done") {
			this.showTicket()
			return
		}
		this.message.setText("ลักกี้หลับทับกล่องของขวัญ\nหาขนมแมวเลีย 3 ชิ้นมาล่อสิ")
		this.showCount(0)
		this.addCovers()
	}

	update(_time: number, delta: number) {
		if (this.phase === "shake") this.lucky.update(delta / 1000)
	}

	private addCovers() {
		const shuffle = Phaser.Utils.Array.Shuffle<Cover>
		this.treatCovers = [
			...shuffle([...SHELF_COVERS]).slice(0, TREATS_ON_SHELF),
			...shuffle([...ROOM_COVERS]).slice(0, TREATS_IN_ROOM),
		]
		for (const cover of [...SHELF_COVERS, ...ROOM_COVERS]) {
			const image = addProp(this, cover.x, cover.y, cover.prop, ITEM_SCALE)
			image.setInteractive().on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				if (this.phase !== "search") return
				knockAway(this, image)
				if (this.treatCovers.includes(cover)) this.findTreat(cover)
				else this.message.setText(cover.line)
			})
		}
	}

	private findTreat({ x, y }: Cover) {
		this.found++
		const found = this.found
		const left = TREAT_TOTAL - found
		if (left === 0) {
			this.phase = "merge"
			this.roomLocked = true
		}
		this.message.setText(
			left > 0
				? `เจอขนมแมวเลียแล้ว!\nเหลืออีก ${left} ชิ้น`
				: `ครบ ${TREAT_TOTAL} ชิ้นแล้ว!`,
		)
		collectTreat(this, x, y, () => {
			this.showCount(found)
			if (left === 0) this.goBackWithTreats()
		})
	}

	private showCount(count: number) {
		this.counter.setText(`ขนม ${count}/${TREAT_TOTAL}`)
	}

	// Walk back to Lucky; there the treats become one big treat
	private goBackWithTreats() {
		this.tweens.add({
			targets: this.cameras.main,
			scrollX: LUCKY_VIEW,
			duration: 900,
			ease: "Sine.easeInOut",
			onComplete: () => {
				this.counter.setText("")
				mergeTreats(this, TREAT_TOTAL, (treat) => this.startShaking(treat))
			},
		})
	}

	private startShaking(treat: Phaser.GameObjects.Image) {
		this.phase = "shake"
		this.message.setText("ได้ขนมแมวเลียชิ้นยักษ์!\nลากไปเขย่าใกล้ๆ ลักกี้")
		this.lucky.showRing()
		treat.setInteractive({ draggable: true })
		treat.on(
			"drag",
			(_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
				const moved = Phaser.Math.Distance.Between(
					treat.x,
					treat.y,
					dragX,
					dragY,
				)
				treat.setPosition(dragX, dragY)
				if (this.lucky.distanceTo(dragX, dragY) > SHAKE_RADIUS) return
				if (this.lucky.smell(moved)) {
					treat.destroy()
					this.openGift()
				}
			},
		)
	}

	private openGift() {
		this.phase = "done"
		// The finger is still down from shaking: scroll again only from the next touch
		this.input.once("pointerdown", () => {
			this.roomLocked = false
		})
		saveScene("LuckyRoom") // save now, so closing the game here loses nothing
		this.message.setText("ลักกี้ยอมลุกแล้ว!")
		this.time.delayedCall(1200, () => this.showTicket())
	}

	private showTicket() {
		this.message.setText("ในกล่องมีตั๋วคอนเสิร์ต!\nแตะตั๋วเพื่อไปดูที่ทางเดิน")
		const ticket = addProp(
			this,
			BED.x,
			BED.y + 20,
			"ticket",
			TICKET_SCALE,
		).setInteractive({ useHandCursor: true })
		ticket.on("pointerup", () => goToScene(this, "Hallway"))
		this.tweens.add({ targets: ticket, y: BED.y - 60, duration: 600 })
	}
}
