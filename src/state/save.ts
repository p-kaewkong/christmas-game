// Reads and writes the save file. It knows about localStorage and nothing else.
const SAVE_KEY = "christmas-cat-game"
const SAVE_VERSION = 1

// JSON has no Set, so caughtCats is stored as an array
export type SaveData = {
	version: number
	caughtCats: string[]
	liloRoomDone: boolean
	hasTicket: boolean
}

export function writeSave(data: Omit<SaveData, "version">): void {
	try {
		const save: SaveData = { version: SAVE_VERSION, ...data }
		localStorage.setItem(SAVE_KEY, JSON.stringify(save))
	} catch {
		// Storage is blocked or full: the game still works, it just won't remember
	}
}

export function readSave(): SaveData | null {
	try {
		const text = localStorage.getItem(SAVE_KEY)
		if (!text) return null
		const save = JSON.parse(text) as SaveData
		if (save.version !== SAVE_VERSION || !Array.isArray(save.caughtCats))
			return null
		return save
	} catch {
		return null // a broken save means a new game, not a crash
	}
}

export function clearSave(): void {
	try {
		localStorage.removeItem(SAVE_KEY)
	} catch {
		// nothing to clear
	}
}
