import * as Phaser from "phaser"
import {
	ROOM_WIDTH,
	SCREEN_HEIGHT,
	SCREEN_WIDTH,
	WARM_LIGHT,
} from "./constant"
import type { BackgroundKey } from "./data/backgrounds"
import type { PropKey } from "./data/props"
import { updateMusic } from "./objects/backgroundMusic"
import { isSoundOn, setSoundOn } from "./state/sound"

export function addBackground(scene: Phaser.Scene, key: BackgroundKey) {
	if (!scene.textures.exists(key)) return
	return scene.add.image(0, 0, key).setOrigin(0)
}

export function addProp(
	scene: Phaser.Scene,
	x: number,
	y: number,
	key: PropKey,
	scale = 1,
) {
	return scene.add.image(x, y, key).setScale(scale).setTint(WARM_LIGHT)
}

const FADE_OUT_MS = 180
export const FADE_IN_MS = 250

// Call it in create(): the room comes out of the dark
export function fadeIn(scene: Phaser.Scene, duration = FADE_IN_MS) {
	scene.cameras.main.fadeIn(duration, 30, 12, 8)
}

// Goes dark, then does the next thing. Taps do nothing while it goes dark, and a
// second call is ignored. Phaser switches the input on again when a scene starts.
export function fadeOut(scene: Phaser.Scene, onDark: () => void) {
	if (!scene.input.enabled) return
	scene.input.enabled = false
	scene.cameras.main
		.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, onDark)
		.fadeOut(FADE_OUT_MS, 30, 12, 8)
}

export function goToScene(scene: Phaser.Scene, key: string) {
	fadeOut(scene, () => scene.scene.start(key))
}

const GLIDE_MS = 180 // bigger = the room slides further after the finger lifts
const MAX_GLIDE_SPEED = 1.2 // pixels per millisecond

export function enableRoomScroll(
	scene: Phaser.Scene,
	canScroll: () => boolean = () => true,
) {
	const camera = scene.cameras.main
	camera.setBounds(0, 0, ROOM_WIDTH, SCREEN_HEIGHT)
	let dragged = 0 // since the last frame
	let speed = 0
	scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
		if (!pointer.isDown || !canScroll()) return
		const distance = pointer.prevPosition.x - pointer.x
		camera.scrollX += distance
		dragged += distance
	})

	const glide = (_time: number, delta: number) => {
		if (!canScroll()) speed = 0
		else if (scene.input.activePointer.isDown) {
			// Half old, half new: one jumpy frame does not matter, and holding the
			// finger still brings the speed down to nothing
			speed = (speed + dragged / delta) / 2
			speed = Phaser.Math.Clamp(speed, -MAX_GLIDE_SPEED, MAX_GLIDE_SPEED)
		} else if (Math.abs(speed) > 0.01) {
			camera.scrollX += speed * delta
			speed *= Math.exp(-delta / GLIDE_MS)
		} else speed = 0
		dragged = 0
	}
	// scene.events lives on after the room closes, so take the listener off again
	scene.events.on(Phaser.Scenes.Events.UPDATE, glide)
	scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
		scene.events.off(Phaser.Scenes.Events.UPDATE, glide),
	)
}

const NAV_Y = 32
export const GAME_TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
	fontFamily: '"Sukhumvit Set", "Noto Sans Thai", Thonburi, sans-serif',
	fontStyle: "bold",
	color: "#fff",
	stroke: "#4a2016",
	strokeThickness: 4,
	padding: { x: 12, y: 10 }, // room for the glow
}

type Pressable = Phaser.GameObjects.Image | Phaser.GameObjects.Text

// The parts sink while the finger is on the button; it works when the finger lifts.
// Sliding off the button cancels the press.
function makePressable(
	button: Phaser.GameObjects.Image,
	parts: Pressable[],
	onTap: () => void,
) {
	let isPressed = false
	const setPressed = (pressed: boolean) => {
		if (pressed === isPressed) return
		isPressed = pressed
		for (const part of parts) part.y += pressed ? 3 : -3
		button.setTint(pressed ? 0xd8b898 : WARM_LIGHT)
	}
	button
		.setInteractive({ useHandCursor: true })
		.on("pointerdown", () => setPressed(true))
		.on("pointerout", () => setPressed(false))
		.on("pointerup", () => {
			if (!isPressed) return
			setPressed(false)
			onTap()
		})
}

// Big button for one main action. It disappears after the tap.
export function addWideButton(
	scene: Phaser.Scene,
	x: number,
	y: number,
	label: string,
	onTap: () => void,
) {
	const button = addProp(scene, x, y, "wideButton")
	const text = scene.add
		.text(x, y + 5, label, { ...GAME_TEXT, fontSize: "20px", stroke: "#5e1a24" })
		.setOrigin(0.5)
	makePressable(button, [button, text], () => {
		button.destroy()
		text.destroy()
		onTap()
	})
}

type NavbarOptions = {
	title: string
	icon?: "navBack" | "navClose"
	onBack?: () => void
}

// The bar at the top of a room: cat-head button, glowing title, and a text on the
// right that the scene fills in (score, cats found). Add it last, so it is on top.
export function addNavbar(
	scene: Phaser.Scene,
	{
		title,
		icon = "navBack",
		onBack = () => goToScene(scene, "Hallway"),
	}: NavbarOptions,
) {
	// Dark at the top, fading out: the text stays readable on any picture
	const shade = scene.add.graphics().setScrollFactor(0)
	shade.fillGradientStyle(0x1a0c10, 0x1a0c10, 0x1a0c10, 0x1a0c10, 0.75, 0.75, 0, 0)
	shade.fillRect(0, 0, SCREEN_WIDTH, 76)

	const addText = (x: number, text: string, fontSize: string) =>
		scene.add
			.text(x, NAV_Y, text, { ...GAME_TEXT, fontSize })
			.setShadow(0, 0, "#ffa63d", 10, true, true)
			.setScrollFactor(0)
	addText(SCREEN_WIDTH / 2, title, "24px").setOrigin(0.5)
	const status = addText(SCREEN_WIDTH - 2, "", "18px").setOrigin(1, 0.5)

	const button = addProp(scene, 32, NAV_Y, icon).setScrollFactor(0)
	makePressable(button, [button], onBack)

	return { status }
}

// Cat-head button that switches all sound on and off
export function addSoundButton(scene: Phaser.Scene, x: number, y: number) {
	const picture = (): PropKey => (isSoundOn() ? "soundOn" : "soundOff")
	const button = addProp(scene, x, y, picture())
	makePressable(button, [button], () => {
		setSoundOn(!isSoundOn())
		button.setTexture(picture())
		scene.sound.mute = !isSoundOn()
		updateMusic()
	})
}
