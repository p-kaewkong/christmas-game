import * as Phaser from "phaser"
import { isConcertRoomUnlocked, isLuckyRoomUnlocked } from "../state/progress"

const DOORS = [
	{
		scene: "CatsRoom",
		label: "ห้องแมว",
		x: 48,
		y: 320,
		w: 24,
		h: 115,
		isUnlocked: () => true,
	}, // ซ้าย
	{
		scene: "LiloRoom",
		label: "ห้องนอน 1",
		x: 312,
		y: 320,
		w: 24,
		h: 115,
		isUnlocked: () => true,
	}, // ขวา
	{
		scene: "LuckyRoom",
		label: "ห้องนอน 2",
		x: 180,
		y: 64,
		w: 98,
		h: 24,
		isUnlocked: () => isLuckyRoomUnlocked(),
	}, // บน
	{
		scene: "ConcertRoom",
		label: "ห้องคอนเสิร์ต",
		x: 180,
		y: 320,
		w: 100,
		h: 100,
		isUnlocked: () => isConcertRoomUnlocked(),
	},
]

export class HallwayScene extends Phaser.Scene {
	constructor() {
		super("Hallway")
	}

	create() {
		const isConcertSceneUnlocked = isConcertRoomUnlocked()
		// Background
		this.add.rectangle(180, 320, 360, 640, 0x8b5a2b) // wall
		this.add.rectangle(180, 320, 360, 20, 0x000000) // floor line
		this.add.rectangle(180, 320, 360, 40, 0xdeb887) // floor

		const lockedText = this.add
			.text(180, 200, "", {
				fontSize: "24px",
				color: "#fff",
				padding: { y: 8 },
			})
			.setOrigin(0.5)

		DOORS.forEach((door) => {
			if (door.scene === "ConcertRoom" && !isConcertSceneUnlocked) return
			this.add.rectangle(door.x, door.y, door.w, door.h, 0x00ff00, 0.5)
			this.add
				.text(door.x, door.y, door.label, { fontSize: "16px", color: "#fff", padding: { y: 6 } })
				.setOrigin(0.5)

			// Add hit zone
			const hit = this.add
				.zone(door.x, door.y, door.w + 40, door.h + 40)
				.setInteractive({ useHandCursor: true })

			hit.on("pointerup", () => {
				if (door.isUnlocked()) this.scene.start(door.scene)
				else lockedText.setText("ยังเข้าไม่ได้นะ 🔒")
			})
		})
	}
}
