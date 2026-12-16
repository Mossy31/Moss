import { Pathfinder } from "./Behaviors/Pathfinder.js";
import { createBot, type Bot } from "mineflayer";
import type { Settings } from "./Types.js";
import { logError } from "./log.js";

export abstract class BaseBot {
	protected settings: Settings;
	protected bot: Bot;
	protected pathfinder: Pathfinder;

	static getAuth(settings: Settings) {
		if (settings.auth === "offline" || settings.auth === "microsoft") {
			return settings.auth;
		} else {
			logError(
				'No default Auth config found using default Offline, Quick fix change the Settings.json auth should be "offline" or "microsoft"',
			);
			return "offline";
		}
	}

	constructor(settings: Settings) {
		this.settings = settings;
		this.bot = createBot({
			host: settings.botServer,
			port: settings.botPort,
			username: settings.botName,
			version: settings.botVersion,
			auth: BaseBot.getAuth(settings),
		});
		this.pathfinder = new Pathfinder(this.bot, this.settings);

		// Just for debugging

		this.bot.on("end", (reason) => {
			logError("[Bot][End] " + this.bot.username + ": " + reason);
		});

		this.bot.on("kicked", (res) => {
			logError("[Bot][Kicked] " + this.bot.username + ": " + res);
		});

		this.bot.on("error", (error) => {
			logError("[Bot][Error] " + this.bot.username + ": " + error);
		});

		this.bot._client.on("error", (error) => {
			logError("[Client][Error] " + this.bot.username + ": " + error);
		});
	}

	// Dove si impostano le callback e simili
	abstract setup(): Promise<void>;

	abstract start(): Promise<void>;
}
