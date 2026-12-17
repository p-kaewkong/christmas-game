import * as Phaser from "phaser"
import { addBackButton } from "../ui"

export class ConcertRoomScene extends Phaser.Scene {
	constructor() {
		super("ConcertRoom")
	}

	create() {
		// Add Back Button
		addBackButton(this)
	}
}
