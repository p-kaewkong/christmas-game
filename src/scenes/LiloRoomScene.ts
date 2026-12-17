import * as Phaser from "phaser"
import { addBackButton } from "../ui"

export class LiloRoomScene extends Phaser.Scene {
	constructor() {
		super("LiloRoom")
	}

	create() {
		// Add Back Button
		addBackButton(this)
	}
}
