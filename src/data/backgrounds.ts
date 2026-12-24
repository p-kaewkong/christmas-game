export const BACKGROUNDS = {
	houseClosed: "house-closed.png",
	houseOpen: "house-open.png",
	hallwayLocked: "hallway-locked.png",
	hallwayUnlocked: "hallway-unlocked.png",
	hallwayStage: "hallway-stage.png",
	catsRoom: "cats-room.png",
	liloRoom: "lilo-room.png",
	luckyRoom: "lucky-room.png",
	concert: "concert.png",
} as const
export type BackgroundKey = keyof typeof BACKGROUNDS
