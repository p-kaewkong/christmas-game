import type { CatId } from "../constant"
import { CONCERT_CATS } from "./concert"

// Real recordings, see public/assets/sounds/CREDITS.md
export const CAT_SOUNDS = {
	meowLow: "meow-low.wav", // tuned to C4, low do
	meowHigh: "meow-high.wav", // tuned to C5, high do
	mrrow: "mrrow.wav",
	hiss: "hiss.wav",
	purr: "purr.wav", // a loop
	splat: "splat.wav", // Lilo's gift hits the screen
} as const
export type CatSoundKey = keyof typeof CAT_SOUNDS

// Every cat has its own voice: the same note in the rooms and in the concert.
// Playing a recording faster makes it higher, so start from the nearer one.
export function voiceOf(id: CatId): { key: CatSoundKey; rate: number } {
	const { semitone } = CONCERT_CATS.find((cat) => cat.id === id)!
	return semitone < 7
		? { key: "meowLow", rate: 2 ** (semitone / 12) }
		: { key: "meowHigh", rate: 2 ** ((semitone - 12) / 12) }
}
