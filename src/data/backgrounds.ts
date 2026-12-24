export const BACKGROUNDS = {
	houseClosed: "house-closed.png",
	houseOpen: "house-open.png",
	hallwayLocked: "hallway-locked.png",
	hallwayUnlocked: "hallway-unlocked.png",
	hallwayStage: "hallway-stage.png",
	catsRoom: "cats-room.png",
	catsRoomFront: "cats-room-front.png", // only the furniture that cats hide behind
	liloRoom: "lilo-room.png",
	luckyRoom: "lucky-room.png",
	concert: "concert.png",
} as const
export type BackgroundKey = keyof typeof BACKGROUNDS
