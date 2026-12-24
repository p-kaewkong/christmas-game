import type { PropKey } from "./props"

export type Cover = {
	x: number
	y: number
	prop: PropKey
	line: string // shown when nothing is hidden under it
}

// Things that lie on top of the hiding places. Tap one to knock it away.
// In the empty boxes of the big shelf (left side of the room):
export const SHELF_COVERS: Cover[] = [
	{ x: 91, y: 342, prop: "ball", line: "ใต้ลูกบอลไม่มีอะไรเลย" },
	{ x: 212, y: 342, prop: "star", line: "หลังดาวว่างเปล่า" },
	{ x: 151, y: 406, prop: "teddy", line: "ตุ๊กตาหมีไม่ได้ซ่อนอะไรไว้" },
	{ x: 212, y: 406, prop: "stocking", line: "ในถุงเท้าก็ไม่มี" },
	{ x: 91, y: 470, prop: "yarn", line: "มีแต่ไหมพรม" },
	{ x: 151, y: 470, prop: "book", line: "หลังหนังสือไม่มีขนม" },
	{ x: 271, y: 470, prop: "giftBox", line: "กล่องเปล่า! โดนหลอกแล้ว" },
]
// On the rug and on the bed:
export const ROOM_COVERS: Cover[] = [
	{ x: 180, y: 575, prop: "cushion", line: "ใต้หมอนมีแต่ขนแมว" },
	{ x: 285, y: 585, prop: "ball", line: "ใต้ลูกบอลไม่มีอะไรเลย" },
	{ x: 945, y: 430, prop: "teddy", line: "ตุ๊กตาหมีไม่ได้ซ่อนอะไรไว้" },
	{ x: 955, y: 530, prop: "cushion", line: "ใต้หมอนมีแต่ขนแมว" },
]
// The hiding places are new on every visit, but always in both parts
export const TREATS_ON_SHELF = 2
export const TREATS_IN_ROOM = 1
export const TREAT_TOTAL = TREATS_ON_SHELF + TREATS_IN_ROOM

export const SHAKE_RADIUS = 130 // how close to Lucky the treat must be
export const FILL_PER_PIXEL = 1 / 1800 // shake about 1800 px in total
export const DRAIN_PER_SECOND = 0.1
