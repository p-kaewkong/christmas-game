import * as Phaser from "phaser"
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../constant"
import { ITEMS, type Item } from "../data/catsRoom"
import { addProp } from "../ui"

const TRAY_TOP = 500
const CARD = { w: 80, h: 104, y: 566 }

// Four cards at the bottom of the screen. The player can pick one, once.
export class ItemPicker {
	private cards: Phaser.GameObjects.Rectangle[] = []

	constructor(
		scene: Phaser.Scene,
		onPick: (item: Item, icon: Phaser.GameObjects.Image) => void,
	) {
		scene.add
			.rectangle(0, TRAY_TOP, SCREEN_WIDTH, SCREEN_HEIGHT - TRAY_TOP, 0x3a1a1c)
			.setOrigin(0)
		scene.add.rectangle(0, TRAY_TOP, SCREEN_WIDTH, 4, 0xe0a050).setOrigin(0)

		const slot = SCREEN_WIDTH / ITEMS.length
		ITEMS.forEach((item, idx) => {
			const x = slot * idx + slot / 2
			const card = scene.add
				.rectangle(x, CARD.y, CARD.w, CARD.h, 0xfbe8c8)
				.setStrokeStyle(3, 0xe0a050)
				.setInteractive({ useHandCursor: true })
			scene.add
				.text(x, CARD.y + 38, item.label, {
					fontSize: "13px",
					color: "#3a1a1c",
					padding: { y: 4 },
				})
				.setOrigin(0.5)
			const icon = addProp(scene, x, CARD.y - 12, item.id).setDepth(1)

			card.on("pointerdown", () => {
				card.setFillStyle(0xffd98a)
				onPick(item.id, icon)
			})
			this.cards.push(card)
		})
	}

	disable() {
		for (const card of this.cards) card.disableInteractive()
	}
}
