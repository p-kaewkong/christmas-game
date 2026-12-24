import type { CatId } from "../constant"

export type Item = "comb" | "treat" | "eyeWipe" | "toy"
export type CatsRoomCatId = Exclude<CatId, "lucky" | "lilo">

export type CatInfo = {
	name: string
	favorite: Item
}

export const CAT_INFO: Record<CatsRoomCatId, CatInfo> = {
	phiYai: {
		name: "พี่ใหญ่",
		favorite: "treat",
	},
	nongLek: {
		name: "น้องเล็ก",
		favorite: "comb",
	},
	kraPuk: {
		name: "กระปุก",
		favorite: "eyeWipe",
	},
	kraPaeng: {
		name: "กระแป๋ง",
		favorite: "toy",
	},
	kraPao: {
		name: "กระเป๋า",
		favorite: "comb",
	},
	kraPong: {
		name: "กระป๋อง",
		favorite: "treat",
	},
}

export const CAT_IDS_IN_ROOM = Object.keys(CAT_INFO) as CatsRoomCatId[]
export const CAT_TOTAL = CAT_IDS_IN_ROOM.length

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
