import * as Phaser from "phaser"
import { SCREEN_WIDTH } from "../constant"
import { GAME_TEXT } from "../ui"

const PADDING = { x: 18, y: 9 }
const LINE_GAP = 2

// The sign that talks to the player. The first line is the news (big, white),
// the lines under it are the hint (smaller, gold). An empty text hides the sign.
export class MessageBox extends Phaser.GameObjects.Container {
	text = ""
	private topY: number
	private panel: Phaser.GameObjects.Graphics
	private title: Phaser.GameObjects.Text
	private hint: Phaser.GameObjects.Text
	private hideTimer?: Phaser.Time.TimerEvent

	constructor(scene: Phaser.Scene, topY: number) {
		super(scene, SCREEN_WIDTH / 2, topY)
		this.topY = topY
		this.panel = scene.add.graphics()
		this.title = this.addLine("19px", "#fffaf0")
		this.hint = this.addLine("16px", "#ffd98a")
		this.add([this.panel, this.title, this.hint])
		this.setScrollFactor(0).setDepth(5).setVisible(false)
		scene.add.existing(this)
	}

	// With hideAfterMs the sign goes away by itself, so it does not cover the room
	setText(text: string, hideAfterMs?: number) {
		this.hideTimer?.remove()
		if (hideAfterMs)
			this.hideTimer = this.scene.time.delayedCall(hideAfterMs, () => this.setText(""))
		if (text === this.text) return
		this.text = text
		this.setVisible(text !== "")
		if (text === "") return

		const [title, ...hints] = text.split("\n")
		this.title.setText(title)
		this.hint.setText(hints.join("\n")).setVisible(hints.length > 0)
		this.drawPanel()
		this.popIn()
	}

	private addLine(fontSize: string, color: string) {
		return this.scene.add
			.text(0, 0, "", {
				fontFamily: GAME_TEXT.fontFamily,
				fontStyle: "bold",
				fontSize,
				color,
				align: "center",
				lineSpacing: 5,
				padding: { x: 2, y: 3 }, // room for the Thai marks above and below
			})
			.setOrigin(0.5, 0)
	}

	private drawPanel() {
		const hintHeight = this.hint.visible ? this.hint.height + LINE_GAP : 0
		const hintWidth = this.hint.visible ? this.hint.width : 0
		// Even numbers keep the edges and the text on whole pixels
		const w = 2 * Math.ceil(Math.max(this.title.width, hintWidth) / 2 + PADDING.x)
		const h = Math.ceil(this.title.height + hintHeight + PADDING.y * 2)
		this.title.setY(PADDING.y)
		this.hint.setY(PADDING.y + this.title.height + LINE_GAP)
		this.panel
			.clear()
			.fillStyle(0x24100f, 0.9)
			.fillRoundedRect(-w / 2, 0, w, h, 12)
			.lineStyle(2, 0xe0a04a)
			.strokeRoundedRect(-w / 2, 0, w, h, 12)
	}

	private popIn() {
		this.scene.tweens.killTweensOf(this)
		this.setY(this.topY - 8).setAlpha(0)
		this.scene.tweens.add({
			targets: this,
			y: this.topY,
			alpha: 1,
			duration: 180,
			ease: "Quad.easeOut",
		})
	}
}
