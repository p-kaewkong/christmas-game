import type * as Phaser from "phaser"
import { SCREEN_WIDTH } from "../constant"
import { addProp } from "../ui"
import { showBurst, showFlash } from "./emotes"

const COUNTER = { x: SCREEN_WIDTH - 30, y: 34 } // the number in the navbar
const MERGE = { x: SCREEN_WIDTH / 2, y: 270 } // on the screen, not in the room
const MERGE_SCALE = 0.9
export const BIG_TREAT_SCALE = 1.6

// The cover hops up, then tumbles down and is gone
export function knockAway(scene: Phaser.Scene, cover: Phaser.GameObjects.Image) {
	cover.disableInteractive().setDepth(3)
	const side = Math.random() < 0.5 ? -1 : 1
	scene.tweens.add({ targets: cover, x: cover.x + side * 55, angle: side * 200, duration: 620 })
	scene.tweens.chain({
		targets: cover,
		tweens: [
			{ y: cover.y - 26, duration: 180, ease: "Quad.easeOut" },
			{ y: cover.y + 90, alpha: 0, duration: 440, ease: "Quad.easeIn" },
		],
		onComplete: () => cover.destroy(),
	})
}

// A treat pops out at x, y in the room and flies to the counter
export function collectTreat(
	scene: Phaser.Scene,
	x: number,
	y: number,
	onArrive: () => void,
) {
	showBurst(scene, x, y, 1)
	const treat = addProp(scene, x - scene.cameras.main.scrollX, y, "treat", 0)
	treat.setScrollFactor(0).setDepth(6)
	scene.tweens.chain({
		targets: treat,
		tweens: [
			{ scale: 1.1, y: y - 20, duration: 300, ease: "Back.easeOut" },
			{ ...COUNTER, scale: 0.3, delay: 450, duration: 450, ease: "Quad.easeIn" },
		],
		onComplete: () => {
			treat.destroy()
			onArrive()
		},
	})
}

// The treats come out of the counter, spin round each other faster and closer,
// and turn into one big treat. onDone gets it, placed in the room.
export function mergeTreats(
	scene: Phaser.Scene,
	count: number,
	onDone: (bigTreat: Phaser.GameObjects.Image) => void,
) {
	const treats = Array.from({ length: count }, () =>
		addProp(scene, COUNTER.x, COUNTER.y, "treat", 0.3).setScrollFactor(0).setDepth(6),
	)
	const place = (radius: number, turn: number) => {
		for (const [i, treat] of treats.entries()) {
			const angle = turn + (i / count) * Math.PI * 2
			treat.setPosition(
				MERGE.x + Math.cos(angle) * radius,
				MERGE.y + Math.sin(angle) * radius,
			)
		}
	}
	const spin = () =>
		scene.tweens.addCounter({
			from: 0,
			to: 1,
			duration: 1100,
			ease: "Quad.easeIn",
			onUpdate: (tween) => {
				const t = tween.getValue() ?? 1
				place(70 * (1 - t), -Math.PI / 2 + t * Math.PI * 5)
			},
			onComplete: () => {
				for (const treat of treats) treat.destroy()
				const x = scene.cameras.main.scrollX + MERGE.x
				showFlash(scene, x, MERGE.y, 3)
				showBurst(scene, x, MERGE.y, 3)
				const bigTreat = addProp(scene, x, MERGE.y, "treatOpen", 0.5).setDepth(2)
				scene.tweens.add({
					targets: bigTreat,
					scale: BIG_TREAT_SCALE,
					duration: 450,
					ease: "Back.easeOut",
					onComplete: () => onDone(bigTreat),
				})
			},
		})

	for (const [i, treat] of treats.entries()) {
		const angle = -Math.PI / 2 + (i / count) * Math.PI * 2
		scene.tweens.add({
			targets: treat,
			x: MERGE.x + Math.cos(angle) * 70,
			y: MERGE.y + Math.sin(angle) * 70,
			scale: MERGE_SCALE,
			delay: i * 130,
			duration: 450,
			ease: "Quad.easeOut",
			onComplete: () => {
				if (i === count - 1) spin()
			},
		})
	}
}
