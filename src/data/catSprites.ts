import type { CatId } from "../constant"

export const CAT_FRAME_SIZE = 64

export type CatPose = "sit" | "lie"

export type CatSheet = {
	file: string // in public/assets/cats
	idle: number[] // sits, moves its tail and blinks
	happy: number // one frame
	sing: number // one frame, for the concert
	lie?: number // for low hiding places; a cat without it only sits
	lieHappy?: number // the same, smiling
	sleep?: number // Lucky and Lilo
	waking?: number // Lucky only: head up, still lying down
	footX: number // where the paws are inside a frame
	footY: number
}

const SIT_AND_BLINK = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]

// Cats that have a drawing. A cat that is not here is still a plain coloured shape.
export const CAT_SHEETS: Partial<Record<CatId, CatSheet>> = {
	phiYai: {
		file: "phi-yai.png",
		idle: [0, 0, 0, 0, 1, 1, 4, 1, 1],
		happy: 5,
		sing: 16,
		lie: 17,
		lieHappy: 18,
		footX: 31,
		footY: 62,
	},
	nongLek: {
		file: "nong-lek.png",
		idle: SIT_AND_BLINK,
		happy: 2,
		sing: 2,
		lie: 3,
		lieHappy: 4,
		footX: 32,
		footY: 62,
	},
	kraPuk: {
		file: "kra-puk.png",
		idle: SIT_AND_BLINK,
		happy: 2,
		sing: 2,
		lie: 3,
		footX: 32,
		footY: 62,
	},
	kraPaeng: {
		file: "kra-paeng.png",
		idle: SIT_AND_BLINK,
		happy: 2,
		sing: 2,
		lie: 3,
		lieHappy: 4,
		footX: 32,
		footY: 62,
	},
	kraPao: {
		file: "kra-pao.png",
		idle: SIT_AND_BLINK,
		happy: 2,
		sing: 2,
		lie: 3,
		lieHappy: 4,
		footX: 32,
		footY: 62,
	},
	kraPong: {
		file: "kra-pong.png",
		idle: SIT_AND_BLINK,
		happy: 2,
		sing: 2,
		footX: 32,
		footY: 62,
	},
	lilo: {
		file: "lilo.png",
		idle: SIT_AND_BLINK,
		happy: 2,
		sing: 2,
		lie: 3, // smiling already, so no lieHappy
		sleep: 4,
		footX: 32,
		footY: 62,
	},
	lucky: {
		file: "lucky.png",
		idle: SIT_AND_BLINK,
		happy: 2,
		sing: 3,
		sleep: 4,
		waking: 5,
		footX: 32,
		footY: 62,
	},
}
