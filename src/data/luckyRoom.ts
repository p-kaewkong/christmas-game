import type { PropKey } from "./props"

type ShelfItem = {
	x: number
	y: number
	prop: PropKey
	line: string
	isTreat?: boolean
}

// What is hidden in the empty boxes of the big shelf (left side of the room). Exactly one of them is the treat.
export const SHELF_ITEMS: ShelfItem[] = [
	{ x: 91, y: 342, prop: "ball", line: "ลูกบอลคริสต์มาส... กินไม่ได้นะ" },
	{ x: 212, y: 342, prop: "star", line: "ดาวประดับ ไม่ใช่ขนม!" },
	{ x: 151, y: 406, prop: "teddy", line: "ตุ๊กตานุ่มๆ แต่ลักกี้ไม่สนใจ" },
	{ x: 212, y: 406, prop: "stocking", line: "ถุงเท้าคริสต์มาส... ว่างเปล่า" },
	{ x: 151, y: 470, prop: "book", line: "หนังสือ ลักกี้อ่านไม่ออก" },
	{ x: 271, y: 470, prop: "treat", line: "", isTreat: true },
]

export const SHAKE_RADIUS = 130 // how close to Lucky the treat must be
export const FILL_PER_PIXEL = 1 / 1800 // shake about 1800 px in total
export const DRAIN_PER_SECOND = 0.1
