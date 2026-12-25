import * as Phaser from "phaser"
import { playMusic } from "../objects/backgroundMusic"
import { isConcertRoomUnlocked, isLuckyRoomUnlocked } from "../state/progress"
import { SCREEN_WIDTH } from "../constant"
import { MessageBox } from "../objects/MessageBox"
import { addBackground, addSoundButton, fadeIn, goToScene } from "../ui"

// Tap areas, placed over the doors and the stage in the picture
const DOORS = [
	{
		scene: "CatsRoom", // left
		x: 44,
		y: 330,
		w: 72,
		h: 280,
		isUnlocked: () => true,
	},
	{
		scene: "LiloRoom", // right
		x: 316,
		y: 330,
		w: 72,
		h: 280,
		isUnlocked: () => true,
	},
	{
		scene: "LuckyRoom", // far end
		x: 180,
		y: 295,
		w: 100,
		h: 190,
		isUnlocked: () => isLuckyRoomUnlocked(),
	},
	{
		scene: "ConcertRoom", // the stage in the middle
		x: 180,
		y: 465,
		w: 170,
		h: 150,
		isUnlocked: () => isConcertRoomUnlocked(),
	},
]

export class HallwayScene extends Phaser.Scene {
	constructor() {
		super("Hallway")
	}

	create(data: { fromOutside?: boolean }) {
		playMusic()
		fadeIn(this, data.fromOutside ? 400 : undefined)
		addBackground(this, this.pickBackground())
		const message = new MessageBox(this, 390)
		addSoundButton(this, SCREEN_WIDTH - 32, 32)

		for (const door of DOORS) {
			if (door.scene === "ConcertRoom" && !door.isUnlocked()) continue
			this.add
				.zone(door.x, door.y, door.w, door.h)
				.setInteractive({ useHandCursor: true })
				.on("pointerup", () => {
					if (door.isUnlocked()) goToScene(this, door.scene)
					else message.setText("ยังเข้าไม่ได้", 2500)
				})
		}
	}

	private pickBackground() {
		if (isConcertRoomUnlocked()) return "hallwayStage"
		return isLuckyRoomUnlocked() ? "hallwayUnlocked" : "hallwayLocked"
	}
}
