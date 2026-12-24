import * as Phaser from "phaser"

const WHITE = 0xffffff
// Wide and faint first, thin and bright last: together they look like a soft glow
const GLOW_LAYERS = [
	{ width: 14, alpha: 0.08 },
	{ width: 9, alpha: 0.18 },
	{ width: 5, alpha: 0.45 },
	{ width: 2, alpha: 1 },
]

// brightness: 0 = invisible, 1 = full glow
export function strokeGlow(
	graphics: Phaser.GameObjects.Graphics,
	x: number,
	y: number,
	radius: number,
	brightness = 1,
) {
	for (const { width, alpha } of GLOW_LAYERS) {
		graphics.lineStyle(width, WHITE, alpha * brightness)
		graphics.strokeCircle(x, y, radius)
	}
}
