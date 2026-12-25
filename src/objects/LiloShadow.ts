import * as Phaser from "phaser"
import { CatSprite } from "./CatSprite"
import { playMeow } from "./catSounds"
import { fallAsleep } from "./liloSleep"
import { ProgressRing } from "./ProgressRing"
import { throwPoop } from "./throwPoop"
import {
	DRAIN_PER_SECOND,
	FILL_PER_TAP,
	LILO_SCALE,
	LILO_BED_SPOT,
} from "../data/liloRoom"

const RING_RADIUS = 60
const BODY_RADIUS = 50
const HAPPY_MS = 1200
const CROUCH_MS = 140

type ShadowState = "dark" | "lilo" | "poop"

export class LiloShadow {
	readonly isReal: boolean
	private state: ShadowState = "dark"
	private scene: Phaser.Scene
	private body: Phaser.GameObjects.Ellipse
	private ring: ProgressRing // ← composition: the shadow HAS a ring

	constructor(
		scene: Phaser.Scene,
		x: number,
		y: number,
		isReal: boolean,
		onRevealed: (shadow: LiloShadow) => void,
	) {
		this.scene = scene
		this.isReal = isReal
		this.body = scene.add
			.ellipse(x, y, BODY_RADIUS * 2, BODY_RADIUS * 2, 0x555566, 0.6)
			// The tap area is the ring itself: a circle around the middle of the body
			.setInteractive(
				new Phaser.Geom.Circle(BODY_RADIUS, BODY_RADIUS, RING_RADIUS),
				Phaser.Geom.Circle.Contains,
			)
		this.ring = new ProgressRing(scene, x, y, RING_RADIUS)

		this.body.on("pointerup", () => {
			if (this.state !== "dark") return
			// TODO 3: fill the ring by FILL_PER_TAP
			this.ring.add(FILL_PER_TAP)
			// TODO 4: if the ring is full → reveal(), then onRevealed(this)
			if (this.ring.isFull) {
				this.reveal()
				onRevealed(this)
			}
		})
	}

	update(deltaSeconds: number) {
		// TODO 5: only while "dark": drain the ring by DRAIN_PER_SECOND * deltaSeconds
		if (this.state !== "dark") return
		this.ring.update(deltaSeconds, DRAIN_PER_SECOND)
	}

	private reveal() {
		this.state = this.isReal ? "lilo" : "poop"
		this.ring.finish()
		this.body.disableInteractive()
		// "poop" → it flies at the player
		//         "lilo" → the real cat shows up and comes to lie next to you
		if (this.state === "poop") {
			this.body.setVisible(false)
			throwPoop(this.scene, this.body.x, this.body.y)
		} else if (this.state === "lilo") {
			this.jumpNextToYou()
		}
	}

	private jumpNextToYou() {
		playMeow(this.scene, "lilo")
		const lilo = CatSprite.create(this.scene, "lilo")
		if (!lilo) {
			// No picture: the shadow itself moves
			this.body.setFillStyle(0x333333, 1)
			this.scene.tweens.add({ targets: this.body, ...LILO_BED_SPOT, duration: 600 })
			return
		}
		this.body.setVisible(false)
		lilo.setPosition(this.body.x, this.body.y + 55).setScale(LILO_SCALE)
		// Crouches, jumps in a curve, sinks a little as he lands, then lies down
		const jumpAt = 400 + CROUCH_MS
		this.scene.time.delayedCall(jumpAt, () =>
			lilo.leap(LILO_BED_SPOT.x < lilo.x ? "left" : "right"),
		)
		this.scene.tweens.add({
			targets: lilo,
			x: LILO_BED_SPOT.x,
			delay: jumpAt,
			duration: 600,
		})
		this.scene.tweens.chain({
			targets: lilo,
			tweens: [
				{ scaleY: LILO_SCALE * 0.82, delay: 400, duration: CROUCH_MS, ease: "Quad.easeOut" },
				{ y: "-=50", scaleY: LILO_SCALE, duration: 220, ease: "Quad.easeOut" },
				{ y: LILO_BED_SPOT.y, duration: 380, ease: "Quad.easeIn" },
				{ scaleY: LILO_SCALE * 0.85, duration: 80, yoyo: true },
			],
			onComplete: () => {
				lilo.lieDown()
				lilo.cheer(HAPPY_MS)
				this.scene.time.delayedCall(HAPPY_MS, () => fallAsleep(this.scene, lilo))
			},
		})
	}

	hide() {
		// TODO 7: hide body and ring (once Lilo is found, the fake shadows go away)
		if (this.state === "lilo") return
		this.body.setVisible(false)
		this.ring.setVisible(false)
	}
}
