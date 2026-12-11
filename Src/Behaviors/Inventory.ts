import Behavior from "./Behavior.js";
import Utility from "../Utility.js";
import { type Item } from "prismarine-item";
import { type RecipeItem } from "prismarine-recipe";

export class Inventory extends Behavior {
	async smartSelect(ItemName: string, Count = 1): Promise<void> {
		const ItemID = Utility.getItemID(ItemName, this.Settings.botVersion);

		if (ItemID === undefined) {
			Utility.logError("[Inventory.ts] No item ID");
			return;
		}

		if (this.Bot.heldItem?.type === ItemID) {
			return;
		}

		const Inv = this.Bot.inventory.items();
		const Candidates = [];

		for (const Slot of Inv) {
			if (Slot.type === ItemID) {
				Candidates.push(Slot);
			}
		}

		if (Candidates[0] !== undefined) {
			if (Candidates[1] !== undefined) {
				Candidates.sort((A, B) => {
					return B.count - A.count;
				});
			}
			await this.Bot.equip(Candidates[0], "hand");
			return;
		}

		const Recipes = this.Bot.recipesFor(ItemID, null, null, null);
		if (Recipes[0] !== undefined) {
			for (const Recipe of Recipes) {
				const Ingredients = Recipe.delta.filter((R: RecipeItem) => {
					// Controlla che siano negativi
					return R.count < 0;
				});
				if (this.checkFor(Ingredients, Count)) {
					await this.Bot.craft(Recipe, Count);
					await this.smartSelect(ItemName, Count);
					break;
				}
			}
		}
	}

	// Returns true if all the items are found in the right quantity
	private checkFor(Ingredients: RecipeItem[], Count: number): boolean {
		const IngredientIdsArr = [];
		const IngredientCountsArr = [];
		for (const Ingredient of Ingredients) {
			IngredientIdsArr.push(Ingredient.id);
			IngredientCountsArr.push(Math.abs(Ingredient.count) * Count);
		}
		const Inv = this.Bot.inventory.items();
		for (const Slot of Inv) {
			for (const [I, Id] of IngredientIdsArr.entries()) {
				if (Slot.type === Id) {
					if (IngredientCountsArr[I] !== undefined) {
						IngredientCountsArr[I] -= Count;
						break;
					}
				}
			}
		}
		return !IngredientCountsArr.some((Value: number) => {
			return Value > 0;
		});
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
							return (
								Value.id ===
								Utility.getEnchantID("mending", this.Settings.botVersion)
							);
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
