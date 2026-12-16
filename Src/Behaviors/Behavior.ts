import type { Settings } from "../Types.js";
import type { Bot } from "mineflayer";

export default class Behavior {
	protected bot: Bot;
	protected settings: Settings;
	constructor(bot: Bot, settings: Settings) {
		this.bot = bot;
		this.settings = settings;
	}
}
