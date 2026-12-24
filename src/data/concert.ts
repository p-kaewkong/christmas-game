import type { CatId } from "../constant"

export type ConcertCat = {
	id: CatId
	name: string
	semitone: number // above low do
	x: number
	y: number
	color: number
}

// 2-3-3 layout, from high do (top left) down to low do (bottom right)
export const CONCERT_CATS: ConcertCat[] = [
	{ id: "lucky", name: "ลักกี้", semitone: 12, x: 120, y: 360, color: 0xa0a0a8 },
	{ id: "lilo", name: "ลีโล่", semitone: 11, x: 240, y: 360, color: 0x77778a },
	{ id: "kraPong", name: "กระป๋อง", semitone: 9, x: 65, y: 460, color: 0xffb3b3 },
	{ id: "kraPao", name: "กระเป๋า", semitone: 7, x: 180, y: 460, color: 0xffd98a },
	{ id: "kraPaeng", name: "กระแป๋ง", semitone: 5, x: 295, y: 460, color: 0xb6e3a8 },
	{ id: "kraPuk", name: "กระปุก", semitone: 4, x: 65, y: 560, color: 0xa8d8ff },
	{ id: "nongLek", name: "น้องเล็ก", semitone: 2, x: 180, y: 560, color: 0xe0c3ff },
	{ id: "phiYai", name: "พี่ใหญ่", semitone: 0, x: 295, y: 560, color: 0xd9b48f },
]

export const BPM = 72
export const RING_SECONDS = 1.1 // how long before the beat a ring appears
export const PERFECT_SECONDS = 0.08
export const GOOD_SECONDS = 0.15

export type SongNote = { time: number; length: number; cat: CatId; auto: boolean }

// Joy to the World (public domain). Each entry is [solfège, length in beats].
const DO = "phiYai"
const RE = "nongLek"
const MI = "kraPuk"
const FA = "kraPaeng"
const SOL = "kraPao"
const LA = "kraPong"
const TI = "lilo"
const HIGH_DO = "lucky"

const MELODY: [CatId, number][] = [
	// Joy to the world, the Lord is come
	[HIGH_DO, 1], [TI, 0.75], [LA, 0.25], [SOL, 1.5], [FA, 0.5],
	[MI, 1], [RE, 1], [DO, 1.5],
	// Let earth receive her King
	[SOL, 0.5], [LA, 1.5], [LA, 0.5], [TI, 1.5], [TI, 0.5], [HIGH_DO, 1.5],
	// Let every heart prepare Him room (twice)
	[HIGH_DO, 0.5], [HIGH_DO, 0.5], [TI, 0.5], [LA, 0.5], [SOL, 0.5],
	[SOL, 0.75], [FA, 0.25], [MI, 0.5],
	[HIGH_DO, 0.5], [HIGH_DO, 0.5], [TI, 0.5], [LA, 0.5], [SOL, 0.5],
	[SOL, 0.75], [FA, 0.25], [MI, 0.5],
	// And heaven and nature sing (twice)
	[MI, 0.5], [MI, 0.5], [MI, 0.5], [MI, 0.5], [MI, 0.25], [FA, 0.25], [SOL, 1.5],
	[FA, 0.25], [MI, 0.25], [RE, 0.5], [RE, 0.5], [RE, 0.5], [RE, 0.25], [MI, 0.25], [FA, 1.5],
	// And heaven, and heaven, and nature sing
	[MI, 0.25], [RE, 0.25], [DO, 0.5], [HIGH_DO, 1], [LA, 0.5],
	[SOL, 0.75], [FA, 0.25], [MI, 0.5], [FA, 0.5], [MI, 1], [RE, 1], [DO, 2],
]

// Turns lengths into start times, in seconds from the first note.
// Notes shorter than half a beat are too quick to tap, so the cat sings them alone.
export const BEATMAP: SongNote[] = []
let beat = 0
for (const [cat, beats] of MELODY) {
	BEATMAP.push({
		time: (beat * 60) / BPM,
		length: (beats * 60) / BPM,
		cat,
		auto: beats < 0.5,
	})
	beat += beats
}
export const SONG_SECONDS = (beat * 60) / BPM
