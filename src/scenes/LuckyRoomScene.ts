import * as Phaser from "phaser"
import { addBackButton } from "../ui"

export class LuckyRoomScene extends Phaser.Scene {
	constructor() {
		super("LuckyRoom")
	}

	create() {
		// Add Back Button
		addBackButton(this)
	}
}
