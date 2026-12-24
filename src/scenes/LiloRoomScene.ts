import * as Phaser from "phaser"
import { addBackButton } from "../ui"
import { LiloShadow } from "../objects/LiloShadow"
import { progress, saveScene } from "../state/progress"
import { SHADOWS } from "../data/liloRoom"

export class LiloRoomScene extends Phaser.Scene {
	private shadows: LiloShadow[] = []
	private message!: Phaser.GameObjects.Text

	constructor() {
		super("LiloRoom")
	}

	create() {
		this.shadows = [] // create() runs on EVERY entry, so start clean
		const { width, height } = this.scale
		const real_lilo_index = Math.floor(Math.random() * SHADOWS.length)

		this.add.rectangle(width / 2, height / 2, width, height, 0x111122) // dark room
		this.add.rectangle(width / 2, 420, 260, 160, 0x2a3a5a) // bed
		this.message = this.add
			.text(width / 2, 100, "", { fontSize: "16px", color: "#fff" })
			.setOrigin(0.5)

		if (progress.liloRoomDone) {
			// TODO 8: draw Lilo beside the bed (a dark grey rectangle at x 300, y 520)
			//         and a short message, then the back button, then return
			this.add.rectangle(300, 520, 90, 110, 0x333333)
			this.message.setText("Lilo ลงจากเตียงแล้ว")
			addBackButton(this)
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

		addBackButton(this)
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
