import type { Bot } from "mineflayer";
import type { Settings } from "../Types.js";
import { Inventory } from "./Inventory.js";
import Utility from "../Utility.js";
import Behavior from "./Behavior.js";

export default class Controls extends Behavior {
	private Inventory: Inventory;

	constructor(Bot: Bot, Settings: Settings, Inventory: Inventory) {
		super(Bot, Settings);
		this.Inventory = Inventory;
	}

	async startFly(): Promise<void> {
		if (!this.Bot.entity.elytraFlying) {
			await this.Bot.look(0, 0);
			const Elytras = this.Inventory.getElytras();
			if (Elytras[0] !== undefined) {
				await this.Bot.equip(Elytras[0], "torso");
			}
			this.Bot.setControlState("jump", true);
			await Utility.Wait(75);
			this.Bot.setControlState("jump", false);
			/*
			  Pachetti devono essere completi vedere mappings nel file protocol.json tutti i campi!
			  node_modules/minecraft-data/minecraft-data/data/pc/26.1/protocol.json:10479 
			  Solo 26.1
			*/
			this.Bot._client.write("entity_action", {
				entityId: this.Bot.entity.id,
				actionId: "start_fall_flying",
				jumpBoost: 0,
			});
			this.Bot.physicsEnabled = false;
		}
	}

	async stopFly() {
		if (this.Bot.entity.elytraFlying) {
			this.Bot._client.write("entity_action", {
				entityId: this.Bot.entity.id,
				actionId: "start_fall_flying",
				jumpBoost: 0,
			});
			this.Bot.physicsEnabled = true;
		}
	}
}
