import * as Phaser from "phaser"
import { strokeGlow } from "./glow"

const DOT_RADIUS = 3

// An outer ring with a circle inside that grows until it fills the ring
export class ProgressRing {
	private graphics: Phaser.GameObjects.Graphics
	private value = 0 // 0 = empty, 1 = full
	private shown = 0 // what is drawn: follows value smoothly
	private scene: Phaser.Scene
	private x: number
	private y: number
	private radius: number

	constructor(scene: Phaser.Scene, x: number, y: number, radius: number) {
		this.scene = scene
		this.graphics = scene.add.graphics().setDepth(1) // above the shapes, so no neighbour covers it
		this.x = x
		this.y = y
		this.radius = radius
		this.draw()
	}

	get isFull() {
		return this.value >= 1
	}

	add(amount: number) {
		this.value = Phaser.Math.Clamp(this.value + amount, 0, 1)
	}

	// Call every frame: the value leaks away and the circle glides to its new size
	update(deltaSeconds: number, drainPerSecond: number) {
		this.value = Phaser.Math.Clamp(
			this.value - drainPerSecond * deltaSeconds,
			0,
			1,
		)
		const follow = 1 - Math.exp(-14 * deltaSeconds) // same speed at any FPS
		this.shown += (this.value - this.shown) * follow
		this.draw()
	}

	// Full: the circle closes the last gap, then fades out
	finish() {
		this.scene.tweens.addCounter({
			from: this.shown,
			to: 1,
			duration: 120,
			onUpdate: (tween) => {
				this.shown = tween.getValue() ?? 1
				this.draw()
			},
		})
		this.scene.tweens.add({
			targets: this.graphics,
			alpha: 0,
			delay: 200,
			duration: 300,
		})
	}

	setVisible(visible: boolean) {
		this.graphics.setVisible(visible)
	}

	private draw() {
		const { graphics, x, y, radius, shown } = this
		graphics.clear()
		strokeGlow(graphics, x, y, radius, 0.25 + shown * 0.5) // outer ring
		graphics.fillStyle(0xffffff, 0.8).fillCircle(x, y, DOT_RADIUS)
		if (shown < 0.01) return

		const inner = Phaser.Math.Linear(DOT_RADIUS, radius, shown)
		graphics.fillStyle(0xffffff, 0.15).fillCircle(x, y, inner)
		strokeGlow(graphics, x, y, inner)
	}
}
