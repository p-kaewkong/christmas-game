import * as Phaser from "phaser"
import type { CatId } from "../constant"
import {
	BEATMAP,
	CONCERT_CATS,
	type ConcertCat,
	RING_SECONDS,
	SONG_SECONDS,
} from "../data/concert"
import { CatSynth } from "../objects/CatSynth"
import { type Judgement, RhythmGame } from "../objects/RhythmGame"
import { addBackButton, addMessage } from "../ui"

const CAT_RADIUS = 38
const COUNT_IN_SECONDS = 2
const JUDGEMENT_TEXT: Record<Judgement, string> = {
	perfect: "Perfect! ✨",
	good: "Good!",
	miss: "Miss...",
}

type Phase = "ready" | "playing" | "ended"

export class ConcertRoomScene extends Phaser.Scene {
	private phase: Phase = "ready"
	private synth?: CatSynth
	private rhythm = new RhythmGame(BEATMAP)
	private autoNotes = BEATMAP.filter((note) => note.auto)
	private rings!: Phaser.GameObjects.Graphics
	private message!: Phaser.GameObjects.Text
	private scoreText!: Phaser.GameObjects.Text
	private catShapes = new Map<CatId, Phaser.GameObjects.Arc>()
	private snow: Phaser.GameObjects.Arc[] = []

	constructor() {
		super("ConcertRoom")
	}

	create() {
		this.phase = "ready"
		this.input.addPointer(1) // two thumbs

		this.drawStage()
		this.catShapes = new Map()
		for (const cat of CONCERT_CATS) this.addCat(cat)
		this.rings = this.add.graphics()

		this.message = addMessage(this, 180, 170)
		this.scoreText = this.add
			.text(350, 16, "", { fontSize: "18px", color: "#fff" })
			.setOrigin(1, 0)
		addBackButton(this)

		this.message.setText(
			"คอนเสิร์ตแมว 8 ตัว 🎄\n\nแตะแมวตอนวงหดมาชนตัว\nเปิดเสียงด้วยนะ",
		)
		this.addButton("เริ่มเลย!", () => this.startSong())

		// Leaving the room must also stop the music
		this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.stopSound())
	}

	update(_time: number, delta: number) {
		this.moveSnow(delta / 1000)
		if (this.phase !== "playing" || !this.synth) return

		const time = this.synth.time
		if (time < 0) this.message.setText("เตรียมตัว...")

		for (const note of this.rhythm.takeMissed(time)) this.showJudgement("miss", note.cat)
		while (this.autoNotes[0] && this.autoNotes[0].time <= time) {
			this.sing(this.autoNotes[0].cat)
			this.autoNotes.shift()
		}
		this.drawRings(time)

		if (this.rhythm.isFinished && time > SONG_SECONDS + 0.5) this.endSong()
	}

	private startSong() {
		this.stopSound()
		this.synth = new CatSynth()
		this.synth.startSong(COUNT_IN_SECONDS)
		this.rhythm = new RhythmGame(BEATMAP)
		this.autoNotes = BEATMAP.filter((note) => note.auto)
		for (const note of BEATMAP) {
			const cat = this.findCat(note.cat)
			this.synth.bell(cat.semitone, note.time, note.length)
		}
		this.scoreText.setText("0")
		this.phase = "playing"
	}

	private endSong() {
		this.phase = "ended"
		this.rings.clear()
		const { perfect, good, miss } = this.rhythm.counts
		this.message.setText(
			`🎄 Merry Christmas 🎄\nHope You Enjoy this Game\n\nคะแนน ${this.rhythm.score}\nPerfect ${perfect}  Good ${good}  Miss ${miss}`,
		)
		this.addButton("เล่นอีกครั้ง", () => this.startSong())
	}

	private onCatTapped(id: CatId) {
		if (!this.synth) return
		this.synth.wake()
		this.sing(id)
		if (this.phase !== "playing") return

		const judgement = this.rhythm.tap(id, this.synth.time)
		if (!judgement) return
		this.showJudgement(judgement, id)
		this.scoreText.setText(`${this.rhythm.score}`)
	}

	private sing(id: CatId) {
		this.synth?.meow(this.findCat(id).semitone)
		const shape = this.catShapes.get(id)
		if (!shape) return
		this.tweens.killTweensOf(shape)
		shape.setScale(1.2)
		this.tweens.add({ targets: shape, scale: 1, duration: 200 })
	}

	private showJudgement(judgement: Judgement, id: CatId) {
		this.message.setText(JUDGEMENT_TEXT[judgement])
		if (judgement !== "miss") return
		const shape = this.catShapes.get(id)
		if (!shape) return
		shape.setAlpha(0.4)
		this.time.delayedCall(200, () => shape.setAlpha(1))
	}

	private drawRings(time: number) {
		this.rings.clear()
		for (const note of this.rhythm.visibleNotes(time)) {
			const { x, y } = this.findCat(note.cat)
			// 1 = the ring just appeared, 0 = now is the moment to tap
			const left = Phaser.Math.Clamp((note.time - time) / RING_SECONDS, 0, 1)
			this.rings.lineStyle(4, 0xffffff, 1 - left * 0.7)
			this.rings.strokeCircle(x, y, CAT_RADIUS + left * 45)
		}
	}

	private addCat(cat: ConcertCat) {
		const shape = this.add
			.circle(cat.x, cat.y, CAT_RADIUS, cat.color)
			.setInteractive()
		// pointerdown, not pointerup: rhythm needs the moment the finger lands
		shape.on("pointerdown", () => this.onCatTapped(cat.id))
		this.catShapes.set(cat.id, shape)
		this.add
			.text(cat.x, cat.y, cat.name, {
				fontSize: "14px",
				color: "#222",
				padding: { y: 6 },
			})
			.setOrigin(0.5)
	}

	private addButton(label: string, onTap: () => void) {
		const button = this.add
			.text(180, 275, label, {
				fontSize: "18px",
				color: "#333",
				backgroundColor: "#ffd98a",
				padding: { x: 18, y: 12 },
			})
			.setOrigin(0.5)
			.setInteractive({ useHandCursor: true })
		button.on("pointerup", () => {
			button.destroy()
			onTap()
		})
	}

	private drawStage() {
		this.add.rectangle(180, 320, 360, 640, 0x10182e)
		this.add.rectangle(180, 180, 330, 250, 0x243a66)
		this.snow = Array.from({ length: 24 }, () =>
			this.add.circle(
				Phaser.Math.Between(18, 342),
				Phaser.Math.Between(58, 300),
				Phaser.Math.Between(1, 3),
				0xffffff,
				0.6,
			),
		)
	}

	private moveSnow(deltaSeconds: number) {
		for (const flake of this.snow) {
			flake.y += (12 + flake.radius * 10) * deltaSeconds
			if (flake.y > 302) flake.y = 58
		}
	}

	private findCat(id: CatId): ConcertCat {
		return CONCERT_CATS.find((cat) => cat.id === id)!
	}

	private stopSound() {
		this.synth?.close()
		this.synth = undefined
	}
}
