import * as Phaser from "phaser"

export function addBackButton(scene: Phaser.Scene) {
	scene.add
		.text(10, 10, "← ทางเดิน", { fontSize: "18px", color: "#fff" })
		.setOrigin(0, 0)
		.setScrollFactor(0)
		.setInteractive({ useHandCursor: true })
		.on("pointerdown", () => {
			scene.scene.start("Hallway")
		})
}
