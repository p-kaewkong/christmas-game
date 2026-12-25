import * as Phaser from "phaser"
import { DRAIN_PER_SECOND, FILL_PER_PIXEL } from "../data/luckyRoom"
import { GAME_TEXT } from "../ui"
import { CatSprite } from "./CatSprite"
import { playMeow, playMrrow } from "./catSounds"
import { showHappyEmote } from "./emotes"
import { ProgressRing } from "./ProgressRing"

type LuckyState = "asleep" | "awake"

export const BED = { x: 650, y: 505 } // on top of the gift boxes
const FLOOR = { x: 530, y: 585 } // beside it
const FOOT_OFFSET = 30 // from the middle of his body down to what he lies on
const SPRITE_SCALE = 1.5
const LOOK_UP_MS = 350
const LANDING_X = 590 // where he lands when he jumps off the boxes

export class Lucky {
	private scene: Phaser.Scene
	private state: LuckyState = "asleep"
	private sprite?: CatSprite
	private shape: CatSprite | Phaser.GameObjects.Ellipse // what the player sees
	private breathing?: Phaser.Tweens.Tween
	private rolling?: Phaser.Tweens.Tween
	private zzz: Phaser.GameObjects.Text
	private ring: ProgressRing // the same component as in LiloRoom

	constructor(scene: Phaser.Scene, isAwake: boolean, onTap: () => void) {
		this.scene = scene
		this.sprite = CatSprite.create(scene, "lucky")
		this.shape = this.sprite ?? scene.add.ellipse(0, 0, 110, 60, 0xa0a0a8)
		this.shape.setPosition(BED.x, this.footY(BED.y)).setInteractive()
		this.sprite?.setScale(SPRITE_SCALE)
		this.shape.on("pointerup", (pointer: Phaser.Input.Pointer) => {
			if (pointer.getDistance() > 10) return // that was a scroll
			if (this.state === "asleep") onTap()
		})
		this.zzz = scene.add.text(BED.x + 45, BED.y - 55, "Zzz", {
			...GAME_TEXT,
			fontSize: "20px",
		})
		this.ring = new ProgressRing(scene, BED.x, BED.y, 70)
		this.ring.setVisible(false)

		if (isAwake) {
			this.state = "awake"
			this.shape.setPosition(FLOOR.x, this.footY(FLOOR.y))
			this.zzz.setVisible(false)
		} else {
			this.sprite?.sleep()
			this.breathing = scene.tweens.add({
				targets: this.shape,
				scaleY: this.shape.scaleY * 1.04,
				duration: 1300,
				ease: "Sine.easeInOut",
				yoyo: true,
				repeat: -1,
			})
		}
	}

	rollOver() {
		if (this.rolling?.isPlaying()) return
		playMrrow(this.scene)
		this.rolling = this.scene.tweens.add({
			targets: this.shape,
			angle: 8,
			duration: 150,
			yoyo: true,
		})
	}

	showRing() {
		this.ring.setVisible(true)
	}

	// Only asked while he sleeps on the box
	distanceTo(x: number, y: number) {
		return Phaser.Math.Distance.Between(BED.x, BED.y, x, y)
	}

	// Returns true at the moment he gives up and climbs off the box
	smell(shakenPixels: number): boolean {
		if (this.state !== "asleep") return false
		this.ring.add(shakenPixels * FILL_PER_PIXEL)
		if (!this.ring.isFull) return false
		this.wakeUp()
		return true
	}

	update(deltaSeconds: number) {
		if (this.state !== "asleep") return
		this.ring.update(deltaSeconds, DRAIN_PER_SECOND)
	}

	private wakeUp() {
		this.state = "awake"
		this.zzz.setVisible(false)
		this.ring.finish()
		this.breathing?.stop()
		this.rolling?.stop()
		this.shape.setAngle(0).setScale(this.sprite ? SPRITE_SCALE : 1)
		this.sprite?.liftHead()
		// Looks up, jumps off the boxes, then walks to his place on the floor
		const floorY = this.footY(FLOOR.y)
		this.scene.time.delayedCall(LOOK_UP_MS, () => this.sprite?.leap("left"))
		this.scene.tweens.add({
			targets: this.shape,
			x: LANDING_X,
			delay: LOOK_UP_MS,
			duration: 420,
		})
		this.scene.tweens.chain({
			targets: this.shape,
			tweens: [
				{ y: "-=22", delay: LOOK_UP_MS, duration: 150, ease: "Quad.easeOut" },
				{ y: floorY, duration: 270, ease: "Quad.easeIn" },
				{ scaleY: this.shape.scaleY * 0.85, duration: 70, yoyo: true },
			],
			onComplete: () => {
				this.sprite?.walk("left")
				this.scene.tweens.add({
					targets: this.shape,
					x: FLOOR.x,
					duration: 550,
					onComplete: () => this.sayThanks(),
				})
			},
		})
	}

	private sayThanks() {
		playMeow(this.scene, "lucky")
		this.sprite?.cheer(1500)
		showHappyEmote(this.scene, FLOOR.x, FLOOR.y - 45, 2)
	}

	// A drawn cat is placed by its paws, the plain shape by its middle
	private footY(middleY: number) {
		return this.sprite ? middleY + FOOT_OFFSET : middleY
	}
}
