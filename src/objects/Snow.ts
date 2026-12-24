import * as Phaser from "phaser"
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../constant"

const FLAKES = 45

type Flake = { shape: Phaser.GameObjects.Rectangle; speed: number; phase: number }

// Falling snow. The scene calls update() on every frame.
export class Snow {
	private flakes: Flake[] = []

	constructor(scene: Phaser.Scene) {
		for (let i = 0; i < FLAKES; i++) {
			// Big flakes are close: brighter and faster
			const size = Phaser.Math.Between(1, 3)
			const shape = scene.add.rectangle(
				Phaser.Math.Between(0, SCREEN_WIDTH),
				Phaser.Math.Between(0, SCREEN_HEIGHT),
				size,
				size,
				0xffffff,
				0.3 + size * 0.15,
			)
			this.flakes.push({ shape, speed: 14 + size * 10, phase: Math.random() * 6 })
		}
	}

	update(deltaSeconds: number) {
		for (const flake of this.flakes) {
			flake.phase += deltaSeconds
			flake.shape.x += Math.sin(flake.phase) * 8 * deltaSeconds
			flake.shape.y += flake.speed * deltaSeconds
			if (flake.shape.y > SCREEN_HEIGHT) {
				flake.shape.setPosition(Phaser.Math.Between(0, SCREEN_WIDTH), -4)
			}
		}
	}
}
