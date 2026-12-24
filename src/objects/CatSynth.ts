import { isSoundOn } from "../state/sound"

const LOW_DO_HZ = 261.63 // C4
const MEOW_VOLUME = 0.45
const MEOW_SECONDS = 0.6 // short enough for quick notes

// All concert sound. Its clock also drives the notes, so rings and music stay in sync.
// Create it inside a tap: iOS Safari blocks sound until then.
export class CatSynth {
	private context = new AudioContext()
	private output = this.context.createGain() // everything goes through it
	private startAt = 0

	constructor() {
		// With the sound off the song still runs, because the rings follow its clock
		this.output.gain.value = isSoundOn() ? 1 : 0
		this.output.connect(this.context.destination)
		this.wake()
	}

	// iOS pauses audio when the player leaves the browser; the clock pauses with it
	wake() {
		if (this.context.state !== "running") void this.context.resume()
	}

	startSong(delaySeconds: number) {
		this.startAt = this.context.currentTime + delaySeconds
	}

	// Seconds since the first note (negative during the count-in)
	get time() {
		return this.context.currentTime - this.startAt
	}

	// Soft music-box note, scheduled ahead of time
	bell(semitone: number, songTime: number, length: number) {
		const at = this.startAt + songTime
		const { gain, oscillator } = this.voice("sine", at, length + 0.3)
		oscillator.frequency.value = this.hertz(semitone + 12)
		gain.gain.setValueAtTime(0.0001, at)
		gain.gain.exponentialRampToValueAtTime(0.12, at + 0.01)
		gain.gain.exponentialRampToValueAtTime(0.0001, at + length + 0.25)
	}

	// A real meow, played faster or slower to reach the note of the cat
	meow(recording: AudioBuffer, rate: number) {
		const at = this.context.currentTime
		const source = this.context.createBufferSource()
		const gain = this.context.createGain()
		source.buffer = recording
		source.playbackRate.value = rate
		gain.gain.setValueAtTime(MEOW_VOLUME, at)
		gain.gain.setValueAtTime(MEOW_VOLUME, at + 0.35)
		gain.gain.linearRampToValueAtTime(0, at + MEOW_SECONDS)
		source.connect(gain).connect(this.output)
		source.start(at)
		source.stop(at + MEOW_SECONDS)
	}

	close() {
		void this.context.close()
	}

	// Each semitone multiplies the frequency by 2^(1/12)
	private hertz(semitone: number) {
		return LOW_DO_HZ * 2 ** (semitone / 12)
	}

	private voice(type: OscillatorType, at: number, seconds: number) {
		const oscillator = this.context.createOscillator()
		const gain = this.context.createGain()
		oscillator.type = type
		oscillator.connect(gain).connect(this.output)
		oscillator.start(at)
		oscillator.stop(at + seconds)
		return { oscillator, gain }
	}
}
