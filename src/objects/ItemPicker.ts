import * as Phaser from "phaser"
import { SCREEN_WIDTH } from "../constant"
import { ITEMS, type Item } from "../data/catsRoom"
import { addProp, GAME_TEXT } from "../ui"

const TRAY_TOP = 500
const CARD_Y = 568

// Four cards at the bottom of the screen. The player can pick one, once.
export class ItemPicker {
	private cards: Phaser.GameObjects.Image[] = []

	constructor(
		scene: Phaser.Scene,
		onPick: (item: Item, icon: Phaser.GameObjects.Image) => void,
	) {
		addProp(scene, 0, TRAY_TOP, "itemTray").setOrigin(0)

		const slot = SCREEN_WIDTH / ITEMS.length
		ITEMS.forEach((item, idx) => {
			const x = slot * idx + slot / 2
			const card = addProp(scene, x, CARD_Y, "itemCard").setInteractive({
				useHandCursor: true,
			})
			scene.add
				.text(x, CARD_Y + 29, item.label, {
					fontFamily: GAME_TEXT.fontFamily,
					fontStyle: "bold",
					fontSize: "13px",
					color: "#3a1a1c",
					padding: { y: 4 },
				})
				.setOrigin(0.5)
			const icon = addProp(scene, x, CARD_Y - 17, item.id).setDepth(1)

			card.on("pointerdown", () => {
				card.setTint(0xffc060)
				onPick(item.id, icon)
			})
			this.cards.push(card)
		})
	}

	disable() {
		for (const card of this.cards) card.disableInteractive()
	}
}
