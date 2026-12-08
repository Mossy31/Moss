import type { Bot } from "mineflayer";
import type { Settings } from "../Types.js";

export default class Behavior {
	protected Bot: Bot;
	protected Settings: Settings;
	constructor(Bot: Bot, Settings: Settings) {
		this.Bot = Bot;
		this.Settings = Settings;
	}
}
