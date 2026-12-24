import * as Phaser from "phaser"
import { DRAIN_PER_SECOND, FILL_PER_PIXEL } from "../data/luckyRoom"
import { ProgressRing } from "./ProgressRing"

type LuckyState = "asleep" | "awake"

const BED = { x: 180, y: 250 } // on top of the gift box
const FLOOR = { x: 85, y: 325 } // beside it

export class Lucky {
	private scene: Phaser.Scene
	private state: LuckyState = "asleep"
	private shape: Phaser.GameObjects.Ellipse
	private zzz: Phaser.GameObjects.Text
	private ring: ProgressRing // the same component as in LiloRoom

	constructor(scene: Phaser.Scene, isAwake: boolean, onTap: () => void) {
		this.scene = scene
		this.shape = scene.add
			.ellipse(BED.x, BED.y, 110, 60, 0xa0a0a8)
			.setInteractive()
		this.shape.on("pointerup", () => {
			if (this.state === "asleep") onTap()
		})
		this.zzz = scene.add.text(225, 195, "Zzz", { fontSize: "18px" })
		this.ring = new ProgressRing(scene, BED.x, BED.y, 70)
		this.ring.setVisible(false)

		if (isAwake) {
			this.state = "awake"
			this.shape.setPosition(FLOOR.x, FLOOR.y)
			this.zzz.setVisible(false)
		}
	}

	rollOver() {
		if (this.scene.tweens.isTweening(this.shape)) return
		this.scene.tweens.add({
			targets: this.shape,
			angle: 8,
			duration: 150,
			yoyo: true,
		})
	}

	showRing() {
		this.ring.setVisible(true)
	}

	distanceTo(x: number, y: number) {
		return Phaser.Math.Distance.Between(this.shape.x, this.shape.y, x, y)
	}

	// Returns true at the moment he gives up and climbs off the box
	smell(shakenPixels: number): boolean {
		if (this.state !== "asleep") return false
		this.ring.add(shakenPixels * FILL_PER_PIXEL)
		if (!this.ring.isFull) return false
		this.wakeUp()
		return true
	}

	update(deltaSeconds: number) {
		if (this.state !== "asleep") return
		this.ring.update(deltaSeconds, DRAIN_PER_SECOND)
	}

	private wakeUp() {
		this.state = "awake"
		this.zzz.setVisible(false)
		this.ring.finish()
		this.scene.tweens.add({ targets: this.shape, ...FLOOR, duration: 700 })

		const heart = this.scene.add
			.text(FLOOR.x, FLOOR.y - 50, "❤️", { fontSize: "28px", padding: { y: 6 } })
			.setOrigin(0.5)
		this.scene.tweens.add({
			targets: heart,
			y: FLOOR.y - 100,
			alpha: 0,
			delay: 700,
			duration: 1400,
		})
	}
}
