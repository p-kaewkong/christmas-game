// The player's choice, kept apart from the save: a new game does not change it
const KEY = "christmas-cat-game-sound"

let isOn = read()

export function isSoundOn() {
	return isOn
}

export function setSoundOn(on: boolean) {
	isOn = on
	try {
		localStorage.setItem(KEY, on ? "on" : "off")
	} catch {
		// Private browsing: the choice lasts until the page is closed
	}
}

function read() {
	try {
		return localStorage.getItem(KEY) !== "off"
	} catch {
		return true
	}
}
