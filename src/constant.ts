export const SCREEN_WIDTH = 360
export const SCREEN_HEIGHT = 640
export const ROOM_WIDTH = SCREEN_WIDTH * 3

export const CAT_ID = [
	"phiYai",
	"nongLek",
	"kraPuk",
	"kraPaeng",
	"kraPao",
	"kraPong",
	"lucky",
	"lilo",
] as const
export type CatId = (typeof CAT_ID)[number]

export const ROOM_KEY = ["CatsRoom", "LiloRoom", "LuckyRoom"] as const
export type RoomKey = (typeof ROOM_KEY)[number]

export const WARM_LIGHT = 0xf5dccb // lamp light on cats and props, so they belong in the room
