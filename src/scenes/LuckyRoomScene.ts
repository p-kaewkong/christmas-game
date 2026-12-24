import * as Phaser from "phaser"
import { SHAKE_RADIUS, SHELF_ITEMS } from "../data/luckyRoom"
import { Lucky } from "../objects/Lucky"
import { progress, saveScene } from "../state/progress"
import { addBackButton, addMessage } from "../ui"

// search the shelves → shake the treat near Lucky → take the ticket
type Phase = "search" | "shake" | "done"

export class LuckyRoomScene extends Phaser.Scene {
	private phase: Phase = "search"
	private message!: Phaser.GameObjects.Text
	private lucky!: Lucky

	constructor() {
		super("LuckyRoom")
	}

	create() {
		this.phase = progress.hasTicket ? "done" : "search"
		this.drawRoom()
		this.message = addMessage(this, 180, 70)
		this.lucky = new Lucky(this, progress.hasTicket, () => {
			this.lucky.rollOver()
			this.message.setText("ลักกี้: Zzz... ไม่ลุกหรอก")
		})
		addBackButton(this)

		if (this.phase === "done") {
			this.showTicket()
			return
		}
		this.message.setText("ลักกี้หลับทับกล่องของขวัญ\nลองหาของโปรดบนชั้นดูสิ")
		this.addShelfItems()
	}

	update(_time: number, delta: number) {
		if (this.phase === "shake") this.lucky.update(delta / 1000)
	}

	private drawRoom() {
		this.add.rectangle(180, 320, 360, 640, 0x4a3f5c) // wall
		this.add.rectangle(180, 145, 240, 70, 0xbcd4ea) // window
		this.add.rectangle(180, 332, 240, 12, 0xc98b5a) // table
		this.add.rectangle(180, 302, 90, 48, 0xe05a5a) // gift box
		this.add.rectangle(180, 302, 10, 48, 0xffd98a) // ribbon
		this.add.rectangle(180, 512, 280, 180, 0x9c6b3f) // shelves
		this.add.rectangle(180, 512, 280, 6, 0x6b4226)
	}

	private addShelfItems() {
		for (const item of SHELF_ITEMS) {
			const shape = this.add
				.rectangle(item.x, item.y, 48, 48, item.color)
				.setInteractive()
			shape.on("pointerup", () => {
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
		this.message.setText("เจอขนมแมวเลียแล้ว!\nลากไปเขย่าใกล้ๆ ลักกี้")
		this.lucky.showRing()

		const treat = this.add
			.rectangle(x, y, 60, 22, 0xff9fb0)
			.setAngle(-20)
			.setInteractive({ draggable: true })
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
		saveScene("LuckyRoom") // save now, so closing the game here loses nothing
		this.message.setText("ลักกี้ยอมลุกแล้ว!")
		this.time.delayedCall(1200, () => this.showTicket())
	}

	private showTicket() {
		this.message.setText("ในกล่องมีตั๋วคอนเสิร์ต!\nแตะตั๋วเพื่อไปดูที่ทางเดิน")
		const ticket = this.add
			.text(180, 290, "🎫 TICKET", {
				fontSize: "20px",
				color: "#333",
				backgroundColor: "#ffd98a",
				padding: { x: 14, y: 14 },
			})
			.setOrigin(0.5)
			.setInteractive({ useHandCursor: true })
		ticket.on("pointerup", () => this.scene.start("Hallway"))
		this.tweens.add({ targets: ticket, y: 225, duration: 600 })
	}
}
