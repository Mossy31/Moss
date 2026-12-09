import minecraftData, { type IndexedData } from "minecraft-data";
import logger from "node-color-log";

export default class Utility {
	static getBlocksIDs(Blocks: string[], Version: string | number): number[] {
		const Data: IndexedData = minecraftData(Version);
		const blocksIDs: Array<number> = [];
		for (const Name of Blocks) {
			const Block = Data.blocksByName[Name];
			if (Block != undefined) blocksIDs.push(Block.id);
		}
		return blocksIDs;
	}

	static getBlockID(
		Name: string,
		Version: string | number,
	): number | undefined {
		const Data: IndexedData = minecraftData(Version);
		const Block = Data.blocksByName[Name];
		return Block?.id;
	}

	static getItemID(Name: string, Version: string | number): number | undefined {
		const Data: IndexedData = minecraftData(Version);
		const Item = Data.itemsByName[Name];
		return Item?.id;
	}

	static getEnchantID(
		Name: string,
		Version: string | number,
	): number | undefined {
		const Data: IndexedData = minecraftData(Version);
		const Enchant = Data.enchantmentsByName[Name];
		return Enchant?.id;
	}

	static Log(
		Msg: any,
		Color:
			| "black"
			| "red"
			| "green"
			| "yellow"
			| "blue"
			| "magenta"
			| "cyan"
			| "white",
	) {
		logger.color(Color).log(Msg);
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
