import type { CatId } from "../constant"

export type Item = "comb" | "treat" | "eyeWipe" | "toy"
export type CatsRoomCatId = Exclude<CatId, "lucky" | "lilo">

export type CatInfo = {
	name: string
	favorite: Item
	spots: { x: number; y: number }[]
}

export const CAT_INFO: Record<CatsRoomCatId, CatInfo> = {
	phiYai: {
		name: "พี่ใหญ่",
		favorite: "treat",
		spots: [
			{ x: 60, y: 520 },
			{ x: 700, y: 300 },
		],
	},
	nongLek: {
		name: "น้องเล็ก",
		favorite: "comb",
		spots: [
			{ x: 140, y: 540 }, // ติดพี่ใหญ่ เพราะเป็นคู่กัน
			{ x: 780, y: 320 },
		],
	},
	kraPuk: {
		name: "กระปุก",
		favorite: "eyeWipe",
		spots: [
			{ x: 380, y: 610 },
			{ x: 1000, y: 560 },
		],
	},
	kraPaeng: {
		name: "กระแป๋ง",
		favorite: "toy",
		spots: [
			{ x: 900, y: 180 }, // บนยอดคอนโดแมว
			{ x: 960, y: 260 }, // ชั้นกลางคอนโดแมว
		],
	},
	kraPao: {
		name: "กระเป๋า",
		favorite: "comb",
		spots: [
			{ x: 250, y: 420 },
			{ x: 560, y: 600 },
		],
	},
	kraPong: {
		name: "กระป๋อง",
		favorite: "treat",
		spots: [
			{ x: 480, y: 330 },
			{ x: 1000, y: 400 },
		],
	},
}

export const CAT_IDS_IN_ROOM = Object.keys(CAT_INFO) as CatsRoomCatId[]
export const CAT_TOTAL = CAT_IDS_IN_ROOM.length

export type DecoyInfo = {
	name: string
	spots: { x: number; y: number }[]
}

export const DECOYS = [
	{ x: 234, y: 100, line: "นี่ไม่ใช่แมวที่ฉันกำลังมองหา" },
	{ x: 830, y: 430, line: "นี่ก็ไม่ใช่แมวที่ฉันกำลังมองหา" },
]

export const ITEMS: { id: Item; label: string }[] = [
	{ id: "comb", label: "หวี" },
	{ id: "treat", label: "ขนมแมวเลีย" },
	{ id: "eyeWipe", label: "ที่เช็ดขี้ตา" },
	{ id: "toy", label: "ของเล่น" },
]
