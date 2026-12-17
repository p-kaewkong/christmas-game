import type { RoomKey } from "../constant"
import { CAT_TOTAL } from "../data"

export const progress = {
	foundCatsInCatsRoom: new Set<string>(),
	catsRoomDone: false,
	liloRoomDone: false,
	hasTicket: false,
}

export function isLuckyRoomUnlocked(): boolean {
	return progress.catsRoomDone && progress.liloRoomDone
}

export function isConcertRoomUnlocked(): boolean {
	return progress.hasTicket
}

export function isCatsRoomDone() {
	return progress.foundCatsInCatsRoom.size === CAT_TOTAL
}

export function saveScene(scene: RoomKey): void {
	switch (scene) {
		case "CatsRoom":
			if (isCatsRoomDone()) progress.catsRoomDone = true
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
