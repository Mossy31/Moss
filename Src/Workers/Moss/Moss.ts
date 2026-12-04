import { Vec3 } from "vec3";
import { Worker } from "../../Worker.ts";
import type { Settings } from "../../Types.ts";
import Utility from "../../Utility.ts";
import { mineflayer as Viewer } from "prismarine-viewer";
import mossPropagation from "./mossPropagation.json" with { type: "json" };
import type { Block } from "prismarine-block";
import type { Item } from "prismarine-item";

export default class Moss extends Worker {
	private airBlocksIDs: number[];
	private mossyBlocksIDs: number[];
	private mossBlockID: number;
	private Range: number;
	constructor(Name: string, Settings: Settings) {
		// Chiama costruttore genitore
		super(Name, Settings);
		this.airBlocksIDs = Utility.getBlocksIDs(
			this.Settings.airBlocksNames,
			this.Settings.botVersion,
		);
		this.mossyBlocksIDs = Utility.getBlocksIDs(
			this.Settings.mossyBlocksNames,
			this.Settings.botVersion,
		);
		const Candidate = Utility.getBlockID("moss_block", this.Bot.version);
		if (Candidate) {
			this.mossBlockID = Candidate;
		} else {
			throw new Error(
				"The moss block id isn't correct can't find the moss blocks id from mcdata",
			);
		}
		this.Range = this.Settings.Range;
	}

	async Setup(): Promise<number> {
		this.Bot.once("spawn", () => {
			Viewer(this.Bot, { port: 4096, firstPerson: true });
		});
		return 404;
	}

	async Core(): Promise<void> {
		while (!this.regionCompleted("1")) {
			let Target = this.Search(this.Bot.entity.position.floored());
			if (Target === undefined) break;
			await this.Fly();
			await this.Pf.goTo(Target.position);
			await this.Bonemeal(Target);
		}
	}
	/* 
		Calcola date le cordinate di un blocco di Muschio:
		Quanti blocchi di Muschio in media con una bonemeal riuscirebbe a converitre
	 */

	private regionCompleted(Id: string): boolean {
		return false;
	}

	private Search(Location: Vec3): Block | undefined {
		const worldBottom: number = this.Bot.game.minY;
		const worldTop: number = worldBottom + this.Bot.game.height;

		const toBonemeal = [];

		for (let X = Location.x; X < Location.x + this.Range; X++) {
			for (let Y = worldBottom; Y < worldTop; Y++) {
				for (let Z = Location.z; Z < Location.z + this.Range; Z++) {
					const Block = this.Bot.blockAt(new Vec3(X, Y, Z));
					if (Block != null && Block.type == this.mossBlockID) {
						const blockUp = this.Bot.blockAt(new Vec3(X, Y + 1, Z));
						if (blockUp != null && this.airBlocksIDs.includes(blockUp.type)) {
							toBonemeal.push({
								Block: Block,
								Times: this.getPerimeter(Block.position, mossPropagation),
							});
						}
					}
				}
			}
		}
		if (toBonemeal.length > 0) {
			toBonemeal.sort((A, B) => {
				let distA = this.Bot.entity.position.distanceTo(A.Block.position);
				let distB = this.Bot.entity.position.distanceTo(B.Block.position);
				if ([distA, distB].includes(0)) return 0;
				// Perche deve restituire un numero negativo se A < B e positivo se A > B
				return B.Times / distB - A.Times / distA;
			});
			return toBonemeal[0].Block;
		}
		return undefined;
	}

	private getPerimeter(Point: Vec3, Propagation: typeof mossPropagation) {
		let Blocks = 0;
		for (let Colum of Propagation.Table) {
			// Some test i made for the positions to get how down and how up can the moss expand :P
			let Yep = false;
			let [x, y, z] = Colum.Coords as [number, number, number];
			let Det = Point.plus(new Vec3(x, y, z).offset(0, 1, 0));
			let blockDet = this.Bot.blockAt(Det);
			if (blockDet != null && this.airBlocksIDs.includes(blockDet.type)) {
				// θ is the variable smth from grece
				for (let θ = 1; θ <= 6; θ++) {
					let Current = Det.plus(new Vec3(0, -θ, 0));
					let Block = this.Bot.blockAt(Current);
					if (Block != null && this.mossyBlocksIDs.includes(Block.type)) {
						Yep = true;
					}
				}
			} else {
				for (let θ = 1; θ <= 5; θ++) {
					let Current = Det.plus(new Vec3(0, θ, 0));
					let Block = this.Bot.blockAt(Current);
					if (Block != null && this.airBlocksIDs.includes(Block.type)) {
						let blockUnder = this.Bot.blockAt(Current.offset(0, -1, 0));
						if (
							blockUnder != null &&
							this.mossyBlocksIDs.includes(blockUnder.type)
						) {
							Yep = true;
						}
						break;
					}
				}
			}
			if (Yep) {
				Blocks += Colum.Number;
			}
		}
		return Blocks;
	}

	private async Fly(): Promise<void> {
		if (!this.Bot.entity.elytraFlying) {
			this.Bot.physicsEnabled = true;

			await this.Bot.look(0, 0, true);

			await this.equipElytra();

			this.Bot.setControlState("jump", true);
			await Utility.Wait(1);
			this.Bot.setControlState("jump", false);

			//Pachetti devono essere completi vedere mappings nel file protocol.json tutti i campi!
			//node_modules/minecraft-data/minecraft-data/data/pc/26.1/protocol.json:10479
			this.Bot._client.write("entity_action", {
				entityId: this.Bot.entity.id,
				actionId: "start_fall_flying",
				jumpBoost: 0,
			});

			await Utility.Wait(1);

			this.Bot.physicsEnabled = false;
		}
	}

	private async equipElytra() {
		const elytras = this.getItems("elytra");
		if (elytras.length > 0) {
			elytras.sort((A, B) => {
				return A.durabilityUsed - B.durabilityUsed;
			});
			for (let elytra of elytras) {
				if (
					elytra.maxDurability - elytra.durabilityUsed <=
					elytra.maxDurability * this.Settings.elytraMinDurabilityPercent
				) {
					let Enchants = elytra.enchants;
					Utility.logDebug(Enchants);
					//23 Mendign ID
					//Some controlla se c'è almeno un elemento che rispetta la condizione
					if (
						Enchants !== undefined &&
						Enchants.some((Value) => {
							return Value.name == "mending";
						})
					) {
						Utility.logDebug("Elytra has Mending");
					} else {
						Utility.logError("Broken elytra does not have Mending");
					}
				} else {
					Utility.logDebug("Elytra is Fine");
					await this.Bot.equip(elytra, "torso");
					break;
				}
			}
		} else {
			Utility.logError("No elytra in the Inv");
			return;
		}
	}

	private getItems(Name: string): Item[] {
		const Inv = this.Bot.inventory.slots;
		const Slots = [];
		if (Inv != null) {
			for (let Slot of Inv) {
				if (Slot != null) {
					if (Slot.type == Utility.getItemID(Name, this.Bot.version)) {
						Slots.push(Slot);
					}
				}
			}
		}
		return Slots;
	}

	private async Bonemeal(Target: Block): Promise<void> {
		await this.Bot.lookAt(Target.position, true);
		this.Bot.activateBlock(Target);
	}
}
