import * as Phaser from "phaser"
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../constant"
import type { Item } from "../data/catsRoom"
import type { Cat } from "../objects/Cat"
import { CatSprite } from "../objects/CatSprite"
import { ItemPicker } from "../objects/ItemPicker"
import { addBackground, addMessage, addNavbar } from "../ui"

const ZOOM = 3
const CAT_X = SCREEN_WIDTH / 2
const FLOOR_Y = 440 // where the cat's paws are on the screen
const FLY_MS = 450
const HAPPY_MS = 1700
const RUN_AWAY_MS = 1100

// Close-up of one cat. It runs on top of the paused CatsRoom, so the other cats
// stay where they are: start it with launch(), and it resumes the room by itself.
export class CatchScene extends Phaser.Scene {
	private cat!: Cat
	private body?: CatSprite | Phaser.GameObjects.Rectangle
	private message!: Phaser.GameObjects.Text
	private picker!: ItemPicker

	constructor() {
		super("Catch")
	}

	create(data: { cat: Cat }) {
		this.cat = data.cat
		this.cameras.main.fadeIn(250, 255, 255, 255)
		this.drawCloseUp()

		this.message = addMessage(this, CAT_X, 108)
		this.message.setFontSize(20)
		this.message.setText(`${this.cat.name} โผล่มาแล้ว!\nอยากได้อะไรนะ?`)

		this.picker = new ItemPicker(this, (item, icon) => this.give(item, icon))
		// The cross lets the cat go: it hides somewhere else
		addNavbar(this, {
			title: "จับแมว",
			icon: "navClose",
			onBack: () => {
				this.cat.hide()
				this.backToRoom()
			},
		})
	}

	// The same room picture, but three times bigger and with the cat in the middle
	private drawCloseUp() {
		const { found, inFront, pose } = this.cat.place
		const left = CAT_X - found.x * ZOOM
		const top = FLOOR_Y - found.y * ZOOM
		addBackground(this, "catsRoom")?.setPosition(left, top).setScale(ZOOM)
		this.add
			.rectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 0x1a0c10, 0.35)
			.setOrigin(0)

		const sprite = CatSprite.create(this, this.cat.id)
		if (pose === "lie") sprite?.lieDown()
		this.body =
			sprite ?? this.add.rectangle(0, 0, 32, 50, 0xffffff).setOrigin(0.5, 1)
		this.body.setPosition(CAT_X, FLOOR_Y).setScale(ZOOM)

		const front = addBackground(this, "catsRoomFront")
		front?.setPosition(left, top).setScale(ZOOM)
		if (front && inFront) this.children.moveAbove(this.body, front)
	}

	private give(item: Item, icon: Phaser.GameObjects.Image) {
		this.picker.disable()
		this.tweens.add({
			targets: icon,
			x: CAT_X,
			y: FLOOR_Y - 70,
			angle: 360,
			duration: FLY_MS,
			ease: "Quad.easeOut",
			onComplete: () => {
				icon.setVisible(false)
				if (this.cat.likes(item)) this.catchCat()
				else this.runAway()
			},
		})
	}

	private catchCat() {
		this.cat.catch() // saves now, so closing the game here loses nothing
		this.message.setText(`จับ ${this.cat.name} ได้แล้ว!`)
		if (this.body instanceof CatSprite && this.cat.place.pose === "sit")
			this.body.cheer()
		this.tweens.add({
			targets: this.body,
			y: FLOOR_Y - 18,
			duration: 160,
			yoyo: true,
			repeat: 2,
		})
		for (const [i, x] of [-70, 0, 70].entries()) this.showHeart(CAT_X + x, i * 180)
		this.time.delayedCall(HAPPY_MS, () => this.backToRoom())
	}

	private runAway() {
		this.cat.hide()
		this.message.setText(`${this.cat.name} ไม่ชอบ!\nวิ่งไปซ่อนที่อื่นแล้ว`)
		// Shakes its head, then fades away
		this.tweens.chain({
			targets: this.body,
			tweens: [
				{ x: CAT_X - 10, duration: 60, yoyo: true, repeat: 3 },
				{ x: CAT_X + 120, alpha: 0, duration: 350, ease: "Quad.easeIn" },
			],
		})
		this.time.delayedCall(RUN_AWAY_MS, () => this.backToRoom())
	}

	private showHeart(x: number, delay: number) {
		const heart = this.add
			.text(x, FLOOR_Y - 170, "❤️", { fontSize: "32px", padding: { y: 8 } })
			.setOrigin(0.5)
			.setScale(0)
		this.tweens.add({ targets: heart, scale: 1, delay, duration: 200 })
		this.tweens.add({
			targets: heart,
			y: FLOOR_Y - 240,
			alpha: 0,
			delay: delay + 200,
			duration: 1100,
		})
	}

	private backToRoom() {
		this.scene.resume("CatsRoom")
		this.scene.stop()
	}
}
