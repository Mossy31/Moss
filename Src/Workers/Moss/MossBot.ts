import { BonemealTargetScanner } from "../../Behaviors/BonemealTargetScanner.js";
import FlightControls from "../../Behaviors/FlightControls.js";
import RegionAnalyzer from "../../Behaviors/RegionAnalyzer.js";
import { Inventory } from "../../Behaviors/Inventory.js";
import { mineflayer as viewer } from "prismarine-viewer";
import type { Settings } from "../../Types.js";
import type { Block } from "prismarine-block";
import EventEmitter, { once } from "events";
import { BaseBot } from "../../BaseBot.js";
import { wait } from "../../time.js";
import { logDebug } from "../../log.js";

export default class MossBot extends BaseBot {
	private scanner: BonemealTargetScanner;
	private inventory: Inventory;
	private flightControls: FlightControls;
	private regionAnalyzer: RegionAnalyzer;
	private isRunning: boolean = false;
	constructor(settings: Settings) {
		super(settings);
		this.scanner = new BonemealTargetScanner(this.bot, this.settings);
		this.inventory = new Inventory(this.bot, this.settings);
		this.flightControls = new FlightControls(
			this.bot,
			this.settings,
			this.inventory,
		);
		this.regionAnalyzer = new RegionAnalyzer(this.bot, this.settings);
	}

	async setup(): Promise<void> {
		// TODO: In the future I'm gonna make an index.d.ts for other shit in the project folder
		// "as unknown as EventEmitter" è brutto da vedere
		await once(this.bot as unknown as EventEmitter, "spawn");
		viewer(this.bot, { port: this.settings.viewerPort, firstPerson: true });
	}

	async start(): Promise<void> {
		this.bot.on("chat", (username: string, msg: string) => {
			if (username === "elonMuschio" && (msg === "Test" || msg === "T")) {
				if (!this.isRunning) {
					return this.fillRegionsWithMoss();
				}
			}
			return new Promise((resolve) => {
				resolve();
			});
		});
	}

	// Cerca le regioni con aria sopra e, sotto, terreno trasformabile in muschio
	// Stima il centro della regione
	// Raggiunge la regione partendo dall'alto
	// Esegue l'algoritmo di default finché la regione non supera la densità minima di muschio o il numero massimo di iterazioni
	// Ripete per ogni regione

	private async fillRegionsWithMoss(): Promise<void> {
		try {
			this.isRunning = true;
			// In the future it will be the one the server sends
			const location = this.bot.entity.position.floored();
			const regions = this.regionAnalyzer.findMossRegions(location);
			console.dir(regions)
			for (const region of regions) {
				let iterations = 0;
				let precedente: Block | undefined;
				while (iterations < this.settings.maxIterationsPerChunk) {
					await wait(25);
					const target = this.scanner.findBestTarget(location, region);
					if (target !== undefined) {
						if (
							precedente === undefined ||
							!target.position.equals(precedente.position)
						) {
							await this.flightControls.startFly();
							await wait(250);
							await this.pathfinder.goTo(target.position.offset(0, 1, 0));
						}
						await wait(250);
						await this.flightControls.stopFly();
						await this.bonemeal(target);
					} else {
						logDebug("No moss Found")
					}
					iterations++;
					precedente = target;
				}
			}
		} finally {
			this.isRunning = false;
		}
	}

	private async bonemeal(target: Block): Promise<void> {
		await this.inventory.equipOrCraft("bone_meal", this.settings.craftTimes);
		await this.bot.lookAt(target.position);
		await this.bot.activateBlock(target);
	}
}
