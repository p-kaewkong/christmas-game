// Small things to tap or drag, in public/assets/props. Each picture is 64×64,
// except wideButton (200×68), itemCard (84×112), itemTray (360×140)
// and the small emote pictures (heart to puff).
export const PROPS = {
	navBack: "nav-back.png",
	navClose: "nav-close.png",
	wideButton: "wide-button.png",
	itemCard: "item-card.png",
	itemTray: "item-tray.png",
	heart: "heart.png",
	sparkle: "sparkle.png",
	emoteBubble: "emote-bubble.png",
	anger: "anger.png",
	puff: "puff.png",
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
