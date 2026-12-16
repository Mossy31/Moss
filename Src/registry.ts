import minecraftData, { type IndexedData } from "minecraft-data";

export function getBlockIds(
	blocks: string[],
	version: string | number,
): number[] {
	const data: IndexedData = minecraftData(version);
	const blockIds: Array<number> = [];
	for (const name of blocks) {
		const block = data.blocksByName[name];
		if (block != undefined) blockIds.push(block.id);
	}
	return blockIds;
}

export function getBlockId(
	name: string,
	version: string | number,
): number | undefined {
	const data: IndexedData = minecraftData(version);
	const block = data.blocksByName[name];
	return block?.id;
}

export function getItemId(
	name: string,
	version: string | number,
): number | undefined {
	const data: IndexedData = minecraftData(version);
	const item = data.itemsByName[name];
	return item?.id;
}

export function getEnchantId(
	name: string,
	version: string | number,
): number | undefined {
	const data: IndexedData = minecraftData(version);
	const enchant = data.enchantmentsByName[name];
	return enchant?.id;
}
