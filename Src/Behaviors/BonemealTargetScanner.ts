import mossPropagation from "../Settings/mossPropagation.json" with { type: "json" };
import { getBlockId, getBlockIds } from "../registry.js";
import type { Block } from "prismarine-block";
import type { Settings } from "../Types.js";
import type { Bot } from "mineflayer";
import Behavior from "./Behavior.js";
import { Vec3 } from "vec3";

export class BonemealTargetScanner extends Behavior {
	private airBlockIds: number[];
	private mossyBlockIds: number[];
	private mossBlockId: number;
	private range: number;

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

		const candidate = getBlockId("moss_block", this.settings.botVersion);
		if (candidate !== undefined) {
			this.mossBlockId = candidate;
		} else {
			throw new Error(
				"The moss block id isn't correct can't find the moss blocks id from mcdata",
			);
		}

		this.range = this.settings.range;
	}

	findBestTarget(
		location: Vec3,
		region: (number | undefined)[] = [undefined, undefined],
	): Block | undefined {
		const worldBottom: number = this.bot.game.minY;
		const worldTop: number = worldBottom + this.bot.game.height;
		const toBonemeal = [];

		for (let x = location.x; x < location.x + this.range; x++) {
			for (let y = region[0] ?? worldBottom; y < (region[1] ?? worldTop); y++) {
				for (let z = location.z; z < location.z + this.range; z++) {
					const block = this.bot.blockAt(new Vec3(x, y, z));
					if (block != null && block.type == this.mossBlockId) {
						const blockUp = this.bot.blockAt(new Vec3(x, y + 1, z));
						if (blockUp != null && this.airBlockIds.includes(blockUp.type)) {
							toBonemeal.push({
								block: block,
								times: this.getSpreadScore(block.position),
							});
						}
					}
				}
			}
		}
		if (toBonemeal.length > 1) {
			toBonemeal.sort((a, b) => {
				const distA = Math.max(
					this.bot.entity.position.distanceTo(a.block.position),
					1,
				);
				const distB = Math.max(
					this.bot.entity.position.distanceTo(b.block.position),
					1,
				);
				const p = this.settings.propagationWeight;
				const d = this.settings.distanceWeight;
				// Perché deve restituire un numero negativo se a va prima di b e positivo se va dopo
				return (b.times * p) / (distB * d) - (a.times * p) / (distA * d);
			});
		}
		if (toBonemeal[0] !== undefined) {
			return toBonemeal[0].block;
		}
		return undefined;
	}

	private getSpreadScore(point: Vec3) {
		let blocks = 0;
		for (const column of mossPropagation.table) {
			// Some tests I made on the positions to find how far down and up the moss can spread :P
			let canSpread = false;
			const [x, y, z] = column.coords as [number, number, number];
			const det = point.plus(new Vec3(x, y, z).offset(0, 1, 0));
			const blockDet = this.bot.blockAt(det);
			if (blockDet != null && this.airBlockIds.includes(blockDet.type)) {
				// θ is the variable, something from Greece
				for (let θ = 1; θ <= 6; θ++) {
					const current = det.plus(new Vec3(0, -θ, 0));
					const block = this.bot.blockAt(current);
					if (block != null && this.mossyBlockIds.includes(block.type)) {
						canSpread = true;
						break;
					}
				}
			} else {
				for (let θ = 1; θ <= 5; θ++) {
					const current = det.plus(new Vec3(0, θ, 0));
					const block = this.bot.blockAt(current);
					if (block != null && this.airBlockIds.includes(block.type)) {
						const blockUnder = this.bot.blockAt(current.offset(0, -1, 0));
						if (
							blockUnder != null &&
							this.mossyBlockIds.includes(blockUnder.type)
						) {
							canSpread = true;
							break;
						}
					}
				}
			}
			if (canSpread) {
				blocks += column.number;
			}
		}
		return blocks;
	}
}
