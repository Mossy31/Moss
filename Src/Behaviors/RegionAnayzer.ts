import { Vec3 } from "vec3";
import Behavior from "./Behavior.js";
import type Section from "prismarine-chunk/types/section.d.ts";
import type { SubChunk } from "prismarine-chunk";

export default class RegionAnalyzer extends Behavior {
	public getRegions(Location: Vec3): number[][] {
		return [[0, 0]];
	}

	public enoughtMoss(Location: Vec3, Region: number[]): boolean | undefined {
		if (Region[0] === undefined || Region[1] == undefined) return;
		const Section1 = this.Bot.world
			.getColumnAt(Location)
			.getSection(new Vec3(Location.x, Region[0], Location.z)) as SubChunk;
		const Section2 = this.Bot.world
			.getColumnAt(Location)
			.getSection(new Vec3(Location.x, Region[1], Location.z)) as SubChunk;
		console.dir(Section1.getPalette())
		return false
	}
}
