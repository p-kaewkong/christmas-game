import * as Phaser from "phaser"
import { SCREEN_WIDTH } from "../constant"
import { addProp } from "../ui"
import { playSplat } from "./catSounds"

const HIT = { x: SCREEN_WIDTH / 2, y: 310 } // where it lands on the glass
const SPLAT_SCALE = 3.5
const DROPS = 10
const DEPTH = 4 // over the room, under the message sign

// Lilo's gift: it pops up at x, y, crouches, flies at the player, splats on the
// screen and slides off.
export function throwPoop(scene: Phaser.Scene, x: number, y: number) {
	const poop = addProp(scene, x, y, "poop", 0).setDepth(DEPTH)
	scene.tweens.chain({
		targets: poop,
		tweens: [
			{ scale: 2, duration: 220, ease: "Back.easeOut" },
			{ scaleX: 2.5, scaleY: 1.4, y: y + 8, delay: 180, duration: 160 },
			{ scaleX: 1.7, scaleY: 2.5, y: y - 30, duration: 90 },
			{ ...HIT, scale: 11, angle: 540, duration: 330, ease: "Quad.easeIn" },
		],
		onComplete: () => {
			poop.destroy()
			splat(scene)
		},
	})
}

function splat(scene: Phaser.Scene) {
	playSplat(scene)
	scene.cameras.main.shake(250, 0.03)
	for (let i = 0; i < DROPS; i++) flyDrop(scene, (i / DROPS) * Math.PI * 2)

	const stain = addProp(scene, HIT.x, HIT.y, "poopSplat", SPLAT_SCALE * 0.5)
	stain.setDepth(DEPTH)
	scene.tweens.chain({
		targets: stain,
		tweens: [
			{ scale: SPLAT_SCALE, duration: 130, ease: "Back.easeOut" },
			{
				y: HIT.y + 170,
				scaleY: SPLAT_SCALE * 1.2,
				alpha: 0,
				delay: 550,
				duration: 900,
				ease: "Quad.easeIn",
			},
		],
		onComplete: () => stain.destroy(),
	})
}

function flyDrop(scene: Phaser.Scene, angle: number) {
	const drop = addProp(scene, HIT.x, HIT.y, "poopDrop", Phaser.Math.Between(2, 4))
	drop.setDepth(DEPTH)
	const distance = Phaser.Math.Between(170, 260)
	scene.tweens.add({
		targets: drop,
		x: HIT.x + Math.cos(angle) * distance,
		y: HIT.y + Math.sin(angle) * distance,
		duration: 300,
		ease: "Quad.easeOut",
	})
	scene.tweens.add({
		targets: drop,
		alpha: 0,
		delay: 600,
		duration: 400,
		onComplete: () => drop.destroy(),
	})
}
