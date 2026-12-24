import * as Phaser from "phaser"
import { ITEMS, type Item } from "../data/catsRoom"

export class ItemPicker {
	private buttons: Phaser.GameObjects.Text[] = []

	constructor(scene: Phaser.Scene, onPick: (item: Item) => void) {
		const { width, height } = scene.scale
		const slot = width / ITEMS.length

		ITEMS.forEach((item, idx) => {
			const button = scene.add
				.text(slot * idx + slot / 2, height - 50, item.label, {
					fontSize: "14px",
					color: "#000",
					backgroundColor: "#ffd98a",
					padding: { x: 6, y: 14 },
				})
				.setOrigin(0.5)
				.setScrollFactor(0)
				.setInteractive()

			button.on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				onPick(item.id)
			})
			this.buttons.push(button)
		})

		this.hide()
	}

	show() {
		this.buttons.forEach((button) => {
			button.setVisible(true)
		})
	}

	hide() {
		this.buttons.forEach((button) => {
			button.setVisible(false)
		})
	}
}
