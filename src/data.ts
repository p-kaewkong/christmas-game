export type HidingSpot = {
	id: string
	x: number
	y: number
	w: number
	h: number
	catName?: string
	decoyLine?: string
}

export const HIDING_SPOTS: HidingSpot[] = [
	{
		id: "phiYai",
		x: 50,
		y: 100,
		w: 30,
		h: 30,
		catName: "Phi Yai",
	},
	{
		id: "nongLek",
		x: 150,
		y: 200,
		w: 30,
		h: 30,
		catName: "Nong Lek",
	},
	{
		id: "kraPuk",
		x: 250,
		y: 300,
		w: 30,
		h: 30,
		catName: "Kra Puk",
	},
	{
		id: "kraPaeng",
		x: 350,
		y: 400,
		w: 30,
		h: 30,
		catName: "Kra Paeng",
	},
	{
		id: "kraPao",
		x: 450,
		y: 500,
		w: 30,
		h: 30,
		catName: "Kra Pao",
	},
	{
		id: "kraPong",
		x: 550,
		y: 600,
		w: 30,
		h: 30,
		catName: "Kra Pong",
	},
	{
		id: "decoy1",
		x: 100,
		y: 150,
		w: 30,
		h: 30,
		decoyLine: "นี่ไม่ใช่แมวที่ฉันกำลังมองหา",
	},
	{
		id: "decoy2",
		x: 200,
		y: 250,
		w: 30,
		h: 30,
		decoyLine: "นี่ก็ไม่ใช่แมวที่ฉันกำลังมองหา",
	},
]
export const CAT_TOTAL = HIDING_SPOTS.filter((s) => s.catName).length
