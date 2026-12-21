import type { RoomKey } from "../constant"
import { CAT_TOTAL, type CatsRoomCatId } from "../data/catsRooom"

export const progress = {
	caughtCats: new Set<CatsRoomCatId>(),
	catsRoomDone: false,
	liloRoomDone: false,
	hasTicket: false,
}

export function isCatsRoomDone() {
	return progress.caughtCats.size === CAT_TOTAL
}

export function isLuckyRoomUnlocked(): boolean {
	return isCatsRoomDone() && progress.liloRoomDone
}

export function isConcertRoomUnlocked(): boolean {
	return progress.hasTicket
}

export function saveScene(scene: RoomKey): void {
	switch (scene) {
		case "CatsRoom":
			progress.catsRoomDone = isCatsRoomDone()
			break
		case "LiloRoom":
			progress.liloRoomDone = true
			break
		case "LuckyRoom":
			progress.hasTicket = true
			break
		default:
			break
	}
}
