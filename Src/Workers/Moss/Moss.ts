import { Worker } from "../../Worker.js";
import type { Settings } from "../../Types.js";
import type { Block } from "prismarine-block";
import { Scanner } from "../../Behaviors/Scanner.js";

import { mineflayer as Viewer } from "prismarine-viewer";

import Controls from "../../Behaviors/Controls.js";
import { Inventory } from "../../Behaviors/Inventory.js";
import Utility from "../../Utility.js";
import EventEmitter, { once } from "events";

export default class Moss extends Worker {
	private Scanner: Scanner;
	private Inventory: Inventory;
	private Controls: Controls;
	private _Running: boolean = false;
	constructor(Settings: Settings) {
		super(Settings);
		this.Scanner = new Scanner(this.Bot, this.Settings);
		this.Inventory = new Inventory(this.Bot, this.Settings);
		this.Controls = new Controls(this.Bot, this.Settings, this.Inventory);
	}

	async Setup(): Promise<void> {
		// TODO: In the future i'm gonna make a inde.d.ts for other shit in the Project folder
		// As unknown as EventEmmiter è brutto da vedere
		await once(this.Bot as unknown as EventEmitter, "spawn");
		Viewer(this.Bot, { port: this.Settings.viewerPort, firstPerson: true });
	}

	async Core(): Promise<void> {
		this.Bot.on("chat", (Username: string, Msg: string) => {
			if (Username === "elonMuschio" && (Msg === "Test" || Msg === "T")) {
				if(!this._Running) {
					return this.Lisa();
				}
			}
			return new Promise((resolve) => {
				resolve();
			});
		});
	}

	private async Lisa(): Promise<void> {
		this._Running = true;
		const Tg = this.Bot.entity.position.floored();
		let Iterations = 0;
		let Precedente: Block | undefined = undefined;
		while (
			!this.regionCompleted("1") &&
			Iterations < this.Settings.maxIterationsPerChunk
		) {
			await Utility.Wait(25);
			const Target = this.Scanner.Search(Tg);
			if (Target !== undefined) {
				// TODO: Usare equals()
				if (Target.position.toString() !== Precedente?.position.toString()) {
					await this.Controls.startFly();
					await Utility.Wait(125);
					await this.Pf.goTo(Target.position.offset(0, 1, 0));
				}
				await Utility.Wait(100);
				await this.Bonemeal(Target);
			}
			Iterations++;
			Precedente = Target;
		}
		this._Running = false;
	}

	private regionCompleted(Id: string): boolean {
		return false;
	}

	private async Bonemeal(Target: Block): Promise<void> {
		await this.Inventory.smartSelect('bone_meal', this.Settings.craftTimes);
		await this.Bot.lookAt(Target.position);
		await this.Bot.activateBlock(Target);
		await Utility.Wait(25);
	}
}
