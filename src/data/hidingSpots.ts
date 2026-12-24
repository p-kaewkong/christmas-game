import type { CatPose } from "./catSprites"

export type Point = { x: number; y: number } // on the floor, between the paws

export type HidingSpot = {
	id: string
	pose: CatPose
	hidden: Point // only a part of its shadow can be seen
	found: Point // where the cat comes out to
	inFront?: boolean // comes out in front of the furniture
}

// Places in the cats' room with furniture to hide behind. The furniture is cut out of
// the background into cats-room-front.png, which is drawn over the cats.
export const HIDING_SPOTS: HidingSpot[] = [
	{ id: "curtainLeft", pose: "sit", hidden: { x: 88, y: 208 }, found: { x: 122, y: 208 } },
	{ id: "curtainRight", pose: "sit", hidden: { x: 463, y: 208 }, found: { x: 498, y: 208 } },
	{ id: "litterBox", pose: "sit", hidden: { x: 263, y: 346 }, found: { x: 263, y: 322 } },
	{ id: "tree", pose: "sit", hidden: { x: 316, y: 387 }, found: { x: 308, y: 388 } },
	{ id: "cardboardBox", pose: "sit", hidden: { x: 100, y: 458 }, found: { x: 100, y: 440 } },
	{ id: "yarnBasket", pose: "sit", hidden: { x: 268, y: 520 }, found: { x: 268, y: 500 } },
	{ id: "foodBag", pose: "sit", hidden: { x: 830, y: 372 }, found: { x: 830, y: 346 } },
	{ id: "towerBed", pose: "sit", hidden: { x: 968, y: 226 }, found: { x: 968, y: 206 } },
	{ id: "towerCave", pose: "sit", hidden: { x: 999, y: 474 }, found: { x: 999, y: 474 }, inFront: true },
	{ id: "underBench", pose: "lie", hidden: { x: 612, y: 428 }, found: { x: 612, y: 428 } },
	{ id: "pillow", pose: "lie", hidden: { x: 658, y: 354 }, found: { x: 658, y: 337 } },
	{ id: "books", pose: "lie", hidden: { x: 330, y: 600 }, found: { x: 320, y: 594 } },
]
