import { Worker } from "../../Worker.js";
import type { Settings } from "../../Types.js";
import type { Block } from "prismarine-block";
import { Scanner } from "../../Behaviors/Scanner.js";

import { mineflayer as Viewer } from "prismarine-viewer";

import Controls from "../../Behaviors/Controls.js";
import { Inventory } from "../../Behaviors/Inventory.js";
import Utility from "../../Utility.js";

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
		const Tg = this.Bot.entity.position.floored();
		let Iterations = 0;
		let Precedente: Block | undefined = undefined;
		while (
			!this.regionCompleted("1") &&
			Iterations < this.Settings.maxIterationsPerChunk
		) {
			await Utility.Wait(250);
			const Target = this.Scanner.Search(Tg);
			if (Target !== undefined) {
				Utility.Log(Target.position.toString() !== Precedente?.position.toString(), 'green')
				if (Target.position.toString() !== Precedente?.position.toString()) {
					await this.Controls.Fly(true);
					await Utility.Wait(15);
					await this.Pf.goTo(Target.position.offset(0, 1, 0));
					await Utility.Wait(15);
					await this.Controls.Fly(false);
				}
				await Utility.Wait(15);
				await this.Bonemeal(Target);
			}
			Iterations++;
			Precedente = Target;
		}
		//Utility.logDebug(Iterations)
	}

	private regionCompleted(Id: string): boolean {
		return false;
	}

	private async Bonemeal(Target: Block): Promise<void> {
		this.Inventory.selectBonemeal();
		await this.Bot.lookAt(Target.position);
		this.Bot.activateBlock(Target);
		Utility.Wait(150);
	}
}
