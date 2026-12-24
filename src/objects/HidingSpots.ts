import * as Phaser from "phaser"
import type { CatId } from "../constant"
import { HIDING_SPOTS, type HidingSpot } from "../data/hidingSpots"

// Remembers which cat is in which place, so two cats never share one
export class HidingSpots {
	private takenBy = new Map<HidingSpot, CatId>()

	isFree(spot: HidingSpot): boolean {
		return !this.takenBy.has(spot)
	}

	// Moves a cat to a random free place. Its old place still counts as taken
	// while choosing, so it always ends up somewhere new.
	moveToRandom(cat: CatId, canLie: boolean): HidingSpot {
		const free = HIDING_SPOTS.filter(
			(spot) => this.isFree(spot) && (canLie || spot.pose === "sit"),
		)
		const next = Phaser.Utils.Array.GetRandom(free)
		this.leave(cat)
		this.takenBy.set(next, cat)
		return next
	}

	private leave(cat: CatId) {
		for (const [spot, owner] of this.takenBy)
			if (owner === cat) this.takenBy.delete(spot)
	}
}
