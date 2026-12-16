import { getBlockIds } from "../registry.js";
import type { Settings } from "../Types.js";
import type { Bot } from "mineflayer";
import Behavior from "./Behavior.js";
import { Vec3 } from "vec3";

enum LayerType {
	Mossy,
	Air,
	None,
}

export default class RegionAnalyzer extends Behavior {
	private airBlockIds;
	private mossyBlockIds;
	constructor(bot: Bot, settings: Settings) {
		super(bot, settings);

		this.airBlockIds = getBlockIds(
			this.settings.airBlocksNames,
			this.settings.botVersion,
		);

		this.mossyBlockIds = getBlockIds(
			this.settings.mossyBlocksNames,
			this.settings.botVersion,
		);
	}

	// Calcola per ogni layer la densità di aria e di blocchi che possono diventare muschio
	// location deve essere l'origine del chunk
	public findMossRegions(location: Vec3): number[][] {
		const chunk = this.bot.world.getColumnAt(location);
		const layers: Array<{ y: number; type: LayerType }> = [];
		for (
			let y = this.bot.game.minY;
			y < this.bot.game.minY + this.bot.game.height;
			y++
		) {
			let airDensity = 0;
			let mossyDensity = 0;
			for (let x = 0; x < 16; x++) {
				for (let z = 0; z < 16; z++) {
					const id = chunk.getBlock(new Vec3(x, y, z)).type;
					if (this.airBlockIds.includes(id)) {
						airDensity++;
					} else if (this.mossyBlockIds.includes(id)) {
						mossyDensity++;
					}
				}
			}
			airDensity /= 16 * 16;
			mossyDensity /= 16 * 16;
			if (airDensity >= this.settings.airMinDensity / 100) {
				layers.push({ y: y, type: LayerType.Air });
			} else if (mossyDensity >= this.settings.mossyMinDensity / 100) {
				layers.push({ y: y, type: LayerType.Mossy });
			} else {
				layers.push({ y: y, type: LayerType.None });
			}
		}

		const groups: { type: LayerType; start: number; end: number }[] = [];

		for (const { y, type } of layers) {
			const last = groups.at(-1);
			if (last?.type === type) last.end = y;
			else groups.push({ type, start: y, end: y });
		}

		const regions: number[][] = [];

		for (const [i, group] of groups.entries()) {
			if (i === 0) continue;
			const last = groups.at(i - 1);
			if (
				last?.type === LayerType.Mossy &&
				last.end - last.start + 1 >= this.settings.mossyLayers
			) {
				if (
					group.type === LayerType.Air &&
					group.end - group.start + 1 >= this.settings.airLayers
				) {
					regions.push([last?.start, group.end]);
				}
			}
		}

		return regions;
	}
}
