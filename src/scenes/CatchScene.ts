import * as Phaser from "phaser"
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../constant"
import type { Item } from "../data/catsRoom"
import type { Cat } from "../objects/Cat"
import { CatSprite } from "../objects/CatSprite"
import { playHiss, playMeow, playMrrow } from "../objects/catSounds"
import { showAngryEmote, showHappyEmote } from "../objects/emotes"
import { MessageBox } from "../objects/MessageBox"
import { ItemPicker } from "../objects/ItemPicker"
import { addBackground, addNavbar, fadeOut } from "../ui"

const ZOOM = 3
const CAT_X = SCREEN_WIDTH / 2
const FLOOR_Y = 440 // where the cat's paws are on the screen
const HEAD_HEIGHT = { sit: 52, lie: 28 } // from the paws to the ears, in the drawing
const FLY_MS = 450
const HAPPY_MS = 1800
const ANGRY_MS = 900
const RUN_MS = 750

// Close-up of one cat. It runs on top of the paused CatsRoom, so the other cats
// stay where they are: start it with launch(), and it resumes the room by itself.
export class CatchScene extends Phaser.Scene {
	private cat!: Cat
	private body?: CatSprite | Phaser.GameObjects.Rectangle
	private message!: MessageBox
	private picker!: ItemPicker

	constructor() {
		super("Catch")
	}

	create(data: { cat: Cat }) {
		this.cat = data.cat
		this.cameras.main.fadeIn(250, 255, 255, 255)
		this.drawCloseUp()

		this.message = new MessageBox(this, 66)
		this.message.setText(`${this.cat.name}โผล่มาแล้ว!\nเลือกของที่น้องชอบ`)
		playMrrow(this)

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
		this.body =
			sprite ?? this.add.rectangle(0, 0, 32, 50, 0xffffff).setOrigin(0.5, 1)
		this.body.setPosition(CAT_X, FLOOR_Y).setScale(ZOOM)
		if (pose === "lie") {
			sprite?.lieDown()
			sprite?.breathe()
		}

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
				if (this.cat.likes(item)) {
					icon.setVisible(false)
					this.catchCat()
				} else this.runAway(icon)
			},
		})
	}

	private catchCat() {
		this.cat.catch() // saves now, so closing the game here loses nothing
		this.message.setText(`จับ ${this.cat.name} ได้แล้ว!`)
		if (this.body instanceof CatSprite) this.body.cheer(HAPPY_MS)
		this.tweens.add({
			targets: this.body,
			y: FLOOR_Y - 18,
			duration: 160,
			yoyo: true,
			repeat: 2,
		})
		playMeow(this, this.cat.id)
		showHappyEmote(this, CAT_X, this.headY, ZOOM)
		this.time.delayedCall(HAPPY_MS, () => this.backToRoom())
	}

	private runAway(icon: Phaser.GameObjects.Image) {
		playHiss(this)
		showAngryEmote(this, CAT_X, this.headY, ZOOM) // before hide(): that changes the place
		this.cat.hide()
		this.message.setText(`${this.cat.name} ไม่ชอบ!\nวิ่งไปซ่อนที่อื่นแล้ว`)
		// The cat knocks the item away
		this.tweens.add({ targets: icon, x: CAT_X - 150, angle: 0, duration: 550 })
		this.tweens.add({
			targets: icon,
			y: FLOOR_Y + 20,
			alpha: 0,
			duration: 550,
			ease: "Back.easeIn",
		})
		// Shakes with anger, then turns and runs out of the picture
		this.tweens.add({
			targets: this.body,
			x: CAT_X - 9,
			duration: 50,
			yoyo: true,
			repeat: ANGRY_MS / 100 - 1,
			onComplete: () => {
				if (this.body instanceof CatSprite) this.body.walk("right", 2)
				this.tweens.add({
					targets: this.body,
					x: SCREEN_WIDTH + 33 * ZOOM,
					duration: RUN_MS,
					ease: "Quad.easeIn",
					onComplete: () => this.backToRoom(),
				})
			},
		})
	}

	private get headY() {
		return FLOOR_Y - HEAD_HEIGHT[this.cat.place.pose] * ZOOM
	}

	private backToRoom() {
		fadeOut(this, () => {
			this.scene.resume("CatsRoom")
			this.scene.stop()
		})
	}
}
