import * as Phaser from "phaser"
import { addBackground, addMessage, addNavbar } from "../ui"
import { CatSprite } from "../objects/CatSprite"
import { LiloShadow } from "../objects/LiloShadow"
import { progress, saveScene } from "../state/progress"
import { LILO_SCALE, LILO_SEAT, SHADOWS } from "../data/liloRoom"

export class LiloRoomScene extends Phaser.Scene {
	private shadows: LiloShadow[] = []
	private message!: Phaser.GameObjects.Text

	constructor() {
		super("LiloRoom")
	}

	create() {
		this.shadows = [] // create() runs on EVERY entry, so start clean
		const { width } = this.scale
		const real_lilo_index = Math.floor(Math.random() * SHADOWS.length)

		addBackground(this, "liloRoom")
		this.message = addMessage(this, width / 2, 100)

		if (progress.liloRoomDone) {
			const lilo =
				CatSprite.create(this, "lilo") ??
				this.add.rectangle(0, 0, 45, 55, 0x333333).setOrigin(0.5, 1)
			lilo.setPosition(LILO_SEAT.x, LILO_SEAT.y).setScale(LILO_SCALE)
			this.message.setText("Lilo ลงจากเตียงแล้ว")
			addNavbar(this, { title: "ห้องลีโล่" })
			return
		}

		this.cameras.main.shake(300, 0.01) // Lilo jumps on you!
		this.message.setText("มีอะไรกระโดดใส่! แตะเงาให้วงเต็ม")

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
		// fake → message "Lilo left you a gift 💩", this.cameras.main.shake(200, 0.02)
		if (shadow.isReal) {
			this.message.setText("เจอ Lilo แล้ว!")
			saveScene("LiloRoom")
			for (const other of this.shadows) {
				if (!other.isReal) other.hide()
			}
		} else {
			this.message.setText("Lilo left you a gift 💩")
			this.cameras.main.shake(200, 0.02)
		}
	}
}
