import * as Phaser from "phaser"
import {
	addBackButton,
	addBackground,
	addMessage,
	enableRoomScroll,
} from "../ui"
import { SCREEN_WIDTH } from "../constant"
import { CAT_TOTAL, DECOYS, CAT_IDS_IN_ROOM, type Item } from "../data/catsRoom"
import { progress } from "../state/progress"
import { Cat } from "../objects/Cat"
import { HidingSpots } from "../objects/HidingSpots"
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

		addBackground(this, "catsRoom")
		enableRoomScroll(this)

		// Decoys are drawn in the picture, so they only need a tap area
		for (const decoy of DECOYS) {
			const zone = this.add
				.zone(decoy.x, decoy.y, decoy.w, decoy.h)
				.setInteractive()
			zone.on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				this.message.setText(decoy.line)
			})
		}

		// Cats, then the furniture over them
		const spots = new HidingSpots()
		const cats = CAT_IDS_IN_ROOM.map(
			(id) => new Cat(this, id, spots, (cat) => this.onCatTapped(cat)),
		)
		const front = addBackground(this, "catsRoomFront")
		for (const cat of cats) cat.setFront(front)

		this.counter = this.add
			.text(SCREEN_WIDTH - 20, 20, "", { fontSize: "20px", color: "#fff" })
			.setOrigin(1, 0)
			.setScrollFactor(0) // Fixed position on the screen
		this.updateCounter()

		this.message = addMessage(this, 180, 70)

		this.picker = new ItemPicker(this, (item) => this.onItemPicked(item))

		// Add Back Button
		addBackButton(this)
	}

	private updateCounter() {
		this.counter.setText(`Found: ${progress.caughtCats.size}/${CAT_TOTAL}`)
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
