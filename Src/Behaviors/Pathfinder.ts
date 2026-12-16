import { getBlockIds } from "../registry.js";
import type { Settings } from "../Types.js";
import type { Bot } from "mineflayer";
import Behavior from "./Behavior.js";
import { logError } from "../log.js";
import { wait } from "../time.js";
import { Vec3 } from "vec3";

export class Pathfinder extends Behavior {
	private airBlockIds: number[];
	constructor(bot: Bot, settings: Settings) {
		super(bot, settings);
		this.airBlockIds = getBlockIds(
			settings.airBlocksNames,
			settings.botVersion,
		);
	}

	private isValidPos(point: Vec3) {
		const block = this.bot.blockAt(point);
		if (block != null) {
			return this.airBlockIds.includes(block.type);
		}
		return false;
	}

	private isInRange(point: Vec3) {
		const position = this.bot.entity.position.floored();
		const r = this.settings.pathfindingRange;
		const plusPos = position.offset(r, r, r);
		const minusPos = position.offset(-r, -r, -r);
		return (
			point.x <= plusPos.x &&
			point.y <= plusPos.y &&
			point.z <= plusPos.z &&
			point.x >= minusPos.x &&
			point.y >= minusPos.y &&
			point.z >= minusPos.z
		);
	}

	private getPath(point: Vec3) {
		const positions = [
			new Vec3(1, 0, 0),
			new Vec3(-1, 0, 0),
			new Vec3(0, 1, 0),
			new Vec3(0, -1, 0),
			new Vec3(0, 0, 1),
			new Vec3(0, 0, -1),
		];

		// floored() e non clone() + round(), perché round() può arrotondare per eccesso e floored() restituisce subito una nuova istanza
		const botPosition = this.bot.entity.position.floored();

		const queue: Array<QueueItem> = [];
		const explored = new Set();
		queue.push(new QueueItem(botPosition, undefined));
		explored.add(botPosition.toString());

		for (const item of queue) {
			if (item.position.equals(point)) {
				const coords = [];
				let current = item;
				while (current.parent != undefined) {
					coords.push(current.position);
					current = current.parent;
				}
				return coords.reverse();
			}

			for (const position of positions) {
				const nearBlockPos = item.position.plus(position);
				if (
					!explored.has(nearBlockPos.toString()) &&
					this.isValidPos(nearBlockPos) &&
					this.isInRange(nearBlockPos)
				) {
					explored.add(nearBlockPos.toString());
					queue.push(new QueueItem(nearBlockPos, item));
				}
			}
		}
		return undefined;
	}

	async goTo(point: Vec3) {
		const path = this.getPath(point);
		if (path === undefined) {
			logError("There is no Path");
			return;
		}
		for (const position of path) {
			this.bot.entity.position = position.plus(new Vec3(0.5, 0.25, 0.5));
			await wait(this.settings.flyDelay);
		}
	}
}

class QueueItem {
	position;
	parent;
	constructor(position: Vec3, parent: QueueItem | undefined) {
		this.position = position;
		this.parent = parent;
	}
}

/*
                \||/
                |  @___oo
      /\  /\   / (__,,,,|
     ) /^\) ^\/ _)
     )   /^\/   _)
     )   _ /  / _)
 /\  )/\/ ||  | )_)
<  >      |(,,) )__)
 ||      /    \)___)\
 | \____(      )___) )___
  \______(_______;;; __;;;

*/
