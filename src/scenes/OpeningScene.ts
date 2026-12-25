import * as Phaser from "phaser"
import { BACKGROUNDS } from "../data/backgrounds"
import { CAT_SOUNDS } from "../data/catSounds"
import { CAT_FRAME_SIZE, CAT_SHEETS } from "../data/catSprites"
import { walkTexture } from "../objects/CatSprite"
import {
	CLOCK_Y,
	FRONT_DOOR,
	LOGO,
	START_MIST,
	TAP_TO_START,
} from "../data/opening"
import { PROPS } from "../data/props"
import { Snow } from "../objects/Snow"
import { resetProgress } from "../state/progress"
import { isSoundOn } from "../state/sound"
import { addBackground, GAME_TEXT } from "../ui"

const FLASH_MS = 400 // the letters blink after the tap
const FLY_IN_MS = 900 // then the door opens and the camera goes in

export class OpeningScene extends Phaser.Scene {
	private snow?: Snow

	constructor() {
		super("Opening")
	}

	// Always the first scene, so it loads the pictures and sounds of every room
	preload() {
		const loading = this.add
			.text(180, 320, "Loading...", { ...GAME_TEXT, fontSize: "18px" })
			.setOrigin(0.5)
		this.load.once(Phaser.Loader.Events.COMPLETE, () => loading.destroy())

		this.load.setPath("assets/bg")
		for (const [key, file] of Object.entries(BACKGROUNDS))
			this.load.image(key, file)

		this.load.setPath("assets/ui")
		this.load.image(LOGO.key, LOGO.file)
		this.load.image(START_MIST.key, START_MIST.file)
		this.load.spritesheet(TAP_TO_START.key, TAP_TO_START.file, TAP_TO_START)

		this.load.setPath("assets/props")
		for (const [key, file] of Object.entries(PROPS)) this.load.image(key, file)

		this.load.setPath("assets/sounds")
		for (const [key, file] of Object.entries(CAT_SOUNDS)) this.load.audio(key, file)

		this.load.setPath("assets/cats")
		for (const [id, sheet] of Object.entries(CAT_SHEETS))
			for (const [key, file] of [[id, sheet.file], [walkTexture(id), sheet.walkFile]])
				this.load.spritesheet(key, file, {
					frameWidth: CAT_FRAME_SIZE,
					frameHeight: CAT_FRAME_SIZE,
				})
	}

	create() {
		this.sound.mute = !isSoundOn()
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

		this.snow = new Snow(this)
		const logo = this.addLogo()
		const clock = this.addClock()
		const mist = this.addMist()
		const letters = this.addTapToStart()

		// A tap anywhere works, not only on the letters
		this.input.once("pointerdown", () => {
			// Fast blink, like an arcade machine after a coin
			this.tweens.killTweensOf(letters)
			for (const letter of letters) letter.setY(TAP_TO_START.y)
			this.tweens.add({
				targets: letters,
				alpha: { from: 1, to: 0 },
				duration: 50,
				yoyo: true,
				repeat: -1,
			})
			this.time.delayedCall(FLASH_MS, () => {
				this.tweens.killTweensOf(letters)
				for (const item of [logo, clock, ...mist, ...letters]) item.setVisible(false)
				openDoor?.setVisible(true)
				this.flyIn()
			})
		})
	}

	update(_time: number, delta: number) {
		this.snow?.update(delta / 1000)
	}

	// Drops in from the top, then floats a little
	private addLogo() {
		const logo = this.add.image(LOGO.x, -60, LOGO.key)
		this.tweens.chain({
			targets: logo,
			tweens: [
				{ y: LOGO.y, duration: 900, ease: "Bounce.easeOut" },
				{
					y: LOGO.y + 3,
					duration: 1600,
					ease: "Sine.easeInOut",
					yoyo: true,
					repeat: -1,
				},
			],
		})
		return logo
	}

	private addClock() {
		const clock = this.add
			.text(180, CLOCK_Y, "", {
				...GAME_TEXT,
				fontSize: "13px",
				stroke: "#1a1941",
				strokeThickness: 3,
			})
			.setOrigin(0.5)
		const tick = () => {
			const d = new Date()
			const pad = (n: number) => String(n).padStart(2, "0")
			const date = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
			clock.setText(`${date}  •  ${pad(d.getHours())}:${pad(d.getMinutes())}`)
		}
		tick()
		this.time.addEvent({ delay: 1000, loop: true, callback: tick })
		return clock
	}

	// Two layers drift past each other, so the mist never looks like a still picture
	private addMist() {
		return [-1, 1].map((side) => {
			const layer = this.add
				.image(180 - side * 10, START_MIST.y, START_MIST.key)
				.setFlipX(side > 0)
				.setAlpha(0.45)
			this.tweens.add({
				targets: layer,
				x: 180 + side * 10,
				alpha: 0.7,
				duration: 3200 + side * 500,
				ease: "Sine.easeInOut",
				yoyo: true,
				repeat: -1,
			})
			return layer
		})
	}

	// The letters jump one after another, like a wave
	private addTapToStart() {
		return TAP_TO_START.letters.map((x, idx) => {
			const letter = this.add.image(180 + x, TAP_TO_START.y, TAP_TO_START.key, idx)
			this.tweens.add({
				targets: letter,
				y: TAP_TO_START.y - 5,
				duration: 220,
				ease: "Quad.easeOut",
				yoyo: true,
				delay: 900 + idx * 70,
				repeat: -1,
				repeatDelay: 1500,
			})
			return letter
		})
	}

	private flyIn() {
		const camera = this.cameras.main
		camera.pan(FRONT_DOOR.x, FRONT_DOOR.y, FLY_IN_MS, "Quad.easeIn")
		camera.zoomTo(4, FLY_IN_MS, "Quad.easeIn")
		camera.fadeOut(FLY_IN_MS, 30, 12, 8)
		this.time.delayedCall(FLY_IN_MS, () =>
			this.scene.start("Hallway", { fromOutside: true }),
		)
	}
}
