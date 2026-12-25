import * as Phaser from "phaser"
import { playMusic } from "../objects/backgroundMusic"
import { addBackground, addNavbar, enableRoomScroll, fadeIn } from "../ui"
import { ROOM_WIDTH, SCREEN_WIDTH } from "../constant"
import { CAT_TOTAL, DECOYS, CAT_IDS_IN_ROOM } from "../data/catsRoom"
import { progress } from "../state/progress"
import { MessageBox } from "../objects/MessageBox"
import { Cat } from "../objects/Cat"
import { HidingSpots } from "../objects/HidingSpots"

const LOOK_MS = 450 // time to see the cat come out before the close-up
const MESSAGE_MS = 3000

export class CatsRoomScene extends Phaser.Scene {
	private message!: MessageBox
	private counter!: Phaser.GameObjects.Text
	private isBusy = false // a cat was tapped: wait until it is caught or gone

	constructor() {
		super("CatsRoom")
	}

	create() {
		playMusic()
		fadeIn(this)
		this.isBusy = false

		addBackground(this, "catsRoom")
		enableRoomScroll(this, () => !this.isBusy)
		this.cameras.main.scrollX = (ROOM_WIDTH - SCREEN_WIDTH) / 2 // start in the middle

		// Decoys are drawn in the picture, so they only need a tap area
		for (const decoy of DECOYS) {
			const zone = this.add
				.zone(decoy.x, decoy.y, decoy.w, decoy.h)
				.setInteractive()
			zone.on("pointerup", (pointer: Phaser.Input.Pointer) => {
				if (pointer.getDistance() > 10) return
				this.message.setText(decoy.line, MESSAGE_MS)
			})
		}

		// Cats, then the furniture over them
		const spots = new HidingSpots()
		const cats = CAT_IDS_IN_ROOM.map(
			(id) => new Cat(this, id, spots, (cat) => this.onCatTapped(cat)),
		)
		const front = addBackground(this, "catsRoomFront")
		for (const cat of cats) cat.setFront(front)

		this.message = new MessageBox(this, 66)

		this.counter = addNavbar(this, { title: "ห้องแมว" }).status
		this.updateCounter()
	}

	private updateCounter() {
		this.counter.setText(`เจอ ${progress.caughtCats.size}/${CAT_TOTAL}`)
	}

	private onCatTapped(cat: Cat) {
		if (this.isBusy) return
		this.isBusy = true
		cat.reveal()
		this.message.setText("")
		this.time.delayedCall(LOOK_MS, () => {
			this.events.once(Phaser.Scenes.Events.RESUME, () =>
				this.onCatchEnded(cat),
			)
			this.scene.launch("Catch", { cat })
			this.scene.pause()
		})
	}

	private onCatchEnded(cat: Cat) {
		fadeIn(this)
		this.isBusy = false
		this.updateCounter()
		this.message.setText(
			cat.isCaught
				? `${cat.name}ติดคุณแล้ว!`
				: `${cat.name}วิ่งไปซ่อนที่อื่นแล้ว`,
			MESSAGE_MS,
		)
	}
}
