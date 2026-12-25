import * as Phaser from "phaser"
import {
	CAT_INFO,
	type CatInfo,
	type CatsRoomCatId,
	type Item,
} from "../data/catsRoom"
import type { HidingSpot } from "../data/hidingSpots"
import { catchCat, progress } from "../state/progress"
import { CatSprite } from "./CatSprite"
import type { HidingSpots } from "./HidingSpots"

const COME_OUT_MS = 250

type CatState = "hidden" | "revealed" | "caught"

export class Cat {
	readonly id: CatsRoomCatId
	private readonly scene: Phaser.Scene
	private readonly info: CatInfo
	private readonly spots: HidingSpots
	private state: CatState
	private spot: HidingSpot
	private front?: Phaser.GameObjects.Image // the furniture, drawn over the cats
	private sprite?: CatSprite
	private shape: CatSprite | Phaser.GameObjects.Rectangle // what the player sees
	private tapArea: Phaser.GameObjects.Zone

	constructor(
		scene: Phaser.Scene,
		id: CatsRoomCatId,
		spots: HidingSpots,
		onTap: (cat: Cat) => void,
	) {
		this.scene = scene
		this.id = id
		this.info = CAT_INFO[id]
		this.spots = spots
		this.state = progress.caughtCats.has(id) ? "caught" : "hidden"

		this.sprite = CatSprite.create(scene, id)
		this.shape =
			this.sprite ?? scene.add.rectangle(0, 0, 32, 50, 0xffffff).setOrigin(0.5, 1)
		this.tapArea = scene.add.zone(0, 0, 54, 50).setInteractive()
		this.tapArea.on("pointerup", (pointer: Phaser.Input.Pointer) => {
			if (pointer.getDistance() > 10) return
			if (this.state === "hidden") onTap(this)
		})

		this.spot = this.goToNewSpot()
	}

	get name() {
		return this.info.name
	}

	get isCaught() {
		return this.state === "caught"
	}

	get place() {
		return this.spot
	}

	// Call once, after the furniture layer is made on top of the cats
	setFront(front?: Phaser.GameObjects.Image) {
		this.front = front
		if (this.state === "caught") this.comeInFront()
	}

	reveal() {
		if (this.state !== "hidden") return
		this.state = "revealed"
		this.comeInFront()
		this.sprite?.setShadow(false)
		this.scene.tweens.add({
			targets: this.shape,
			...this.spot.found,
			duration: COME_OUT_MS,
			ease: "Back.easeOut",
		})
		// Pops up: low and wide, then tall, then normal
		if (this.spot.pose === "sit")
			this.scene.tweens.chain({
				targets: this.shape,
				tweens: [
					{ scaleX: 1.15, scaleY: 0.8, duration: 70 },
					{ scaleX: 0.92, scaleY: 1.12, duration: 110 },
					{ scaleX: 1, scaleY: 1, duration: 120, ease: "Quad.easeOut" },
				],
			})
	}

	catch() {
		if (this.state !== "revealed") return
		this.state = "caught"
		catchCat(this.id)
	}

	likes(item: Item): boolean {
		return item === this.info.favorite
	}

	hide() {
		if (this.state !== "revealed") return
		this.state = "hidden"
		this.spot = this.goToNewSpot()
	}

	private goToNewSpot(): HidingSpot {
		const spot = this.spots.moveToRandom(this.id, this.sprite?.canLie ?? false)
		const isHidden = this.state === "hidden"
		const { x, y } = isHidden ? spot.hidden : spot.found

		this.scene.tweens.killTweensOf(this.shape)
		this.shape.setPosition(x, y)
		if (this.front) this.scene.children.moveBelow(this.shape, this.front)
		this.shape.setScale(1)
		if (spot.pose === "lie") {
			this.sprite?.lieDown()
			this.sprite?.breathe()
		} else this.sprite?.sit()
		this.sprite?.setShadow(isHidden)
		this.tapArea.setPosition(x, y - (spot.pose === "lie" ? 18 : 34))
		return spot
	}

	private comeInFront() {
		if (this.front && this.spot.inFront)
			this.scene.children.moveAbove(this.shape, this.front)
	}
}
