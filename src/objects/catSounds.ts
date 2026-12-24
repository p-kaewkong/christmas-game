import * as Phaser from "phaser"
import type { CatId } from "../constant"
import { type CatSoundKey, voiceOf } from "../data/catSounds"

const MEOW_VOLUME = 0.6

// Sounds of the cats in the rooms. The concert has its own player: CatSynth.
export function playMeow(scene: Phaser.Scene, id: CatId) {
	const { key, rate } = voiceOf(id)
	play(scene, key, { rate, volume: MEOW_VOLUME })
}

// "Mrrow?": a cat that is curious, or does not want to be disturbed
export function playMrrow(scene: Phaser.Scene) {
	play(scene, "mrrow", { volume: 0.5 })
}

export function playHiss(scene: Phaser.Scene) {
	play(scene, "hiss", { volume: 0.5 })
}

export function playSplat(scene: Phaser.Scene) {
	play(scene, "splat", { volume: 0.7 })
}

// Goes on until the player leaves the room
export function startPurring(scene: Phaser.Scene) {
	if (!scene.cache.audio.exists("purr")) return
	const purr = scene.sound.add("purr", { loop: true, volume: 0.35 })
	purr.play()
	scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => purr.destroy())
}

// Without the file the game goes on in silence
function play(
	scene: Phaser.Scene,
	key: CatSoundKey,
	config: Phaser.Types.Sound.SoundConfig,
) {
	if (scene.cache.audio.exists(key)) scene.sound.play(key, config)
}
