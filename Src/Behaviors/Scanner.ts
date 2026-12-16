import type { Bot } from "mineflayer";
import type { Settings } from "../Types.js";
import { Vec3 } from "vec3";
import type { Block } from "prismarine-block";
import mossPropagation from "../Settings/mossPropagation.json" with { type: "json" };
import Utility from "../Utility.js";
import Behavior from "./Behavior.js";

export class Scanner extends Behavior {
	private airBlocksIDs: number[];
	private mossyBlocksIDs: number[];
	private mossBlockID: number;
	private Range: number;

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

		const Candidate = Utility.getBlockID(
			"moss_block",
			this.Settings.botVersion,
		);
		if (Candidate !== undefined) {
			this.mossBlockID = Candidate;
		} else {
			throw new Error(
				"The moss block id isn't correct can't find the moss blocks id from mcdata",
			);
		}

		this.Range = this.Settings.Range;
	}

	Search(
		Location: Vec3,
		Region: (number | undefined)[] = [undefined, undefined],
	): Block | undefined {
		const worldBottom: number = this.Bot.game.minY;
		const worldTop: number = worldBottom + this.Bot.game.height;
		const toBonemeal = [];

		for (let X = Location.x; X < Location.x + this.Range; X++) {
			for (let Y = Region[0] ?? worldBottom; Y < (Region[1] ?? worldTop); Y++) {
				for (let Z = Location.z; Z < Location.z + this.Range; Z++) {
					const Block = this.Bot.blockAt(new Vec3(X, Y, Z));
					if (Block != null && Block.type == this.mossBlockID) {
						const blockUp = this.Bot.blockAt(new Vec3(X, Y + 1, Z));
						if (blockUp != null && this.airBlocksIDs.includes(blockUp.type)) {
							toBonemeal.push({
								Block: Block,
								Times: this.getPerimeter(Block.position),
							});
						}
					}
				}
			}
		}
		if (toBonemeal.length > 1) {
			toBonemeal.sort((A, B) => {
				const distA = Math.max(
					this.Bot.entity.position.distanceTo(A.Block.position),
					1,
				);
				const distB = Math.max(
					this.Bot.entity.position.distanceTo(B.Block.position),
					1,
				);
				const P = this.Settings.propagationWeight;
				const D = this.Settings.distanceWeight;
				// Perche deve restituire un numero negativo se A < B e positivo se A > B
				return (B.Times * P) / (distB * D) - (A.Times * P) / (distA * D);
			});
		}
		if (toBonemeal[0] !== undefined) {
			return toBonemeal[0].Block;
		}
		return undefined;
	}

	private getPerimeter(Point: Vec3) {
		let Blocks = 0;
		for (const Colum of mossPropagation.Table) {
			// Some test i made for the positions to get how down and how up can the moss expand :P
			let Yep = false;
			const [x, y, z] = Colum.Coords as [number, number, number];
			const Det = Point.plus(new Vec3(x, y, z).offset(0, 1, 0));
			const blockDet = this.Bot.blockAt(Det);
			if (blockDet != null && this.airBlocksIDs.includes(blockDet.type)) {
				// θ is the variable smth from grece
				for (let θ = 1; θ <= 6; θ++) {
					const Current = Det.plus(new Vec3(0, -θ, 0));
					const Block = this.Bot.blockAt(Current);
					if (Block != null && this.mossyBlocksIDs.includes(Block.type)) {
						Yep = true;
						break;
					}
				}
			} else {
				for (let θ = 1; θ <= 5; θ++) {
					const Current = Det.plus(new Vec3(0, θ, 0));
					const Block = this.Bot.blockAt(Current);
					if (Block != null && this.airBlocksIDs.includes(Block.type)) {
						const blockUnder = this.Bot.blockAt(Current.offset(0, -1, 0));
						if (
							blockUnder != null &&
							this.mossyBlocksIDs.includes(blockUnder.type)
						) {
							Yep = true;
							break;
						}
					}
				}
			}
			if (Yep) {
				Blocks += Colum.Number;
			}
		}
		return Blocks;
	}
}
