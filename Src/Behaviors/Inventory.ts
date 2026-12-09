import { type Item } from "prismarine-item";
import Behavior from "./Behavior.js";
import Utility from "../Utility.js";

export class Inventory extends Behavior {
	async smartSelect(): Promise<void> {
		const Inv = this.Bot.inventory.items();
		const boneMealID = Utility.getItemID("bone_meal", this.Settings.botVersion);
		const boneBlockID = Utility.getItemID("bone_block", this.Settings.botVersion);
		if (boneMealID !== undefined && boneBlockID !== undefined) {
			if (this.Bot.heldItem?.type === boneMealID) {
				return;
			}
			const Recipie = this.Bot.recipesFor(boneMealID, null, null, null)[0];
			const boneBlocks: Item[] = [];
			const boneMeals: Item[] = [];
			for (const Slot of Inv) {
				if (Slot !== null) {
					if (Slot.type === boneMealID) {
						boneMeals.push(Slot);
					} else if (Slot.type === boneBlockID) {
						boneBlocks.push(Slot);
					}
				}
			}
			if (boneMeals[0] !== undefined) {
				if (boneMeals.length > 1) {
					boneMeals.sort((A, B) => {
						return B.count - A.count;
					});
				}
				await this.Bot.equip(boneMeals[0], "hand");
			} else if (boneBlocks[0] !== undefined) {
				if (boneBlocks.length > 1) {
					boneBlocks.sort((A, B) => {
						return B.count - A.count;
					});
				}
				if (boneBlocks[0].count < this.Settings.craftTimes) {
					Utility.logError("Not enought bone_blocks");
					return;
				} else {
					if (Recipie !== undefined) {
						for (let I = 0; I < this.Settings.craftTimes; I++) {
							await this.Bot.craft(Recipie, undefined);
							await Utility.Wait(15);
						}
						await this.smartSelect();
					} else {
						Utility.logError("No valid crafting recipie for Bonemeal");
						return;
					}
				}
			} else {
				Utility.logError("No bone_blocks and no bone_meal");
				return;
			}
		} else {
			Utility.logError("No id for bone_meal or bone_block :P");
		}
	}

	getElytras(): Item[] {
		const Elytras = this.getItems("elytra");
		const workingElytras: Item[] = [];
		if (Elytras.length > 0) {
			Elytras.sort((A, B) => {
				return A.durabilityUsed - B.durabilityUsed;
			});
			for (const Elytra of Elytras) {
				const minDurability =
					Elytra.maxDurability *
					(this.Settings.elytraMinDurabilityPercent / 100);
				const Durability = Elytra.maxDurability - Elytra.durabilityUsed;
				if (Durability <= minDurability) {
					const Enchants = Elytra.enchants;
					//23 Mendign ID
					//Some controlla se c'è almeno un elemento che rispetta la condizione
					if (
						Enchants !== undefined &&
						Enchants.enchantments?.some((Value) => {
							return Value.id === Utility.getEnchantID('mending', this.Settings.botVersion);
						})
					) {
						//Utility.logDebug("Elytra has Mending");
						workingElytras.push(Elytra);
					} else {
						Utility.logError("Broken elytra does not have Mending");
					}
				} else {
					//Utility.logDebug("Elytra is Fine");
					workingElytras.push(Elytra);
				}
			}
		} else {
			Utility.logError("No elytra in the Inv");
		}
		return workingElytras;
	}

	private getItems(Name: string): Item[] {
		const itemName = Utility.getItemID(Name, this.Settings.botVersion);
		const Inv = this.Bot.inventory.slots;
		const Slots = [];
		if (Inv !== null) {
			for (const Slot of Inv) {
				if (Slot !== null && Slot.type === itemName) {
					Slots.push(Slot);
				}
			}
		}
		return Slots;
	}
}
