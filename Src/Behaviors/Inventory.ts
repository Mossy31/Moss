import { getEnchantId, getItemId } from "../registry.js";
import { type RecipeItem } from "prismarine-recipe";
import { logDebug, logError } from "../log.js";
import { type Item } from "prismarine-item";
import Behavior from "./Behavior.js";

export class Inventory extends Behavior {
	async equipOrCraft(itemName: string, count = 1): Promise<void> {
		const itemId = getItemId(itemName, this.settings.botVersion);

		if (itemId === undefined) {
			logError("[Inventory.ts] No item ID");
			return;
		}

		if (this.bot.heldItem?.type === itemId) {
			return;
		}

		const inv = this.bot.inventory.items();
		const candidates = [];

		for (const slot of inv) {
			if (slot.type === itemId) {
				candidates.push(slot);
			}
		}

		if (candidates[0] !== undefined) {
			if (candidates[1] !== undefined) {
				candidates.sort((a, b) => {
					return b.count - a.count;
				});
			}
			await this.bot.equip(candidates[0], "hand");
			return;
		}

		const recipes = this.bot.recipesFor(itemId, null, null, null);
		if (recipes[0] !== undefined) {
			for (const recipe of recipes) {
				const ingredients = recipe.delta.filter((r: RecipeItem) => {
					// Controlla che siano negativi
					return r.count < 0;
				});
				if (this.hasIngredients(ingredients, count)) {
					await this.bot.craft(recipe, count);
					await this.equipOrCraft(itemName, count);
					break;
				}
			}
		}
	}

	// Returns true if all the items are found in the right quantity
	private hasIngredients(ingredients: RecipeItem[], count: number): boolean {
		const ingredientIds = [];
		const ingredientCounts = [];
		for (const ingredient of ingredients) {
			ingredientIds.push(ingredient.id);
			ingredientCounts.push(Math.abs(ingredient.count) * count);
		}
		const inv = this.bot.inventory.items();
		for (const slot of inv) {
			for (const [i, id] of ingredientIds.entries()) {
				if (slot.type === id) {
					if (ingredientCounts[i] !== undefined) {
						ingredientCounts[i] -= count;
						break;
					}
				}
			}
		}
		return !ingredientCounts.some((value: number) => {
			return value > 0;
		});
	}

	getUsableElytras(): Item[] {
		const elytras = this.getItems("elytra");
		const workingElytras: Item[] = [];
		if (elytras.length > 0) {
			elytras.sort((a, b) => {
				return a.durabilityUsed - b.durabilityUsed;
			});
			for (const elytra of elytras) {
				const minDurability =
					elytra.maxDurability *
					(this.settings.elytraMinDurabilityPercent / 100);
				const durability = elytra.maxDurability - elytra.durabilityUsed;
				if (durability <= minDurability) {
					const enchants = elytra.enchants;
					// 23 è l'ID di Mending
					// some() controlla se c'è almeno un elemento che rispetta la condizione
					if (
						enchants !== undefined &&
						enchants.enchantments?.some((value) => {
							return (
								value.id === getEnchantId("mending", this.settings.botVersion)
							);
						})
					) {
						//logDebug("Elytra has Mending");
						workingElytras.push(elytra);
					} else {
						logError("Broken elytra does not have Mending");
					}
				} else {
					//logDebug("Elytra is Fine");
					workingElytras.push(elytra);
				}
			}
		} else {
			logError("No elytra in the Inv");
		}
		return workingElytras;
	}

	private getItems(name: string): Item[] {
		const itemName = getItemId(name, this.settings.botVersion);
		const inv = this.bot.inventory.slots;
		const slots = [];
		if (inv !== null) {
			for (const slot of inv) {
				if (slot !== null && slot.type === itemName) {
					slots.push(slot);
				}
			}
		}
		return slots;
	}
}
