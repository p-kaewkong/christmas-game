import * as Phaser from "phaser"
import { type CatId, WARM_LIGHT } from "../constant"
import { CAT_FRAME_SIZE, CAT_SHEETS, type CatSheet, IDLE_FPS } from "../data/catSprites"

const SHADOW_ALPHA = 0.5
const FACE_MS = 700

// A drawn cat. x, y is the point on the floor where it sits.
export class CatSprite extends Phaser.GameObjects.Sprite {
	private readonly idleKey: string
	private readonly sheet: CatSheet
	private faceTimer?: Phaser.Time.TimerEvent
	private isLying = false

	private constructor(scene: Phaser.Scene, id: CatId, sheet: CatSheet) {
		super(scene, 0, 0, id)
		this.sheet = sheet
		this.idleKey = `${id}-idle`
		this.setOrigin(sheet.footX / CAT_FRAME_SIZE, sheet.footY / CAT_FRAME_SIZE)
		this.setTint(WARM_LIGHT)
		scene.add.existing(this)

		// Animations are shared by all scenes, so make each one only once
		if (!scene.anims.exists(this.idleKey)) {
			scene.anims.create({
				key: this.idleKey,
				frames: scene.anims.generateFrameNumbers(id, { frames: sheet.idle }),
				frameRate: IDLE_FPS,
				repeat: -1,
			})
		}
		this.sit()
	}

	// undefined = no drawing for this cat yet, or the file did not load
	static create(scene: Phaser.Scene, id: CatId): CatSprite | undefined {
		const sheet = CAT_SHEETS[id]
		if (!sheet || !scene.textures.exists(id)) return undefined
		return new CatSprite(scene, id, sheet)
	}

	// Shows the happy face for a moment, then goes back to sitting or lying
	cheer(ms = FACE_MS) {
		this.showFace(this.isLying ? this.sheet.lieHappy : this.sheet.happy, ms)
	}

	// The same, with an open mouth
	sing() {
		this.showFace(this.sheet.sing, FACE_MS)
	}

	sit() {
		this.isLying = false
		this.faceTimer?.remove()
		this.play(this.idleKey)
		this.anims.setProgress(Math.random()) // so the cats do not move all together
	}

	get canLie() {
		return this.sheet.lie !== undefined
	}

	// A shadow is the same picture, all black and see-through
	setShadow(isShadow: boolean) {
		this.setTint(isShadow ? 0x000000 : WARM_LIGHT)
		this.setAlpha(isShadow ? SHADOW_ALPHA : 1)
	}

	// These stay until sit() is called
	sleep() {
		this.hold(this.sheet.sleep)
	}

	lieDown() {
		this.isLying = this.canLie
		this.hold(this.sheet.lie)
	}

	liftHead() {
		this.hold(this.sheet.waking)
	}

	private showFace(frame: number | undefined, ms: number) {
		this.hold(frame)
		this.faceTimer = this.scene.time.delayedCall(ms, () => {
			if (this.isLying) this.lieDown()
			else this.sit()
		})
	}

	private hold(frame?: number) {
		this.faceTimer?.remove()
		if (frame === undefined) return
		this.stop()
		this.setFrame(frame)
	}
}
