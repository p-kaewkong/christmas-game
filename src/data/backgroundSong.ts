// The music behind the rooms: Jingle Bells (verse and chorus), then Deck the Halls,
// both public domain. Fast and bouncy, like a sleigh ride. The concert has its own song.
export const MUSIC_BPM = 160
export const BEATS_PER_BAR = 4

// "note:beats", one | per bar. G, A, B, are below C and C' is above B.
export const MUSIC_MELODY = `
	G,:1 E:1 D:1 C:1 | G,:3 G,:0.5 G,:0.5 | G,:1 E:1 D:1 C:1 | A,:4 |
	A,:1 F:1 E:1 D:1 | B,:4 | G:1 G:1 F:1 D:1 | E:4 |
	G,:1 E:1 D:1 C:1 | G,:4 | G,:1 E:1 D:1 C:1 | A,:3 A,:1 |
	A,:1 F:1 E:1 D:1 | G:1 G:1 G:1 G:1 | A:1 G:1 F:1 D:1 | C:2 G:2 |

	E:1 E:1 E:2 | E:1 E:1 E:2 | E:1 G:1 C:1.5 D:0.5 | E:4 |
	F:1 F:1 F:1.5 F:0.5 | F:1 E:1 E:1 E:0.5 E:0.5 | E:1 D:1 D:1 E:1 | D:2 G:2 |
	E:1 E:1 E:2 | E:1 E:1 E:2 | E:1 G:1 C:1.5 D:0.5 | E:4 |
	F:1 F:1 F:1.5 F:0.5 | F:1 E:1 E:1 E:0.5 E:0.5 | G:1 G:1 F:1 D:1 | C:4 |

	G:1.5 F:0.5 E:1 D:1 | C:1 D:1 E:1 C:1 | D:0.5 E:0.5 F:0.5 D:0.5 E:1.5 D:0.5 | C:1 B,:1 C:2 |
	G:1.5 F:0.5 E:1 D:1 | C:1 D:1 E:1 C:1 | D:0.5 E:0.5 F:0.5 D:0.5 E:1.5 D:0.5 | C:1 B,:1 C:2 |
	D:1.5 E:0.5 F:1 D:1 | E:1.5 F:0.5 G:1 D:1 | E:0.5 F#:0.5 G:1 A:0.5 B:0.5 C':1 | B:1 A:1 G:2 |
	G:1.5 F:0.5 E:1 D:1 | C:1 D:1 E:1 C:1 | A:0.5 A:0.5 A:0.5 A:0.5 G:1.5 F:0.5 | E:1 D:1 C:2
`

// One or two chords per bar
export const MUSIC_CHORDS = `
	C | C | C | F | Dm | G | G | C |
	C | C | C | F | Dm | G | G | C G |
	C | C | C | C | F | C | Dm | G |
	C | C | C | C | F | C | G | C |
	C | C | G C | G C | C | C | G C | G C |
	G | C G | C G | D G | C | C | F C | G C
`

// Semitones above C
export const NOTE_SEMITONES: Record<string, number> = {
	"G,": -5, "A,": -3, "B,": -1, C: 0, D: 2, E: 4, F: 5, "F#": 6, G: 7, A: 9, B: 11, "C'": 12,
}
export const CHORD_SEMITONES: Record<string, number[]> = {
	C: [0, 4, 7],
	Dm: [2, 5, 9],
	D: [2, 6, 9],
	F: [5, 9, 12],
	G: [-5, -1, 2],
}
