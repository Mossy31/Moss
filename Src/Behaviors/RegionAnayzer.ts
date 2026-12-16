import { Vec3 } from "vec3";
import Behavior from "./Behavior.js";
import Utility from "../Utility.js";
import type { Settings } from "../Types.js";

import type { Bot } from "mineflayer";

enum layerTypes {
	MOSSY,
	AIR,
	NONE,
}

export type LayerInfo = { y: number; type: layerTypes };
export type GroupInfo = { range: number[]; type: layerTypes };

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
	public getRegions(Location: Vec3): void {
		const Chunk = this.Bot.world.getColumnAt(Location);
		const Layers: Array<{ y: number; type: layerTypes }> = [];
		for (
			let Y = this.Bot.game.minY;
			Y < this.Bot.game.minY + this.Bot.game.height;
			Y++
		) {
			let airDensity = 0;
			let mossyDensity = 0;
			for (let X = 0; X < 16; X++) {
				for (let Z = 0; Z < 16; Z++) {
					const Id = Chunk.getBlock(new Vec3(X, Y, Z)).type;
					if (this.airBlocksIDs.includes(Id)) {
						airDensity++;
					} else if (this.mossyBlocksIDs.includes(Id)) {
						mossyDensity++;
					}
				}
			}
			airDensity /= 16 * 16;
			mossyDensity /= 16 * 16;
			if (airDensity >= this.Settings.airMinDensity / 100) {
				Layers.push({ y: Y, type: layerTypes.AIR });
			} else if (mossyDensity >= this.Settings.mossyMinDensity / 100) {
				Layers.push({ y: Y, type: layerTypes.MOSSY });
			} else {
				Layers.push({ y: Y, type: layerTypes.NONE });
			}
		}

		const groups: { type: layerTypes; start: number; end: number }[] = [];

		for (const { y, type } of Layers) {
			const last = groups.at(-1);
			if (last?.type === type) last.end = y;
			else groups.push({ type, start: y, end: y });
		}
	}
}
