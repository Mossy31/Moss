import type { Settings } from "../Types.js";
import { Inventory } from "./Inventory.js";
import type { Bot } from "mineflayer";
import Behavior from "./Behavior.js";
import { wait } from "../time.js";

export default class FlightControls extends Behavior {
	private inventory: Inventory;

	constructor(bot: Bot, settings: Settings, inventory: Inventory) {
		super(bot, settings);
		this.inventory = inventory;
	}

	async startFly(): Promise<void> {
		if (!this.bot.entity.elytraFlying) {
			await this.bot.look(0, 0);
			const elytras = this.inventory.getUsableElytras();
			if (elytras[0] !== undefined) {
				await this.bot.equip(elytras[0], "torso");
			}
			this.bot.setControlState("jump", true);
			await wait(75);
			this.bot.setControlState("jump", false);
			/*
			  I pacchetti devono essere completi, con tutti i campi: vedere i mappings nel file protocol.json
			  node_modules/minecraft-data/minecraft-data/data/pc/26.1/protocol.json:10479 
			  Vale solo per la 26.1
			*/
			this.bot._client.write("entity_action", {
				entityId: this.bot.entity.id,
				actionId: "start_fall_flying",
				jumpBoost: 0,
			});
			this.bot.physicsEnabled = false;
		}
	}

	async stopFly() {
		if (this.bot.entity.elytraFlying) {
			this.bot._client.write("entity_action", {
				entityId: this.bot.entity.id,
				actionId: "start_fall_flying",
				jumpBoost: 0,
			});
			this.bot.physicsEnabled = true;
		}
	}
}
