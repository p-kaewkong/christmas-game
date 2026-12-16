import * as Phaser from "phaser"
import "./style.css"

const SCREEN_WIDTH = 360
const SCREEN_HEIGHT = 640
const PANEL_COLORS = [0xff0000, 0x00ff00, 0x0000ff]
const ROOM_WIDTH = SCREEN_WIDTH * PANEL_COLORS.length

class RoomScene extends Phaser.Scene {
	constructor() {
		super("RoomScene")
	}

	create() {
		const { width, height } = this.scale
		const colors = [0xff0000, 0x00ff00, 0x0000ff]

		colors.forEach((color, idx) => {
			this.add.rectangle(
				idx * width + width / 2,
				height / 2,
				width,
				height,
				color,
			)
			this.add.text(idx * width + 20, 20, `Panel ${idx + 1}`, {
				fontSize: "24px",
				color: "#fff",
			})
		})

		// Add hiding spot which is far to the right
		this.add.rectangle(900, 500, 80, 60, 0xffcc00)

		const camera = this.cameras.main
		camera.setBounds(0, 0, ROOM_WIDTH, height)

		this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
			if (!pointer.isDown) return
			// Scroll the camera based on the pointer movement
			const diffX = pointer.x - pointer.prevPosition.x

			camera.scrollX = Phaser.Math.Clamp(
				camera.scrollX - diffX,
				0,
				ROOM_WIDTH - camera.width,
			)
		})

		// Click event
		this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
			console.log(`screen x: ${pointer.x}, world x: ${pointer.worldX}`)
		})
	}
}

new Phaser.Game({
	type: Phaser.AUTO,
	parent: "app", // Element ID
	backgroundColor: "#1d2b53",
	pixelArt: true,
	scale: {
		mode: Phaser.Scale.FIT,
		autoCenter: Phaser.Scale.CENTER_BOTH,
		width: SCREEN_WIDTH,
		height: SCREEN_HEIGHT,
	},
	scene: [RoomScene],
})
