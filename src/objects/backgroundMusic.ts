import {
	BEATS_PER_BAR,
	CHORD_SEMITONES,
	MUSIC_BPM,
	MUSIC_CHORDS,
	MUSIC_MELODY,
	NOTE_SEMITONES,
} from "../data/backgroundSong"
import { isSoundOn } from "../state/sound"

const VOLUME = 1 // the song itself is soft, so it stays under the meows and the taps
const FADE_SECONDS = 0.5
const SAMPLE_RATE = 22050 // enough for soft sounds, and half the memory
const TAIL_SECONDS = 3 // the last notes ring on over the start of the loop
const C4_HZ = 261.63
const BEAT = 60 / MUSIC_BPM

const splitBars = (song: string) =>
	song.split("|").map((bar) => bar.trim().split(/\s+/))

let context: AudioContext | undefined
let volume: GainNode | undefined
let isWanted = false // a room is open that should have music
let pauseTimer: number | undefined

// The music goes on from room to room; calling this again changes nothing
export function playMusic() {
	isWanted = true
	updateMusic()
}

export function stopMusic() {
	isWanted = false
	updateMusic()
}

// Call it after the sound is switched on or off, too
export function updateMusic() {
	window.clearTimeout(pauseTimer)
	if (shouldPlay()) {
		if (!context) setUp()
		wake()
		fadeTo(VOLUME)
		return
	}
	fadeTo(0)
	pauseTimer = window.setTimeout(() => void context?.suspend(), FADE_SECONDS * 3000)
}

function shouldPlay() {
	return isWanted && isSoundOn()
}

function setUp() {
	context = new AudioContext()
	volume = context.createGain()
	volume.gain.value = 0
	volume.connect(context.destination)
	void startLoop(context, volume)
	// Browsers allow sound only after a tap, and iOS stops it when the player leaves
	for (const event of ["pointerdown", "pointerup", "keydown"])
		window.addEventListener(event, wake)
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) void context?.suspend()
		else wake()
	})
}

function wake() {
	if (shouldPlay() && !document.hidden && context?.state !== "running")
		void context?.resume()
}

function fadeTo(value: number) {
	if (!context || !volume) return
	volume.gain.cancelScheduledValues(context.currentTime)
	volume.gain.setTargetAtTime(value, context.currentTime, FADE_SECONDS)
}

async function startLoop(output: AudioContext, destination: AudioNode) {
	const source = output.createBufferSource()
	source.buffer = await renderSong()
	source.loop = true
	source.connect(destination)
	source.start()
}

// Plays the whole song once into memory, faster than real time. After that the
// phone only repeats a recording, which costs almost nothing.
export async function renderSong() {
	const melody = splitBars(MUSIC_MELODY)
	const songSeconds = melody.length * BEATS_PER_BAR * BEAT
	const songSamples = Math.round(songSeconds * SAMPLE_RATE)
	const tailSamples = TAIL_SECONDS * SAMPLE_RATE
	const studio = new OfflineAudioContext(1, songSamples + tailSamples, SAMPLE_RATE)

	let beat = 0
	for (const note of melody.flat()) {
		const [name, beats] = note.split(":")
		lead(studio, NOTE_SEMITONES[name] + 12, beat * BEAT, Number(beats) * BEAT)
		beat += Number(beats)
	}
	for (const [bar, chords] of splitBars(MUSIC_CHORDS).entries()) {
		const beats = BEATS_PER_BAR / chords.length
		for (const [i, chord] of chords.entries())
			accompany(studio, CHORD_SEMITONES[chord], bar * BEATS_PER_BAR + i * beats, beats)
	}

	const jingle = makeJingle(studio)
	for (let half = 0; half < melody.length * BEATS_PER_BAR * 2; half++)
		// Loud on beats 2 and 4, soft on the half beats
		shake(studio, jingle, (half * BEAT) / 2, [0.05, 0.03, 0.11, 0.03][half % 4])

	const recording = await studio.startRendering()
	const samples = recording.getChannelData(0)
	const loop = new AudioBuffer({ length: songSamples, sampleRate: SAMPLE_RATE })
	const loopSamples = loop.getChannelData(0)
	loopSamples.set(samples.subarray(0, songSamples))
	for (let i = 0; i < tailSamples; i++) loopSamples[i] += samples[songSamples + i]
	return loop
}

// "Oom-pah": a low note, then a short chord. The low note changes between the first
// and the last note of the chord, so it walks.
function accompany(
	studio: OfflineAudioContext,
	chord: number[],
	beat: number,
	beats: number,
) {
	for (let i = 0; i < beats; i += 2) {
		const at = (beat + i) * BEAT
		const bass = bassNote(chord[i === 0 ? 0 : 2])
		tone(studio, "triangle", bass, at, 0.008, 0.4, 0.3) // the part a phone can play
		tone(studio, "sine", bass - 12, at, 0.012, 0.55, 0.34) // deep, for headphones
		for (const semitone of chord)
			tone(studio, "triangle", semitone, at + BEAT, 0.006, 0.16, 0.07)
	}
}

// Moves a note down until it is lower than all the chords
function bassNote(semitone: number) {
	return semitone > 7 ? semitone - 24 : semitone - 12
}

// Bright bells with a plucked note under them, short enough for a fast song
function lead(
	studio: OfflineAudioContext,
	semitone: number,
	at: number,
	seconds: number,
) {
	tone(studio, "triangle", semitone, at, 0.006, Math.min(seconds, 0.6) + 0.12, 0.14)
	tone(studio, "sine", semitone + 12, at, 0.004, 0.45, 0.07)
	tone(studio, "sine", semitone + 24, at, 0.003, 0.15, 0.025)
}

// One shake of sleigh bells: hiss and a few very high notes that die away quickly
function makeJingle(studio: OfflineAudioContext) {
	const buffer = studio.createBuffer(1, SAMPLE_RATE * 0.16, SAMPLE_RATE)
	const samples = buffer.getChannelData(0)
	for (let i = 0; i < samples.length; i++) {
		const t = i / SAMPLE_RATE
		let sample = (Math.random() * 2 - 1) * 0.5
		for (const hz of [5230, 6410, 7870, 9150]) sample += Math.sin(2 * Math.PI * hz * t) * 0.25
		samples[i] = sample * Math.exp(-t * 32) * Math.min(1, t * 400)
	}
	return buffer
}

function shake(
	studio: OfflineAudioContext,
	jingle: AudioBuffer,
	at: number,
	loudness: number,
) {
	const source = studio.createBufferSource()
	const highPass = studio.createBiquadFilter()
	const gain = studio.createGain()
	source.buffer = jingle
	highPass.type = "highpass"
	highPass.frequency.value = 4000
	gain.gain.value = loudness
	source.connect(highPass).connect(gain).connect(studio.destination)
	source.start(at)
}

function tone(
	studio: OfflineAudioContext,
	type: OscillatorType,
	semitone: number,
	at: number,
	attack: number,
	seconds: number,
	loudness: number,
) {
	const oscillator = studio.createOscillator()
	const gain = studio.createGain()
	oscillator.type = type
	oscillator.frequency.value = C4_HZ * 2 ** (semitone / 12)
	gain.gain.setValueAtTime(0, at)
	gain.gain.linearRampToValueAtTime(loudness, at + attack)
	gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds)
	gain.gain.linearRampToValueAtTime(0, at + seconds + 0.02)
	oscillator.connect(gain).connect(studio.destination)
	oscillator.start(at)
	oscillator.stop(at + seconds + 0.03)
}
