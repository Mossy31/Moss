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

	public getRegions(Location: Vec3): { air: GroupInfo; mossy: GroupInfo }[] {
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
			if (airDensity >= this.Settings.airMinDensity / 100) {
				Layers.push({ y: Y, type: layerTypes.AIR });
			} else if (mossyDensity >= this.Settings.mossyMinDensity / 100) {
				Layers.push({ y: Y, type: layerTypes.MOSSY });
			} else {
				Layers.push({ y: Y, type: layerTypes.NONE });
			}
		}

		let groupLastLayer: LayerInfo | undefined = undefined;
		let groupTypeStreak: number = 0;
		let groupTypeStartY: number = 0;

		const layerGroups: GroupInfo[] = [];
		for (const Layer of Layers) {
			if (groupLastLayer !== undefined && groupLastLayer.type === Layer.type) {
				groupTypeStreak++;
			} else {
				if (groupLastLayer !== undefined) {
					layerGroups.push({
						range: [groupTypeStartY, groupLastLayer.y],
						type: groupLastLayer.type,
					});
				}
				groupTypeStreak = 1;
				groupTypeStartY = Layer.y;
				groupLastLayer = Layer;
			}
		}

		let regionLastGroup: GroupInfo | undefined = undefined;
		let _mossyGroup;
		let _airGroup;

		const Regions = [];
		for (const Group of layerGroups) {
			if (Group !== undefined) {
				if (Group.type === layerTypes.MOSSY) {
					_mossyGroup = true;
					_airGroup = false;
				} else if (Group.type === layerTypes.AIR) {
					if (_mossyGroup && regionLastGroup !== undefined) {
						Regions.push({ air: Group, mossy: regionLastGroup });
					}
					_mossyGroup = false;
					_airGroup = true;
				} else {
					_mossyGroup = false;
					_airGroup = false;
				}
			}
			regionLastGroup = Group;
		}

		return Regions;
	}
}
