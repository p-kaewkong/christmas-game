import * as Phaser from "phaser"
import { ROOM_WIDTH, SCREEN_HEIGHT, WARM_LIGHT } from "./constant"
import type { BackgroundKey } from "./data/backgrounds"
import type { PropKey } from "./data/props"

export function addBackground(scene: Phaser.Scene, key: BackgroundKey) {
	if (!scene.textures.exists(key)) return
	return scene.add.image(0, 0, key).setOrigin(0)
}

export function addProp(
	scene: Phaser.Scene,
	x: number,
	y: number,
	key: PropKey,
	scale = 1,
) {
	return scene.add.image(x, y, key).setScale(scale).setTint(WARM_LIGHT)
}

export function enableRoomScroll(
	scene: Phaser.Scene,
	canScroll: () => boolean = () => true,
) {
	const camera = scene.cameras.main
	camera.setBounds(0, 0, ROOM_WIDTH, SCREEN_HEIGHT)
	scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
		if (!pointer.isDown || !canScroll()) return
		camera.scrollX -= pointer.x - pointer.prevPosition.x
	})
}

export function addBackButton(
	scene: Phaser.Scene,
	label = "← ทางเดิน",
	onTap = () => {
		scene.scene.start("Hallway")
	},
) {
	scene.add
		.text(10, 10, label, {
			fontSize: "18px",
			color: "#fff",
			padding: { y: 6 },
		})
		.setOrigin(0, 0)
		.setScrollFactor(0)
		.setInteractive({ useHandCursor: true })
		.on("pointerdown", onTap)
}

export function addMessage(scene: Phaser.Scene, x: number, y: number) {
	return scene.add
		.text(x, y, "", {
			fontSize: "16px",
			color: "#fff",
			stroke: "#000", // keeps it readable on any background
			strokeThickness: 3,
			align: "center",
			lineSpacing: 6,
			padding: { y: 6 },
		})
		.setOrigin(0.5)
		.setScrollFactor(0)
}
