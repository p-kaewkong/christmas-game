import * as Phaser from "phaser"
import "./style.css"
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "./constant"
import { OpeningScene } from "./scenes/OpeningScene"
import { HallwayScene } from "./scenes/HallwayScene"
import { CatsRoomScene } from "./scenes/CatsRoomScene"
import { CatchScene } from "./scenes/CatchScene"
import { LuckyRoomScene } from "./scenes/LuckyRoomScene"
import { LiloRoomScene } from "./scenes/LiloRoomScene"
import { ConcertRoomScene } from "./scenes/ConcertRoomScene"
import { loadProgress } from "./state/progress"

loadProgress()

new Phaser.Game({
	type: Phaser.AUTO,
	parent: "app", // Element ID
	backgroundColor: "#1d2b53",
	pixelArt: true,
	scale: {
		mode: Phaser.Scale.FIT,
		autoCenter: Phaser.Scale.CENTER_BOTH,
		width: SCREEN_WIDTH,
		height: SCREEN_HEIGHT,
	},
	scene: [
		OpeningScene,
		HallwayScene,
		CatsRoomScene,
		CatchScene, // after CatsRoom, so it is drawn on top
		LiloRoomScene,
		LuckyRoomScene,
		ConcertRoomScene,
	],
})
