import type { CatId } from "../constant"

export const CAT_FRAME_SIZE = 64

export type CatPose = "sit" | "lie"

export type CatSheet = {
	file: string // in public/assets/cats
	walkFile: string // eight steps, seen from the side, facing right
	idle: number[] // sits, moves its tail and ears, and blinks
	happy: number // one frame
	sing: number // one frame, for the concert
	lie?: number // for low hiding places; a cat without it only sits
	lieHappy?: number // the same, smiling
	sleep?: number // Lucky and Lilo
	waking?: number // Lucky only: head up, still lying down
	footX: number // where the paws are inside a frame
	footY: number
}

export const IDLE_FPS = 8
export const WALK_FRAMES = 8

const still = (frames: number) => Array<number>(frames).fill(0)

// Sits, blinks, wags its tail and flicks an ear. Frame 0 = still, 1 = eyes closed.
const idleWith = (wag: number[], ear: number) => [
	...still(8), 1, ...still(5), ...wag, ...still(7), ear, 0, ear, ...still(6), 1, 0, 1,
	...still(3), ...wag, ...still(4),
]

// Each takes the first of three tail frames
const swingTail = (f: number) => [0, f + 2, f + 2, 0, f + 1, f, f, f + 1, 0, f + 2, f + 2, 0]
const liftTail = (f: number) => [0, f, f + 1, f + 2, f + 2, f + 1, f, 0, f, f + 1, f, 0]
const wiggleTail = (f: number) => [f, f + 2, f + 1, 0, f, f + 2, f + 1, 0, f, f + 2, f, 0]

// Cats that have a drawing. A cat that is not here is still a plain coloured shape.
export const CAT_SHEETS: Partial<Record<CatId, CatSheet>> = {
	phiYai: {
		file: "phi-yai.png",
		walkFile: "phi-yai-walk.png",
		idle: [
			...still(8), 1, 1, 1, 1, 4, 4, 1, 1, 1, 1, ...still(6), 19, 0, 19, ...still(5),
		],
		happy: 5,
		sing: 16,
		lie: 17,
		lieHappy: 18,
		footX: 31,
		footY: 62,
	},
	nongLek: {
		file: "nong-lek.png",
		walkFile: "nong-lek-walk.png",
		idle: idleWith(swingTail(5), 8),
		happy: 2,
		sing: 2,
		lie: 3,
		lieHappy: 4,
		footX: 32,
		footY: 62,
	},
	kraPuk: {
		file: "kra-puk.png",
		walkFile: "kra-puk-walk.png",
		idle: idleWith(swingTail(4), 7),
		happy: 2,
		sing: 2,
		lie: 3,
		footX: 32,
		footY: 62,
	},
	kraPaeng: {
		file: "kra-paeng.png",
		walkFile: "kra-paeng-walk.png",
		idle: idleWith(swingTail(5), 8),
		happy: 2,
		sing: 2,
		lie: 3,
		lieHappy: 4,
		footX: 32,
		footY: 62,
	},
	kraPao: {
		file: "kra-pao.png",
		walkFile: "kra-pao-walk.png",
		idle: idleWith(liftTail(5), 8),
		happy: 2,
		sing: 2,
		lie: 3,
		lieHappy: 4,
		footX: 32,
		footY: 62,
	},
	kraPong: {
		file: "kra-pong.png",
		walkFile: "kra-pong-walk.png",
		idle: idleWith(swingTail(3), 6),
		happy: 2,
		sing: 2,
		footX: 32,
		footY: 62,
	},
	lilo: {
		file: "lilo.png",
		walkFile: "lilo-walk.png",
		idle: idleWith(liftTail(5), 8),
		happy: 2,
		sing: 2,
		lie: 3, // smiling already, so no lieHappy
		sleep: 4,
		footX: 32,
		footY: 62,
	},
	lucky: {
		file: "lucky.png",
		walkFile: "lucky-walk.png",
		idle: idleWith(wiggleTail(6), 9),
		happy: 2,
		sing: 3,
		sleep: 4,
		waking: 5,
		footX: 32,
		footY: 62,
	},
}
