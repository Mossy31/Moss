import minecraftData, { type IndexedData } from "minecraft-data";
import logger from "node-color-log";

export default class Utility {
	static getBlocksIDs(Blocks: string[], Version: string | number) {
		const Data: IndexedData = minecraftData(Version);
		let blocksIDs: Array<number> = [];
		for (const Name of Blocks) {
			blocksIDs.push(Data.blocksByName[Name].id);
		}
		return blocksIDs;
	}

	static logError(Msg: any) {
		logger
			.color("red")
			.bold()
			.log("[Error] " + Msg);
	}

	static logDebug(Msg: any) {
		logger
			.color("yellow")
			.bold()
			.log("[Debug] " + Msg);
	}

	static Wait(Millis: number) {
		return new Promise((Resolve) => {
			setTimeout(Resolve, Millis);
		});
	}
}
