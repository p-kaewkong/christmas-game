// Small things to tap or drag, in public/assets/props. Each picture is 64×64,
// except wideButton (200×68).
export const PROPS = {
	navBack: "nav-back.png",
	navClose: "nav-close.png",
	wideButton: "wide-button.png",
	comb: "comb.png",
	eyeWipe: "eye-wipe.png",
	toy: "toy.png",
	treat: "treat.png",
	treatOpen: "treat-open.png",
	ticket: "ticket.png",
	ball: "ball.png",
	star: "star.png",
	teddy: "teddy.png",
	stocking: "stocking.png",
	book: "book.png",
} as const
export type PropKey = keyof typeof PROPS
