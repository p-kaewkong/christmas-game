import * as Phaser from "phaser"
import { MessageBox } from "../objects/MessageBox"
import { SHAKE_RADIUS, SHELF_ITEMS } from "../data/luckyRoom"
import { BED, Lucky } from "../objects/Lucky"
import { progress, saveScene } from "../state/progress"
import {
	addBackground,
	addNavbar,
	addProp,
	enableRoomScroll,
} from "../ui"
import { SCREEN_WIDTH } from "../constant"

const LUCKY_VIEW = BED.x - SCREEN_WIDTH / 2 // camera position with Lucky in the middle
const TREAT_START = { x: BED.x - 90, y: 300 } // in view, but too far away to smell

const ITEM_SCALE = 0.75 // fits a shelf box
const TICKET_SCALE = 1.5

// search the shelves → shake the treat near Lucky → take the ticket
type Phase = "search" | "shake" | "done"

export class LuckyRoomScene extends Phaser.Scene {
	private phase: Phase = "search"
	private message!: MessageBox
	private lucky!: Lucky
	private roomLocked = false // true while the finger is shaking the treat

	constructor() {
		super("LuckyRoom")
	}

	create() {
		this.phase = progress.hasTicket ? "done" : "search"
		addBackground(this, "luckyRoom")
		this.roomLocked = false
		enableRoomScroll(this, () => !this.roomLocked)
		this.cameras.main.scrollX = LUCKY_VIEW
		this.message = new MessageBox(this, 66)
		this.lucky = new Lucky(this, progress.hasTicket, () => {
			this.lucky.rollOver()
			this.message.setText("ลักกี้: Zzz... ไม่ลุกหรอก")
		})
		addNavbar(this, { title: "ห้องลักกี้" })

		if (this.phase === "done") {
			this.showTicket()
			return
		}
		this.message.setText("ลักกี้หลับทับกล่องของขวัญ\nปัดจอไปหาของโปรดบนชั้นดูสิ")
		this.addShelfItems()
	}

	update(_time: number, delta: number) {
		if (this.phase === "shake") this.lucky.update(delta / 1000)
	}

	private addShelfItems() {
		for (const item of SHELF_ITEMS) {
			const shape = addProp(
				this,
				item.x,
				item.y,
				item.prop,
				ITEM_SCALE,
			).setInteractive()
			shape.on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				if (this.phase !== "search") return
				if (item.isTreat) {
					shape.destroy()
					this.startShaking(item.x, item.y)
				} else {
					this.message.setText(item.line)
				}
			})
		}
	}

	private startShaking(x: number, y: number) {
		this.phase = "shake"
		this.roomLocked = true
		this.message.setText("เจอขนมแมวเลียแล้ว!\nลากไปเขย่าใกล้ๆ ลักกี้")
		this.lucky.showRing()

		const treat = addProp(this, x, y, "treatOpen").setDepth(2)
		// Walk back to Lucky with the treat; it can be dragged once we are there
		this.tweens.add({
			targets: this.cameras.main,
			scrollX: LUCKY_VIEW,
			duration: 900,
			ease: "Sine.easeInOut",
		})
		this.tweens.add({
			targets: treat,
			...TREAT_START,
			duration: 900,
			ease: "Sine.easeInOut",
			onComplete: () => treat.setInteractive({ draggable: true }),
		})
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
		ticket.on("pointerup", () => this.scene.start("Hallway"))
		this.tweens.add({ targets: ticket, y: BED.y - 60, duration: 600 })
	}
}
