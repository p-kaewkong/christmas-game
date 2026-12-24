import type { RoomKey } from "../constant"
import {
	CAT_IDS_IN_ROOM,
	CAT_TOTAL,
	type CatsRoomCatId,
} from "../data/catsRoom"
import { clearSave, readSave, writeSave } from "./save"

export const progress = {
	caughtCats: new Set<CatsRoomCatId>(),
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

export function catchCat(id: CatsRoomCatId): void {
	progress.caughtCats.add(id)
	saveProgress()
}

// CatsRoom is not here: it is done when all its cats are caught (isCatsRoomDone)
export function saveScene(scene: Exclude<RoomKey, "CatsRoom">): void {
	switch (scene) {
		case "LiloRoom":
			progress.liloRoomDone = true
			break
		case "LuckyRoom":
			progress.hasTicket = true
			break
	}
	saveProgress()
}

function saveProgress(): void {
	writeSave({
		caughtCats: [...progress.caughtCats], // Set → array
		liloRoomDone: progress.liloRoomDone,
		hasTicket: progress.hasTicket,
	})
}

export function loadProgress(): void {
	const save = readSave()
	if (!save) return
	// array → Set, keeping only cats that still exist
	progress.caughtCats = new Set(
		CAT_IDS_IN_ROOM.filter((id) => save.caughtCats.includes(id)),
	)
	progress.liloRoomDone = save.liloRoomDone === true
	progress.hasTicket = save.hasTicket === true
}

export function resetProgress(): void {
	clearSave()
	progress.caughtCats = new Set()
	progress.liloRoomDone = false
	progress.hasTicket = false
}
