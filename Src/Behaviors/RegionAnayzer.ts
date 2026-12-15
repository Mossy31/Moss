import { Vec3 } from "vec3";
import Behavior from "./Behavior.js";
import Utility from "../Utility.js";
import type { Settings } from "../Types.js";

import type { Bot } from "mineflayer";
import type Section from "prismarine-chunk/types/section.d.ts";

enum layerTypes {
	MOSSY,
	AIR,
	NONE,
}

export default class RegionAnalyzer extends Behavior {
	private airBlocksIDs;
	private mossyBlocksIDs;
	constructor(Bot: Bot, Settings: Settings) {
		super(Bot, Settings);

		this.airBlocksIDs = Utility.getBlocksIDs(
			this.Settings.airBlocksNames,
			this.Settings.botVersion,
		);

		this.mossyBlocksIDs = Utility.getBlocksIDs(
			this.Settings.mossyBlocksNames,
			this.Settings.botVersion,
		);
	}
	// Calcola la densita d'aria e la densita di blocchi che possono essere resi Muschiosi per ogni Layer
	// Location deve essere l'origine del Chunk

	public getRegions(Location: Vec3): number[][] {
		const Chunk = this.Bot.world.getColumnAt(Location);
		const Layers: Array<{ y: number; type: layerTypes }> = [];
		for (let Y = this.Bot.game.minY; Y <= this.Bot.game.height; Y++) {
			let airDensity = 0;
			let mossyDensity = 0;
			for (let X = 0; X < 16; X++) {
				for (let Z = 0; Z < 16; Z++) {
					const Id = Chunk.getBlockStateId(new Vec3(X, Y, Z));
					if (this.airBlocksIDs.includes(Id)) {
						airDensity++;
					} else if (this.mossyBlocksIDs.includes(Id)) {
						mossyDensity++;
					}
				}
			}
			airDensity /= 16 * 16;
			mossyDensity /= 16 * 16;
			if (airDensity >= this.Settings.airMinDensity) {
				Layers.push({ y: Y, type: layerTypes.AIR });
			} else if (mossyDensity >= this.Settings.mossyMinDensity) {
				Layers.push({ y: Y, type: layerTypes.MOSSY });
			} else {
				Layers.push({ y: Y, type: layerTypes.NONE });
			}
		}
		let airStreak = 0;
		let mossStreak = 0;
		let _Moss = false;
		let _Air = false
		let Before = layerTypes.NONE;
		// Calculate the pattern X Air layers and Y Moss layers under
		for (const Layer of Layers) {
			if (mossStreak >= 4) {
				_Moss = true
			}

			if(airStreak >= 4) {
				_Air = true
			}

			if (Layer.type === layerTypes.MOSSY) {
				if (Before === layerTypes.MOSSY) {
					mossStreak += 1;
				} else {
					mossStreak = 1;
					airStreak = 0;
				}
			}
			if (Layer.type === layerTypes.AIR) {
				if (Before === layerTypes.AIR) {
					airStreak += 1;
				} else {
					airStreak = 1;
					mossStreak = 0;
				}
			}
			if (Layer.type === layerTypes.NONE) {
				airStreak = 0;
				mossStreak = 0;
			}
			Before = Layer.type;
		}
		return [[0, 0]];
	}

	public enoughtMoss(Location: Vec3, Region: number[]): boolean | undefined {
		if (Region[0] === undefined || Region[1] == undefined) return;
	}
}
