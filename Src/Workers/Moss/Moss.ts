import { Worker } from "../../Worker.js";
import type { Settings } from "../../Types.js";
import type { Block } from "prismarine-block";
import { Scanner } from "../../Behaviors/Scanner.js";

import { mineflayer as Viewer } from "prismarine-viewer";

import Controls from "../../Behaviors/Controls.js";
import { Inventory } from "../../Behaviors/Inventory.js";
import Utility from "../../Utility.js";
import { resolve } from "node:dns";
import { utimes } from "node:fs";

export default class Moss extends Worker {
	private Scanner: Scanner;
	private Inventory: Inventory;
	private Controls: Controls;
	constructor(Settings: Settings) {
		super(Settings);
		this.Scanner = new Scanner(this.Bot, this.Settings);
		this.Inventory = new Inventory(this.Bot, this.Settings);
		this.Controls = new Controls(this.Bot, this.Settings, this.Inventory);
	}

	async Setup(): Promise<void> {
		Viewer(this.Bot, { port: this.Settings.viewerPort, firstPerson: true });
	}

	async Core(): Promise<void> {
		this.Bot.on("chat", (Username: string, Msg: string) => {
			if ((Username === "elonMuschio" && Msg === "Fly") || Msg === "F") {
				return this.Lisa();
			}
			return new Promise((resolve) => {
				resolve();
			});
		});
	}

	private async Lisa(): Promise<void> {
		for (let i = 0; i < 16; i++) {
			Utility.Wait(150)
			const Target = this.Scanner.Search(this.Bot.entity.position.floored());
			if (Target !== undefined) {
				await this.Controls.Fly(true);
				Utility.Wait(15);
				await this.Pf.goTo(Target.position.offset(0, 1, 0));
				Utility.Wait(15);
				await this.Controls.Fly(false);
				Utility.Wait(15);
				await this.Bonemeal(Target);
			}
		}
	}

	private regionCompleted(Id: string): boolean {
		return false;
	}

	private async Bonemeal(Target: Block): Promise<void> {
		await this.Bot.lookAt(Target.position);
		this.Bot.activateBlock(Target);
	}
}
