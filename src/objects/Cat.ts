import * as Phaser from "phaser"
import { CAT_INFO, type CatsRoomCatId } from "../data/catsRooom"
import { progress } from "../state/progress"

type CatState = "hidden" | "revealed" | "caught"

export class Cat {
	readonly id: CatsRoomCatId
	private state: CatState
	private shadow: Phaser.GameObjects.Ellipse
	private shape: Phaser.GameObjects.Rectangle

	constructor(
		scene: Phaser.Scene,
		id: CatsRoomCatId,
		onTap: (cat: Cat) => void,
	) {
		this.id = id
		const { x, y } = CAT_INFO[id].spots[0]

		if (progress.caughtCats.has(id)) this.state = "caught"
		else this.state = "hidden"
		this.shadow = scene.add.ellipse(x, y + 12, 44, 16, 0x000000, 0.5)
		this.shape = scene.add.rectangle(x, y, 32, 32, 0xffffff)

		this.shadow.setInteractive()
		this.shadow.on("pointerup", (pointer: Phaser.Input.Pointer) => {
			if (pointer.getDistance() > 10) return
			onTap(this)
		})

		this.render()
	}

	get name() {
		return CAT_INFO[this.id].name
	}

	reveal() {
		if (this.state !== "hidden") return
		this.state = "revealed"
		this.render()
	}

	catch() {
		if (this.state !== "revealed") return
		this.state = "caught"
		progress.caughtCats.add(this.id)
		this.render()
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
				this.shadow.setVisible(false)
				this.shadow.disableInteractive()
				this.shape.setVisible(true)
				break
			default:
				break
		}
	}
}
