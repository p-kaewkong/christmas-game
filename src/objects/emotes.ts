import * as Phaser from "phaser"
import type { PropKey } from "../data/props"
import { addProp } from "../ui"

const BURST_PIECES = 12

// For both emotes: x, y is the top of the cat's head; scale is how big one drawn
// pixel is, so the emote matches the size of the cat.

// "I love it!": a flash of light, hearts and sparkles flying out, and a speech
// bubble with a beating heart.
export function showHappyEmote(
	scene: Phaser.Scene,
	x: number,
	y: number,
	scale: number,
) {
	showFlash(scene, x, y + 14 * scale, scale)
	showBurst(scene, x, y + 14 * scale, scale)
	showBubble(scene, x + 22 * scale, y - 8 * scale, scale, "heart", 1050)
	// On the left only: the bubble is on the right
	for (const [i, left] of [22, 32, 18].entries())
		floatHeart(scene, x - left * scale, y + 12 * scale, scale, 350 + i * 260)
}

// "Not that!": a bubble with a throbbing anger mark, and steam from both ears
export function showAngryEmote(
	scene: Phaser.Scene,
	x: number,
	y: number,
	scale: number,
) {
	for (const side of [-1, 1])
		for (const delay of [0, 260, 520])
			blowSteam(scene, x + side * 15 * scale, y + 4 * scale, side, scale, delay)
	// The mark is drawn smaller than the heart, in the same bubble.
	// Gone before the cat runs, so that it does not cover the cat.
	showBubble(scene, x + 22 * scale, y - 8 * scale, scale, "anger", 250, scale - 1)
}

function blowSteam(
	scene: Phaser.Scene,
	x: number,
	y: number,
	side: number,
	scale: number,
	delay: number,
) {
	const puff = addProp(scene, x, y, "puff", scale * 0.5)
		.setFlipX(side > 0)
		.setVisible(false)
	scene.tweens.add({
		targets: puff,
		x: x + side * 18 * scale,
		y: y - 12 * scale,
		scale,
		alpha: 0,
		delay,
		duration: 500,
		ease: "Quad.easeOut",
		onStart: () => puff.setVisible(true),
		onComplete: () => puff.destroy(),
	})
}

export function showFlash(scene: Phaser.Scene, x: number, y: number, scale: number) {
	const ring = scene.add.circle(x, y, 10 * scale).setStrokeStyle(2 * scale, 0xffe9a8)
	scene.tweens.add({
		targets: ring,
		scale: 3,
		alpha: 0,
		duration: 450,
		ease: "Quad.easeOut",
		onComplete: () => ring.destroy(),
	})
}

// Flies out in a circle, slows down, then falls a little while it fades
export function showBurst(scene: Phaser.Scene, x: number, y: number, scale: number) {
	for (let i = 0; i < BURST_PIECES; i++) {
		const isHeart = i % 3 === 0
		const angle = (i / BURST_PIECES) * Math.PI * 2 + 0.2
		const distance = (isHeart ? 34 : 28 + (i % 2) * 12) * scale
		const piece = addProp(scene, x, y, isHeart ? "heart" : "sparkle", scale / 3)
		const endY = y + Math.sin(angle) * distance
		scene.tweens.add({
			targets: piece,
			x: x + Math.cos(angle) * distance,
			scale: isHeart ? scale * 0.67 : scale,
			duration: 420,
			ease: "Cubic.easeOut",
		})
		scene.tweens.chain({
			targets: piece,
			tweens: [
				{ y: endY, duration: 420, ease: "Cubic.easeOut" },
				{ y: endY + 10 * scale, alpha: 0, duration: 480, ease: "Quad.easeIn" },
			],
			onComplete: () => piece.destroy(),
		})
	}
}

function showBubble(
	scene: Phaser.Scene,
	x: number,
	y: number,
	scale: number,
	icon: PropKey,
	stayMs: number,
	iconScale = scale,
) {
	const bubble = addProp(scene, 0, 0, "emoteBubble", scale)
	const picture = addProp(scene, 0, -2.5 * scale, icon, iconScale)
	const group = scene.add.container(x, y, [bubble, picture]).setScale(0)
	scene.tweens.chain({
		targets: group,
		tweens: [
			{ scale: 1, delay: 150, duration: 280, ease: "Back.easeOut" },
			{ alpha: 0, y: y - 6 * scale, delay: stayMs, duration: 250 },
		],
		onComplete: () => group.destroy(),
	})
	scene.tweens.add({
		targets: picture,
		scale: iconScale * 1.2,
		delay: 430,
		duration: 130,
		yoyo: true,
		repeat: 3,
		repeatDelay: 60,
	})
}

// Rises while it swings from side to side
function floatHeart(
	scene: Phaser.Scene,
	x: number,
	y: number,
	scale: number,
	delay: number,
) {
	const heart = addProp(scene, x, y, "heart", scale * 0.67).setAlpha(0)
	scene.tweens.add({ targets: heart, alpha: 1, delay, duration: 120 })
	scene.tweens.add({
		targets: heart,
		x: x + 5 * scale,
		delay,
		duration: 280,
		ease: "Sine.easeInOut",
		yoyo: true,
		repeat: 1,
	})
	scene.tweens.add({
		targets: heart,
		y: y - 34 * scale,
		delay,
		duration: 1100,
		ease: "Sine.easeOut",
		onComplete: () => heart.destroy(),
	})
}
