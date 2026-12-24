import type { CatId } from "../constant"
import {
	GOOD_SECONDS,
	PERFECT_SECONDS,
	RING_SECONDS,
	type SongNote,
} from "../data/concert"

export type Judgement = "perfect" | "good" | "miss"

const POINTS: Record<Judgement, number> = { perfect: 100, good: 50, miss: 0 }

// The rules of the concert, with no Phaser in here.
// It is told the time and the taps; the Scene draws whatever it answers.
export class RhythmGame {
	readonly counts: Record<Judgement, number> = { perfect: 0, good: 0, miss: 0 }
	private waiting: SongNote[]

	constructor(beatmap: SongNote[]) {
		this.waiting = beatmap.filter((note) => !note.auto)
	}

	get score() {
		return (
			this.counts.perfect * POINTS.perfect + this.counts.good * POINTS.good
		)
	}

	get isFinished() {
		return this.waiting.length === 0
	}

	// Notes whose ring should be on screen now
	visibleNotes(time: number): SongNote[] {
		return this.waiting.filter((note) => note.time - time <= RING_SECONDS)
	}

	// null = no note of this cat is near, so the tap is only a free meow
	tap(cat: CatId, time: number): Judgement | null {
		const near = this.waiting
			.filter((n) => n.cat === cat && Math.abs(n.time - time) <= GOOD_SECONDS)
			.sort((a, b) => Math.abs(a.time - time) - Math.abs(b.time - time))[0]
		if (!near) return null
		return this.judge(
			near,
			Math.abs(near.time - time) <= PERFECT_SECONDS ? "perfect" : "good",
		)
	}

	// Removes notes that went by without a tap, and returns them
	takeMissed(time: number): SongNote[] {
		const missed = this.waiting.filter((n) => time - n.time > GOOD_SECONDS)
		for (const note of missed) this.judge(note, "miss")
		return missed
	}

	private judge(note: SongNote, judgement: Judgement): Judgement {
		this.waiting = this.waiting.filter((n) => n !== note)
		this.counts[judgement]++
		return judgement
	}
}
