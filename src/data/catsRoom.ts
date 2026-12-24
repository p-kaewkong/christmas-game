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
			{ x: 60, y: 540 },
			{ x: 535, y: 322 }, // บนแคร่ไม้
		],
	},
	nongLek: {
		name: "น้องเล็ก",
		favorite: "comb",
		spots: [
			{ x: 140, y: 550 }, // ติดพี่ใหญ่ เพราะเป็นคู่กัน
			{ x: 593, y: 338 },
		],
	},
	kraPuk: {
		name: "กระปุก",
		favorite: "eyeWipe",
		spots: [
			{ x: 347, y: 495 },
			{ x: 1010, y: 530 },
		],
	},
	kraPaeng: {
		name: "กระแป๋ง",
		favorite: "toy",
		spots: [
			{ x: 968, y: 176 }, // บนยอดคอนโดแมว
			{ x: 995, y: 268 }, // ชั้นกลางคอนโดแมว
		],
	},
	kraPao: {
		name: "กระเป๋า",
		favorite: "comb",
		spots: [
			{ x: 250, y: 420 },
			{ x: 530, y: 535 }, // กลางพรม
		],
	},
	kraPong: {
		name: "กระป๋อง",
		favorite: "treat",
		spots: [
			{ x: 480, y: 335 }, // บนแคร่ไม้
			{ x: 960, y: 360 }, // ชั้นล่างคอนโดแมว
		],
	},
}

export const CAT_IDS_IN_ROOM = Object.keys(CAT_INFO) as CatsRoomCatId[]
export const CAT_TOTAL = CAT_IDS_IN_ROOM.length

export type DecoyInfo = {
	name: string
	spots: { x: number; y: number }[]
}

// A cat photo on the wall and the cat face on the food bag
export const DECOYS = [
	{ x: 328, y: 107, w: 44, h: 48, line: "นี่ไม่ใช่แมวที่ฉันกำลังมองหา" },
	{ x: 835, y: 372, w: 56, h: 84, line: "นี่ก็ไม่ใช่แมวที่ฉันกำลังมองหา" },
]

export const ITEMS: { id: Item; label: string }[] = [
	{ id: "comb", label: "หวี" },
	{ id: "treat", label: "ขนมแมวเลีย" },
	{ id: "eyeWipe", label: "ที่เช็ดขี้ตา" },
	{ id: "toy", label: "ของเล่น" },
]
