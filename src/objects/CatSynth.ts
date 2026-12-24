import { isSoundOn } from "../state/sound"

const LOW_DO_HZ = 261.63 // C4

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

	// "Meow": the pitch slides up then falls, while a filter opens and closes like a mouth
	meow(semitone: number) {
		const at = this.context.currentTime
		const { gain, oscillator, filter } = this.voice("sawtooth", at, 0.4)
		const hz = this.hertz(semitone)

		oscillator.frequency.setValueAtTime(hz * 0.85, at)
		oscillator.frequency.exponentialRampToValueAtTime(hz, at + 0.06)
		oscillator.frequency.setValueAtTime(hz, at + 0.24)
		oscillator.frequency.exponentialRampToValueAtTime(hz * 0.85, at + 0.38)

		filter.type = "bandpass"
		filter.Q.value = 3
		filter.frequency.setValueAtTime(700, at)
		filter.frequency.exponentialRampToValueAtTime(2200, at + 0.12)
		filter.frequency.exponentialRampToValueAtTime(800, at + 0.38)

		gain.gain.setValueAtTime(0.0001, at)
		gain.gain.exponentialRampToValueAtTime(0.5, at + 0.04)
		gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.38)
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
		const filter = this.context.createBiquadFilter()
		const gain = this.context.createGain()
		filter.frequency.value = 8000
		oscillator.type = type
		oscillator.connect(filter).connect(gain).connect(this.output)
		oscillator.start(at)
		oscillator.stop(at + seconds)
		return { oscillator, filter, gain }
	}
}
