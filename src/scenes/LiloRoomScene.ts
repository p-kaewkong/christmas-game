import * as Phaser from "phaser"
import { playMusic } from "../objects/backgroundMusic"
import { addBackground, addNavbar, FADE_IN_MS, fadeIn } from "../ui"
import { CatSprite } from "../objects/CatSprite"
import { MessageBox } from "../objects/MessageBox"
import { fallAsleep } from "../objects/liloSleep"
import { LiloShadow } from "../objects/LiloShadow"
import { progress, saveScene } from "../state/progress"
import { LILO_BED_SPOT, LILO_SCALE, SHADOWS } from "../data/liloRoom"

export class LiloRoomScene extends Phaser.Scene {
	private shadows: LiloShadow[] = []
	private message!: MessageBox

	constructor() {
		super("LiloRoom")
	}

	create() {
		playMusic()
		fadeIn(this)
		this.shadows = [] // create() runs on EVERY entry, so start clean
		const real_lilo_index = Math.floor(Math.random() * SHADOWS.length)

		addBackground(this, "liloRoom")
		this.message = new MessageBox(this, 66)

		if (progress.liloRoomDone) {
			const { x, y } = LILO_BED_SPOT
			const lilo = CatSprite.create(this, "lilo")
			if (lilo) fallAsleep(this, lilo.setPosition(x, y).setScale(LILO_SCALE))
			else this.add.ellipse(x, y, 110, 60, 0x333333).setOrigin(0.5, 1)
			this.message.setText("ลีโล่หลับอยู่ข้างๆ คุณ")
			addNavbar(this, { title: "ห้องลีโล่" })
			return
		}

		// Lilo jumps on you, as soon as you can see the room
		this.time.delayedCall(FADE_IN_MS, () => this.cameras.main.shake(300, 0.01))
		this.message.setText("มีอะไรอยู่บนตัวคุณ")

		SHADOWS.forEach((spot, idx) => {
			// TODO 9: new LiloShadow(...) with isReal = idx === REAL_LILO_INDEX,
			//         onRevealed → this.onRevealed(shadow); push it into this.shadows
			const shadow = new LiloShadow(
				this,
				spot.x,
				spot.y,
				idx === real_lilo_index,
				(revealed) => this.onRevealed(revealed),
			)
			this.shadows.push(shadow)
		})

		addNavbar(this, { title: "ห้องลีโล่" })
	}

	update(_time: number, delta: number) {
		const seconds = delta / 1000
		for (const shadow of this.shadows) shadow.update(seconds)
	}

	private onRevealed(shadow: LiloShadow) {
		// TODO 10:
		// real → message "เจอ Lilo แล้ว!", saveScene("LiloRoom"), hide every OTHER shadow
		// fake → message "Lilo left you a gift 💩" (the shadow throws it)
		if (shadow.isReal) {
			this.message.setText("ลีโล่ ลีโล่ววว มาแล้วว!\n")
			saveScene("LiloRoom")
			for (const other of this.shadows) {
				if (!other.isReal) other.hide()
			}
		} else {
			this.message.setText("Lilo left you a gift 💩")
		}
	}
}
