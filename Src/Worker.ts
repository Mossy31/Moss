import { createBot, type Bot } from "mineflayer";
import { Pathfinder } from "./Behaviors/Pathfinder.js";
import type { Settings } from "./Types.js";
import Utility from "./Utility.js";

export abstract class Worker {
	protected Settings: Settings;
	protected Bot: Bot;
	protected Pf: Pathfinder;

	static getAuth(Settings: Settings) {
		if (Settings.Auth === "offline" || Settings.Auth === "microsoft") {
			return Settings.Auth;
		} else {
			Utility.logError(
				'No default Auth config found using default Offline, Quick fix change the Settings.json Auth should be "offline" or "microsoft"',
			);
			return "offline";
		}
	}

	constructor(Settings: Settings) {
		this.Settings = Settings;
		this.Bot = createBot({
			host: Settings.botServer,
			port: Settings.botPort,
			username: Settings.botName,
			version: Settings.botVersion,
			auth: Worker.getAuth(Settings),
		});
		this.Pf = new Pathfinder(this.Bot, this.Settings);

		// Just for debugging

		this.Bot.on("end", (Reason) =>  {
			Utility.logError("[Bot][End] " + this.Bot.username + ": " + Reason)
		})

		this.Bot.on("kicked", (Res) => {
			Utility.logError("[Bot][Kicked] " + this.Bot.username + ": " + Res);
		});

		this.Bot.on("error", (Error) => {
			Utility.logError("[Bot][Error] " + this.Bot.username + ": " +  Error)
		})

		this.Bot._client.on("error", (Error) => {
			Utility.logError("[Client][Error] " + this.Bot.username + ": " + Error);
		});
	}

	// Dove imposti tipo le CallBack o roba del Genere
	abstract Setup(): Promise<void>;

	abstract Core(): Promise<void>;
}
