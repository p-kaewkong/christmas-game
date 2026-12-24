import * as Phaser from "phaser"
import {
	CAT_INFO,
	type CatInfo,
	type CatsRoomCatId,
	type Item,
} from "../data/catsRoom"
import { catchCat, progress } from "../state/progress"
import { CatSprite } from "./CatSprite"

const FLOOR_OFFSET = 16 // from the middle of a spot down to the floor

type CatState = "hidden" | "revealed" | "caught"

export class Cat {
	readonly id: CatsRoomCatId
	private readonly info: CatInfo
	private state: CatState
	private shadow: Phaser.GameObjects.Ellipse
	private sprite?: CatSprite
	private shape: CatSprite | Phaser.GameObjects.Rectangle // what the player sees
	private spotIndex = 0

	constructor(
		scene: Phaser.Scene,
		id: CatsRoomCatId,
		onTap: (cat: Cat) => void,
	) {
		this.id = id
		this.info = CAT_INFO[id]
		const { x, y } = this.info.spots[0]

		if (progress.caughtCats.has(id)) this.state = "caught"
		else this.state = "hidden"
		this.shadow = scene.add.ellipse(x, y + 12, 44, 16, 0x000000, 0.5)
		this.sprite = CatSprite.create(scene, id)
		this.shape = this.sprite ?? scene.add.rectangle(x, y, 32, 32, 0xffffff)
		this.placeAtSpot()

		this.shadow.setInteractive()
		this.shadow.on("pointerup", (pointer: Phaser.Input.Pointer) => {
			if (pointer.getDistance() > 10) return
			onTap(this)
		})

		this.render()
	}

	get name() {
		return this.info.name
	}

	reveal() {
		if (this.state !== "hidden") return
		this.state = "revealed"
		this.render()
	}

	catch() {
		if (this.state !== "revealed") return
		this.state = "caught"
		catchCat(this.id)
		this.render()
		this.sprite?.cheer()
	}

	likes(item: Item): boolean {
		return item === this.info.favorite
	}

	hide() {
		if (this.state !== "revealed") return
		this.spotIndex = Math.floor(Math.random() * this.info.spots.length)
		this.placeAtSpot()
		this.state = "hidden"
		this.render()
	}

	private placeAtSpot() {
		const { x, y } = this.info.spots[this.spotIndex]
		this.shape.setPosition(x, this.sprite ? y + FLOOR_OFFSET : y)
		this.shadow.setPosition(x, y + 12)
	}

	private render() {
		switch (this.state) {
			case "hidden":
				this.shape.setVisible(false)
				this.shadow.setVisible(true)
				break
			case "revealed":
				this.shape.setVisible(true)
				this.shadow.setVisible(true)
				break
			case "caught":
				this.shadow.setVisible(this.sprite !== undefined) // a drawn cat keeps its shadow on the floor
				this.shadow.disableInteractive()
				this.shape.setVisible(true)
				break
			default:
				break
		}
	}
}
