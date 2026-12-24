import * as Phaser from "phaser"
import { resetProgress } from "../state/progress"

export class OpeningScene extends Phaser.Scene {
	constructor() {
		super("Opening")
	}

	create() {
		// Debug shortcut: ?scene=CatsRoom → jump straight there
		const params = new URLSearchParams(location.search)
		if (params.has("reset")) resetProgress() // Debug: ?reset → new game
		const jump = params.get("scene")
		if (jump) {
			this.scene.start(jump)
			return
		}

		// placeholder townhouse
		this.add.rectangle(180, 380, 260, 400, 0xf3e3c8)

		const date = this.add
			.text(180, 60, "", { fontSize: "28px", color: "#fff" })
			.setOrigin(0.5)
		const time = this.add
			.text(180, 100, "", { fontSize: "22px", color: "#fff" })
			.setOrigin(0.5)

		const tick = () => {
			const d = new Date()
			const pad = (n: number) => String(n).padStart(2, "0")
			date.text = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
			time.text = `${pad(d.getHours())}:${pad(d.getMinutes())}`
		}
		tick()
		this.time.addEvent({
			delay: 1000,
			loop: true,
			callback: tick,
		})

		this.add
			.text(180, 600, "Tap To Start", { fontSize: "18px", color: "#fff" })
			.setOrigin(0.5)
		this.input.once("pointerdown", () => {
			this.scene.start("Hallway")
		})
	}
}
