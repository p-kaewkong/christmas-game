import * as Phaser from "phaser"
import { stopMusic } from "../objects/backgroundMusic"
import { MessageBox } from "../objects/MessageBox"
import type { CatId } from "../constant"
import { voiceOf } from "../data/catSounds"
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
import { addBackground, addNavbar, GAME_TEXT, addWideButton, fadeIn } from "../ui"

const CAT_RADIUS = 38
const CUSHION_OFFSET = 48 // from the middle of a cat down to its cushion
const SPRITE_SCALE = 1.5
const COUNT_IN_SECONDS = 2
const JUDGEMENT_TEXT: Record<Judgement, string> = {
	perfect: "Perfect!",
	good: "Good!",
	miss: "Miss...",
}
const JUDGEMENT_COLOR: Record<Judgement, string> = {
	perfect: "#ffd75e",
	good: "#b8f0a0",
	miss: "#ff9a94",
}

type Phase = "ready" | "playing" | "ended"

export class ConcertRoomScene extends Phaser.Scene {
	private phase: Phase = "ready"
	private synth?: CatSynth
	private rhythm = new RhythmGame(BEATMAP)
	private autoNotes = BEATMAP.filter((note) => note.auto)
	private rings!: Phaser.GameObjects.Graphics
	private judgementText!: Phaser.GameObjects.Text
	private message!: MessageBox
	private scoreText!: Phaser.GameObjects.Text
	private catShapes = new Map<CatId, CatSprite | Phaser.GameObjects.Arc>()

	constructor() {
		super("ConcertRoom")
	}

	create() {
		stopMusic() // the concert has its own song
		fadeIn(this)
		this.phase = "ready"
		this.input.addPointer(1) // two thumbs

		addBackground(this, "concert")
		this.catShapes = new Map()
		for (const cat of CONCERT_CATS) this.addCat(cat)
		this.rings = this.add.graphics()

		this.message = new MessageBox(this, 92)
		this.judgementText = this.add
			.text(180, 180, "", {
				...GAME_TEXT,
				fontSize: "34px",
				strokeThickness: 6,
			})
			.setOrigin(0.5)
		this.scoreText = addNavbar(this, { title: "คอนเสิร์ต" }).status

		this.message.setText("Christmas Concert 🎄\nเปิดเสียงด้วยนะ")
		addWideButton(this, 180, 275, "เริ่มเลย!", () => this.startSong())

		// Leaving the room must also stop the music
		this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.stopSound())
	}

	update() {
		if (this.phase !== "playing" || !this.synth) return

		const time = this.synth.time
		this.message.setText(time < 0 ? "เตรียมตัว..." : "")

		for (const note of this.rhythm.takeMissed(time))
			this.showJudgement("miss", note.cat)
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
			`🎄 Merry Christmas 🎄\nHope You Enjoy this Game\nคะแนน ${this.rhythm.score}\nPerfect ${perfect}  Good ${good}  Miss ${miss}`,
		)
		addWideButton(this, 180, 275, "เล่นอีกครั้ง", () => this.startSong())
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
		const { key, rate } = voiceOf(id)
		const recording = this.cache.audio.get(key) as AudioBuffer | undefined
		if (recording) this.synth?.meow(recording, rate)
		const shape = this.catShapes.get(id)
		if (!shape) return
		const size = shape instanceof CatSprite ? SPRITE_SCALE : 1
		if (shape instanceof CatSprite) shape.sing()
		this.tweens.killTweensOf(shape)
		shape.setScale(size * 1.2)
		this.tweens.add({ targets: shape, scale: size, duration: 200 })
	}

	private showJudgement(judgement: Judgement, id: CatId) {
		this.judgementText
			.setText(JUDGEMENT_TEXT[judgement])
			.setColor(JUDGEMENT_COLOR[judgement])
			.setAlpha(1)
			.setScale(1.25)
		this.tweens.killTweensOf(this.judgementText)
		this.tweens.add({ targets: this.judgementText, scale: 1, duration: 120 })
		this.tweens.add({
			targets: this.judgementText,
			alpha: 0,
			delay: 500,
			duration: 250,
		})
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
				...GAME_TEXT,
				fontSize: "14px",
			})
			.setOrigin(0.5)
			.setDepth(1) // over the ears of the cat in front
	}

	private findCat(id: CatId): ConcertCat {
		return CONCERT_CATS.find((cat) => cat.id === id)!
	}

	private stopSound() {
		this.synth?.close()
		this.synth = undefined
	}
}
