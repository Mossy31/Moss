import type { Item } from "prismarine-item";
import Behavior from "./Behavior.js";
import Utility from "../Utility.js";

export class Inventory extends Behavior {
	getElytras(): Item[] {
		const Elytras = this.getItems("elytra");
		const workingElytras: Item[] = [];
		if (Elytras.length > 0) {
			Elytras.sort((A, B) => {
				return A.durabilityUsed - B.durabilityUsed;
			});
			for (const Elytra of Elytras) {
				const minDurability =
					Elytra.maxDurability * this.Settings.elytraMinDurabilityPercent;
				const Durability = Elytra.maxDurability - Elytra.durabilityUsed;
				if (Durability <= minDurability) {
					const Enchants = Elytra.enchants;
					//23 Mendign ID
					//Some controlla se c'è almeno un elemento che rispetta la condizione
					if (
						Enchants !== undefined &&
						Enchants.enchantments.some((Value) => {
							return Value.id === 23;
						})
					) {
						Utility.logDebug("Elytra has Mending");
						workingElytras.push(Elytra);
					} else {
						Utility.logError("Broken elytra does not have Mending");
					}
				} else {
					Utility.logDebug("Elytra is Fine");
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
				if (Slot !== null && Slot.type == itemName) {
					Slots.push(Slot);
				}
			}
		}
		return Slots;
	}
}
