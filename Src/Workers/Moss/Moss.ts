import { Worker } from "../../Worker.js";
import type { Settings } from "../../Types.js";
import type { Block } from "prismarine-block";
import { Scanner } from "../../Behaviors/Scanner.js";

import { mineflayer as Viewer } from "prismarine-viewer";

import Controls from "../../Behaviors/Controls.js";
import { Inventory } from "../../Behaviors/Inventory.js";
import Utility from "../../Utility.js";
import EventEmitter, { once } from "events";
import RegionAnalyzer from "../../Behaviors/RegionAnayzer.js";

export default class Moss extends Worker {
	private Scanner: Scanner;
	private Inventory: Inventory;
	private Controls: Controls;
	private RegionAnalyzer: RegionAnalyzer;
	private _Running: boolean = false;
	constructor(Settings: Settings) {
		super(Settings);
		this.Scanner = new Scanner(this.Bot, this.Settings);
		this.Inventory = new Inventory(this.Bot, this.Settings);
		this.Controls = new Controls(this.Bot, this.Settings, this.Inventory);
		this.RegionAnalyzer = new RegionAnalyzer(this.Bot, this.Settings);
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
				if (!this._Running) {
					return this.Lisa();
				}
			}
			return new Promise((resolve) => {
				resolve();
			});
		});
	}

	// Ricerca di regioni con aria sopra e sotto terreno trasformalbile in muschio con aria sopra
	// Stima del centro della regione
	// Va alla regione partendo dall'alto
	// Esegue l'algoritmo di default finche la Regione non supera la densita di muschio minima o il numero massimo di iterazioni
	// Prosegue per ogni regione

	private async Lisa(): Promise<void> {
		try {
			this._Running = true;
			// In the future will be the one the server Sends
			const Location = this.Bot.entity.position.floored();
			const Regions = this.RegionAnalyzer.getRegions(Location);
			for (const Region of Regions) {
				let Iterations = 0;
				let Precedente: Block | undefined = undefined;
				while (
					!this.RegionAnalyzer.enoughtMoss(Location, Region) &&
					Iterations < this.Settings.maxIterationsPerChunk
				) {
					await Utility.Wait(25);
					const Target = this.Scanner.Search(Location, Region);
					if (Target !== undefined) {
						// TODO: Usare equals()
						if (
							Target.position.toString() !== Precedente?.position.toString()
						) {
							await this.Controls.startFly();
							await Utility.Wait(25);
							await this.Pf.goTo(Target.position.offset(0, 1, 0));
						}
						await Utility.Wait(25);
						await this.Controls.stopFly();
						await this.Bonemeal(Target);
					}
					Iterations++;
					Precedente = Target;
				}
			}
		} finally {
			this._Running = false;
		}
	}

	private async Bonemeal(Target: Block): Promise<void> {
		await this.Inventory.smartSelect("bone_meal", this.Settings.craftTimes);
		await this.Bot.lookAt(Target.position);
		await this.Bot.activateBlock(Target);
	}
}
