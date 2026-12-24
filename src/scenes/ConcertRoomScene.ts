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
import { CatSprite } from "../objects/CatSprite"
import { type Judgement, RhythmGame } from "../objects/RhythmGame"
import { addBackButton, addBackground, addMessage } from "../ui"

const CAT_RADIUS = 38
const CUSHION_OFFSET = 48 // from the middle of a cat down to its cushion
const SPRITE_SCALE = 1.5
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
	private catShapes = new Map<CatId, CatSprite | Phaser.GameObjects.Arc>()

	constructor() {
		super("ConcertRoom")
	}

	create() {
		this.phase = "ready"
		this.input.addPointer(1) // two thumbs

		addBackground(this, "concert")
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

	update() {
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
		const size = shape instanceof CatSprite ? SPRITE_SCALE : 1
		if (shape instanceof CatSprite) shape.sing()
		this.tweens.killTweensOf(shape)
		shape.setScale(size * 1.2)
		this.tweens.add({ targets: shape, scale: size, duration: 200 })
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
		const sprite = CatSprite.create(this, cat.id)
		sprite?.setPosition(cat.x, cat.y + CUSHION_OFFSET).setScale(SPRITE_SCALE)
		// The circle is always the tap area; with a drawing it is see-through
		const circle = this.add
			.circle(cat.x, cat.y, CAT_RADIUS, cat.color, sprite ? 0 : 1)
			.setInteractive()
		// pointerdown, not pointerup: rhythm needs the moment the finger lands
		circle.on("pointerdown", () => this.onCatTapped(cat.id))
		this.catShapes.set(cat.id, sprite ?? circle)
		this.add
			.text(cat.x, sprite ? cat.y + 62 : cat.y, cat.name, {
				fontSize: "14px",
				color: sprite ? "#fff" : "#222",
				stroke: "#000",
				strokeThickness: sprite ? 3 : 0,
				padding: { y: 6 },
			})
			.setOrigin(0.5)
			.setDepth(1) // over the ears of the cat in front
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

	private findCat(id: CatId): ConcertCat {
		return CONCERT_CATS.find((cat) => cat.id === id)!
	}

	private stopSound() {
		this.synth?.close()
		this.synth = undefined
	}
}
