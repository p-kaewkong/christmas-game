import type * as Phaser from "phaser"
import { GAME_TEXT } from "../ui"
import type { CatSprite } from "./CatSprite"
import { startPurring } from "./catSounds"

// Closes the eyes, purrs, breathes slowly and lets a "Zzz" float up
export function fallAsleep(scene: Phaser.Scene, lilo: CatSprite) {
	lilo.sleep()
	startPurring(scene)
	scene.tweens.add({
		targets: lilo,
		scaleY: lilo.scaleY * 1.04,
		duration: 1400,
		ease: "Sine.easeInOut",
		yoyo: true,
		repeat: -1,
	})
	const zzz = scene.add
		.text(lilo.x + 28, lilo.y - 70, "Zzz", { ...GAME_TEXT, fontSize: "18px" })
		.setOrigin(0.5)
	scene.tweens.add({
		targets: zzz,
		y: zzz.y - 14,
		alpha: 0.35,
		duration: 1400,
		ease: "Sine.easeInOut",
		yoyo: true,
		repeat: -1,
	})
}
