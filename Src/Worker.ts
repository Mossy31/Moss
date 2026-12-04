import { createBot, type Bot } from "mineflayer";
import { Pathfinder } from "./Pathfinder.ts";
import Utility from "./Utility.ts";
import type { Settings } from "./Types.ts";

export abstract class Worker {
	protected Settings: Settings;
	protected Bot: Bot;
	protected Pf: Pathfinder;
	public Name: string;

	static getAuth(Settings: Settings) {
		if (Settings.Auth === "offline" || Settings.Auth === "microsoft") {
			return Settings.Auth;
		} else {
			Utility.logError(
				'No default Auth config found using default Offline, Quick fix change the Settings.json Auth should be "offline" or "microsoft"',
			);
		}
	}

	constructor(Name: string, Settings: Settings) {
		this.Name = Name;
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
		this.Bot.on("kicked", (Res) => {
			Utility.logDebug(this.Name + ": " + Res)
		});

		this.Bot._client.on("error", (Error) => {
			Utility.logError(this.Name + ": " + Error)
		});
	}

	abstract Setup(): Promise<number>;

	abstract Core(): Promise<void>;
}
