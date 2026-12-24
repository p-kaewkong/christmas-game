import type { CatId } from "../constant"

export const CAT_FRAME_SIZE = 64

export type CatSheet = {
	file: string // in public/assets/cats
	idle: number[] // sits, moves its tail and blinks
	happy: number // one frame
	sing: number // one frame, for the concert
	sleep?: number // Lucky only
	waking?: number // Lucky only: head up, still lying down
	footX: number // where the paws are inside a frame
	footY: number
}

// Cats that have a drawing. A cat that is not here is still a plain coloured shape.
export const CAT_SHEETS: Partial<Record<CatId, CatSheet>> = {
	phiYai: {
		file: "phi-yai.png",
		idle: [0, 0, 0, 0, 1, 1, 4, 1, 1],
		happy: 5,
		sing: 5,
		footX: 31,
		footY: 62,
	},
	lucky: {
		file: "lucky.png",
		idle: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
		happy: 2,
		sing: 3,
		sleep: 4,
		waking: 5,
		footX: 32,
		footY: 62,
	},
}
