import * as Phaser from "phaser"
import "./style.css"
import {
	PANEL_COLORS,
	ROOM_WIDTH,
	SCREEN_HEIGHT,
	SCREEN_WIDTH,
} from "./constant"
import { CAT_TOTAL, CAT_SPOTS, type HidingSpot } from "./data"

class RoomScene extends Phaser.Scene {
	constructor() {
		super("RoomScene")
	}

	create() {
		// Screens
		const { width, height } = this.scale

		PANEL_COLORS.forEach((color, idx) => {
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

		// Camera Movement
		const camera = this.cameras.main
		camera.setBounds(0, 0, ROOM_WIDTH, height)

		this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
			if (!pointer.isDown) return
			// Scroll the camera based on the pointer movement
			camera.scrollX -= pointer.x - pointer.prevPosition.x
		})

		// Click event
		this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
			console.log(`screen x: ${pointer.x}, world x: ${pointer.worldX}`)
		})

		// Entity hiding Spots
		const found = new Set<string>()
		const counter = this.add
			.text(SCREEN_WIDTH - 20, 20, "", { fontSize: "20px", color: "#fff" })
			.setOrigin(1, 0)
			.setScrollFactor(0) // Fixed position on the screen
		const updateCounter = () => {
			counter.setText(`Found: ${found.size}/${CAT_TOTAL}`)
		}
		updateCounter()
		let hidingSpots: HidingSpot[] = [...CAT_SPOTS]
		hidingSpots.push(
			{
				id: "decoy1",
				x: 100,
				y: 100,
				w: 20,
				h: 20,
				decoyLine: "This is a decoy!",
			},
			{
				id: "decoy2",
				x: 200,
				y: 300,
				w: 20,
				h: 20,
				decoyLine: "Another decoy here!",
			},
		)

		for (const spot of hidingSpots) {
			const rect = this.add
				.rectangle(spot.x, spot.y, spot.w, spot.h, 0xffcc00)
				.setInteractive()
			rect.on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				if (spot.catName) {
					if (spot.id && !found.has(spot.id)) {
						found.add(spot.id)
						updateCounter()
						this.add.text(spot.x, spot.y - 20, `Found ${spot.catName}!`, {
							fontSize: "16px",
							color: "#fff",
						})
					}
				} else if (spot.decoyLine) {
					this.add.text(spot.x, spot.y - 20, spot.decoyLine, {
						fontSize: "16px",
						color: "#fff",
					})
				}
			})
		}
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
