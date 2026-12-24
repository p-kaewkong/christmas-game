import * as Phaser from "phaser"
import { ProgressRing } from "./ProgressRing"
import { DRAIN_PER_SECOND, FILL_PER_TAP } from "../data/liloRoom"

const RING_RADIUS = 60

type ShadowState = "dark" | "lilo" | "poop"

export class LiloShadow {
	readonly isReal: boolean
	private state: ShadowState = "dark"
	private scene: Phaser.Scene
	private body: Phaser.GameObjects.Ellipse
	private ring: ProgressRing // ← composition: the shadow HAS a ring

	constructor(
		scene: Phaser.Scene,
		x: number,
		y: number,
		isReal: boolean,
		onRevealed: (shadow: LiloShadow) => void,
	) {
		this.scene = scene
		this.isReal = isReal
		this.body = scene.add
			.ellipse(x, y, 90, 110, 0x555566, 0.6)
			// The tap area is the ring itself: a circle around the middle of the 90 × 110 body
			.setInteractive(
				new Phaser.Geom.Circle(45, 55, RING_RADIUS),
				Phaser.Geom.Circle.Contains,
			)
		this.ring = new ProgressRing(scene, x, y, RING_RADIUS)

		this.body.on("pointerup", () => {
			if (this.state !== "dark") return
			// TODO 3: fill the ring by FILL_PER_TAP
			this.ring.add(FILL_PER_TAP)
			// TODO 4: if the ring is full → reveal(), then onRevealed(this)
			if (this.ring.isFull) {
				this.reveal()
				onRevealed(this)
			}
		})
	}

	update(deltaSeconds: number) {
		// TODO 5: only while "dark": drain the ring by DRAIN_PER_SECOND * deltaSeconds
		if (this.state !== "dark") return
		this.ring.update(deltaSeconds, DRAIN_PER_SECOND)
	}

	private reveal() {
		this.state = this.isReal ? "lilo" : "poop"
		this.ring.finish()
		this.body.disableInteractive()
		// TODO 6: "poop" → body.setFillStyle(0x6b4226, 1) and body.setSize(40, 30)
		//         "lilo" → body.setFillStyle(0x333333, 1), then a tween moves it off the bed:
		//         this.scene.tweens.add({ targets: this.body, x: 300, y: 520, duration: 600 })
		if (this.state === "poop") {
			this.body.setFillStyle(0x6b4226, 1)
			this.body.setSize(40, 30)
		} else if (this.state === "lilo") {
			this.body.setFillStyle(0x333333, 1)
			this.scene.tweens.add({
				targets: this.body,
				x: 300,
				y: 520,
				duration: 600,
			})
		}
	}

	hide() {
		// TODO 7: hide body and ring (once Lilo is found, the fake shadows go away)
		if (this.state === "lilo") return
		this.body.setVisible(false)
		this.ring.setVisible(false)
	}
}
