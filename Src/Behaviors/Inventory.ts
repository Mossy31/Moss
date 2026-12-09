import { type Item } from "prismarine-item";
import Behavior from "./Behavior.js";
import Utility from "../Utility.js";
import { type Recipe } from "prismarine-recipe";

export class Inventory extends Behavior {
	async selectBonemeal(Item: string): Promise<void> {
		const Inv = this.Bot.inventory.slots;
		const boneBlocksStacks: Item[] = [];
		const bonemealStacks: Item[] = [];
		const bonemealID = Utility.getItemID("bone_meal", this.Bot.version);
		const Crafting: Recipe | undefined = this.Bot.recipesFor(
			bonemealID ?? -1,
			null,
			null,
			null,
		)?.[0];
		for (let Slot of Inv) {
			if (Slot !== null) {
				if (Slot.name === "bone_meal") {
					bonemealStacks.push(Slot);
				} else if (Slot.name === "bone_block") {
					boneBlocksStacks.push(Slot);
				}
			}
		}
		if (bonemealStacks.length > 0) {
			if (bonemealStacks.length > 1) {
				bonemealStacks.sort((A, B) => {
					return A.count - B.count;
				});
			}
			if (bonemealStacks[0] !== undefined) {
				await this.Bot.equip(bonemealStacks[0], "hand");
			}
		} else if (boneBlocksStacks.length > 0) {
			if (boneBlocksStacks.length > 1) {
				boneBlocksStacks.sort((A, B) => {
					return A.count - B.count;
				});
			}
			if (bonemealStacks[0] !== undefined) {
				if (Crafting !== undefined) {
					this.Bot.craft(Crafting, this.Settings.boneBlocksToCraftPerTime);
				}
				await this.selectBonemeal();
			}
		} else {
			Utility.logError("No bonemeal in the Bot inventory");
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
							return Value.id === 23;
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
		const itemName = Utility.getItemID(Name, this.Bot.version);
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
