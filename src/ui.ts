import * as Phaser from "phaser"

export function addBackButton(scene: Phaser.Scene) {
	scene.add
		.text(10, 10, "← ทางเดิน", {
			fontSize: "18px",
			color: "#fff",
			padding: { y: 6 },
		})
		.setOrigin(0, 0)
		.setScrollFactor(0)
		.setInteractive({ useHandCursor: true })
		.on("pointerdown", () => {
			scene.scene.start("Hallway")
		})
}

// Centred message. The padding leaves room for Thai tone marks, which are cut off without it.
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
