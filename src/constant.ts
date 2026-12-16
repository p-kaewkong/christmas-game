export const SCREEN_WIDTH = 360
export const SCREEN_HEIGHT = 640
export const PANEL_COLORS = [0xff0000, 0x00ff00, 0x0000ff]
export const ROOM_WIDTH = SCREEN_WIDTH * PANEL_COLORS.length

export const CAT_IDS = [
	"phiYai",
	"nongLek",
	"kraPuk",
	"kraPaeng",
	"kraPao",
	"kraPong",
	"lucky",
	"lilo",
] as const
export type CatId = (typeof CAT_IDS)[number]
