// Pictures of the opening screen, in public/assets/ui
export const LOGO = { key: "logo", file: "logo.png", x: 180, y: 56 }
export const CLOCK_Y = 107

// White mist behind the letters
export const START_MIST = { key: "startMist", file: "start-mist.png", y: 548 }

// "TAP TO START": one frame for each letter, so every letter can move by itself
export const TAP_TO_START = {
	key: "tapToStart",
	file: "tap-to-start.png",
	frameWidth: 28,
	frameHeight: 32,
	y: 548,
	// Middle of each letter, counted from the middle of the screen
	letters: [-89, -71, -53, -28, -9, 17, 35, 53, 72, 90],
}

export const FRONT_DOOR = { x: 188, y: 480 } // the camera flies in here
