import * as Phaser from "phaser"
import {
	addBackButton,
	addBackground,
	addMessage,
	enableRoomScroll,
} from "../ui"
import { SCREEN_WIDTH } from "../constant"
import { CAT_TOTAL, DECOYS, CAT_IDS_IN_ROOM } from "../data/catsRoom"
import { progress } from "../state/progress"
import { Cat } from "../objects/Cat"
import { HidingSpots } from "../objects/HidingSpots"

const LOOK_MS = 450 // time to see the cat come out before the close-up

export class CatsRoomScene extends Phaser.Scene {
	private message!: Phaser.GameObjects.Text
	private counter!: Phaser.GameObjects.Text
	private isBusy = false // a cat was tapped: wait until it is caught or gone

	constructor() {
		super("CatsRoom")
	}

	create() {
		this.isBusy = false

		addBackground(this, "catsRoom")
		enableRoomScroll(this, () => !this.isBusy)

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

		// Add Back Button
		addBackButton(this)
	}

	private updateCounter() {
		this.counter.setText(`Found: ${progress.caughtCats.size}/${CAT_TOTAL}`)
	}

	private onCatTapped(cat: Cat) {
		if (this.isBusy) return
		this.isBusy = true
		cat.reveal()
		this.message.setText("")
		this.time.delayedCall(LOOK_MS, () => {
			this.events.once(Phaser.Scenes.Events.RESUME, () => this.onCatchEnded(cat))
			this.scene.launch("Catch", { cat })
			this.scene.pause()
		})
	}

	private onCatchEnded(cat: Cat) {
		this.isBusy = false
		this.updateCounter()
		this.message.setText(
			cat.isCaught
				? `จับ ${cat.name} ได้แล้ว!`
				: `${cat.name} วิ่งไปซ่อนที่อื่นแล้ว`,
		)
	}
}
