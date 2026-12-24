import * as Phaser from "phaser"

export class ProgressRing {
	private graphics: Phaser.GameObjects.Graphics
	private value = 0 // 0 = empty, 1 = full
	private x: number
	private y: number
	private radius: number

	constructor(scene: Phaser.Scene, x: number, y: number, radius: number) {
		this.graphics = scene.add.graphics()
		this.x = x
		this.y = y
		this.radius = radius
		this.draw()
	}

	get isFull() {
		return this.value >= 1
	}

	add(amount: number) {
		// TODO 1: value += amount, kept between 0 and 1 (Phaser.Math.Clamp), then draw()
		this.value += amount
		this.value = Phaser.Math.Clamp(this.value, 0, 1)
		this.draw()
	}

	drain(amount: number) {
		// TODO 2: same as add, but subtract
		this.value -= amount
		this.value = Phaser.Math.Clamp(this.value, 0, 1)
		this.draw()
	}

	setVisible(visible: boolean) {
		this.graphics.setVisible(visible)
	}

	private draw() {
		this.graphics.clear()
		this.graphics.lineStyle(4, 0xffffff, 0.25) // empty track
		this.graphics.strokeCircle(this.x, this.y, this.radius)
		if (this.value <= 0) return

		const start = Phaser.Math.DegToRad(-90) // start at 12 o'clock
		this.graphics.lineStyle(4, 0xffd98a, 1)
		this.graphics.beginPath()
		this.graphics.arc(
			this.x,
			this.y,
			this.radius,
			start,
			start + Math.PI * 2 * this.value,
		)
		this.graphics.strokePath()
	}
}
