import * as Phaser from "phaser"
import { addBackButton } from "../ui"
import { PANEL_COLORS, ROOM_WIDTH, SCREEN_WIDTH } from "../constant"
import { CAT_TOTAL, DECOYS, CAT_IDS_IN_ROOM, type Item } from "../data/catsRoom"
import { isCatsRoomDone, progress, saveScene } from "../state/progress"
import { Cat } from "../objects/Cat"
import { ItemPicker } from "../objects/ItemPicker"
export class CatsRoomScene extends Phaser.Scene {
	private message!: Phaser.GameObjects.Text
	private counter!: Phaser.GameObjects.Text
	private picker!: ItemPicker

	constructor() {
		super("CatsRoom")
	}

	private activeCat?: Cat

	create() {
		this.activeCat = undefined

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

		this.counter = this.add
			.text(SCREEN_WIDTH - 20, 20, "", { fontSize: "20px", color: "#fff" })
			.setOrigin(1, 0)
			.setScrollFactor(0) // Fixed position on the screen
		this.updateCounter()

		this.message = this.add
			.text(180, 100, "", {
				fontSize: "16px",
				color: "#fff",
			})
			.setOrigin(0.5)
			.setScrollFactor(0)

		// Cat
		for (const id of CAT_IDS_IN_ROOM) {
			new Cat(this, id, (cat) => this.onCatTapped(cat))
		}

		// Decoy
		for (const decoy of DECOYS) {
			const rect = this.add
				.rectangle(decoy.x, decoy.y, 30, 30, 0xbb00aa)
				.setInteractive()
			rect.on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				this.message.setText(decoy.line)
			})
		}

		this.picker = new ItemPicker(this, (item) => this.onItemPicked(item))

		// Add Back Button
		addBackButton(this)
	}

	private updateCounter() {
		this.counter.setText(`Found: ${progress.caughtCats.size}/${CAT_TOTAL}`)
		if (isCatsRoomDone()) saveScene("CatsRoom")
	}

	private onCatTapped(cat: Cat) {
		if (this.activeCat) return // a cat is waiting for an item: finish that first
		cat.reveal()
		this.message.setText(`${cat.name} โผล่มาแล้ว! เลือกของให้หน่อย`)
		this.activeCat = cat
		this.picker.show()
	}

	private onItemPicked(item: Item) {
		const cat = this.activeCat
		if (!cat) return
		if (cat.likes(item)) {
			cat.catch()
			this.message.setText(`จับ ${cat.name} ได้แล้ว!`)
			this.updateCounter()
		} else {
			cat.hide()
			this.message.setText(`${cat.name} ไม่ชอบ! วิ่งไปซ่อนที่อื่นแล้ว`)
		}
		this.picker.hide()
		this.activeCat = undefined
	}
}
