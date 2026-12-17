import * as Phaser from "phaser"
import { addBackButton } from "../ui"
import { PANEL_COLORS, ROOM_WIDTH, SCREEN_WIDTH } from "../constant"
import { CAT_TOTAL, HIDING_SPOTS } from "../data"
import { isCatsRoomDone, progress, saveScene } from "../state/progress"
export class CatsRoomScene extends Phaser.Scene {
	constructor() {
		super("CatsRoom")
	}

	create() {
		// Add Back Button
		addBackButton(this)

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
		})

		// Camera Movement
		const camera = this.cameras.main
		camera.setBounds(0, 0, ROOM_WIDTH, height)

		this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
			if (!pointer.isDown) return
			// Scroll the camera based on the pointer movement
			camera.scrollX -= pointer.x - pointer.prevPosition.x
		})

		// Entity hiding Spots
		const counter = this.add
			.text(SCREEN_WIDTH - 20, 20, "", { fontSize: "20px", color: "#fff" })
			.setOrigin(1, 0)
			.setScrollFactor(0) // Fixed position on the screen
		const updateCounter = () => {
			counter.setText(
				`Found: ${progress.foundCatsInCatsRoom.size}/${CAT_TOTAL}`,
			)
			if (isCatsRoomDone()) saveScene("CatsRoom")
		}
		updateCounter()

		const foundText = this.add
			.text(180, 100, "", {
				fontSize: "16px",
				color: "#fff",
			})
			.setOrigin(0.5)
			.setScrollFactor(0)

		for (const spot of HIDING_SPOTS) {
			const rect = this.add
				.rectangle(
					spot.x,
					spot.y,
					spot.w,
					spot.h,
					progress.foundCatsInCatsRoom.has(spot.id) ? 0x00ffcc : 0xbb00aa,
				)
				.setInteractive()
			rect.on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				if (spot.catName) {
					if (!progress.foundCatsInCatsRoom.has(spot.id)) {
						progress.foundCatsInCatsRoom.add(spot.id)
						updateCounter()
						foundText.setText(spot.catName)
						rect.setFillStyle(0x00ffcc)
					}
				} else if (spot.decoyLine) {
					foundText.setText(spot.decoyLine)
				}
			})
		}
	}
}
