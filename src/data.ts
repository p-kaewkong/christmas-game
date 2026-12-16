export type HidingSpot = {
	id: string
	x: number
	y: number
	w: number
	h: number
	catName?: string
	decoyLine?: string
}

export const CAT_TOTAL = 8
export const CAT_SPOTS: HidingSpot[] = [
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
		id: "lucky",
		x: 1000,
		y: 500,
		w: 30,
		h: 30,
		catName: "Lucky",
	},
	{
		id: "lilo",
		x: 900,
		y: 400,
		w: 30,
		h: 30,
		catName: "Lilo",
	},
]
