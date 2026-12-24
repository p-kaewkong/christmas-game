import * as Phaser from "phaser"
import { BACKGROUNDS } from "../data/backgrounds"
import { CAT_FRAME_SIZE, CAT_SHEETS } from "../data/catSprites"
import { PROPS } from "../data/props"
import { resetProgress } from "../state/progress"
import { addBackground } from "../ui"

const DOOR_OPEN_MS = 700 // time to see the open door before going in

export class OpeningScene extends Phaser.Scene {
	constructor() {
		super("Opening")
	}

	// Always the first scene, so it loads the pictures of every room
	preload() {
		const loading = this.add
			.text(180, 320, "Loading...", { fontSize: "18px", color: "#fff" })
			.setOrigin(0.5)
		this.load.once(Phaser.Loader.Events.COMPLETE, () => loading.destroy())

		this.load.setPath("assets/bg")
		for (const [key, file] of Object.entries(BACKGROUNDS))
			this.load.image(key, file)

		this.load.setPath("assets/props")
		for (const [key, file] of Object.entries(PROPS)) this.load.image(key, file)

		this.load.setPath("assets/cats")
		for (const [id, sheet] of Object.entries(CAT_SHEETS))
			this.load.spritesheet(id, sheet.file, {
				frameWidth: CAT_FRAME_SIZE,
				frameHeight: CAT_FRAME_SIZE,
			})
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

		addBackground(this, "houseClosed")
		const openDoor = addBackground(this, "houseOpen")?.setVisible(false)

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

		const hint = this.add
			.text(180, 620, "Tap To Start", {
				fontSize: "18px",
				color: "#fff",
				stroke: "#1a1941",
				strokeThickness: 4,
			})
			.setOrigin(0.5)
		this.input.once("pointerdown", () => {
			openDoor?.setVisible(true)
			hint.setVisible(false)
			this.time.delayedCall(DOOR_OPEN_MS, () => this.scene.start("Hallway"))
		})
	}
}
