import type { Bot } from "mineflayer";
import { Vec3 } from "vec3";
import Utility from "./Utility.ts";
import type { Settings } from "./Types.ts";

export class Pathfinder {
	private airBlocksIDs: number[];
	private Settings: Settings;
	private Bot: Bot;
	constructor(Bot: Bot, Settings: Settings) {
		this.Settings = Settings;
		this.Bot = Bot;
		this.airBlocksIDs = Utility.getBlocksIDs(
			Settings.airBlocksNames,
			Bot.version,
		);
	}

	private isValidPos(Point: Vec3) {
		const Block = this.Bot.blockAt(Point);
		if (Block != null) {
			return this.airBlocksIDs.includes(Block.type);
		}
		return false;
	}

	private isInRange(Point: Vec3) {
		const Position = this.Bot.entity.position.floored();
		const R = this.Settings.Range
		const plusPos = Position.offset(R, R, R);
		const minusPos = Position.offset(-R, -R, -R);
		return (
			Point.x <= plusPos.x &&
			Point.y <= plusPos.y &&
			Point.z <= plusPos.z &&
			Point.x >= minusPos.x &&
			Point.y >= minusPos.y &&
			Point.z >= minusPos.z
		);
	}

	private getPath(Point: Vec3) {
		const Positions = [
			new Vec3(1, 0, 0),
			new Vec3(-1, 0, 0),
			new Vec3(0, 1, 0),
			new Vec3(0, -1, 0),
			new Vec3(0, 0, 1),
			new Vec3(0, 0, -1),
		];

		// Floored and not clone() + round() perche round lo fa per eccesso e floored() restituisce subito un'istanza
		let botPosition = this.Bot.entity.position.floored();

		let Queue: Array<queueItem> = [];
		let Explored = new Set();
		Queue.push(new queueItem(botPosition, undefined));
		Explored.add(botPosition.toString());

		for (let Item of Queue) {
			if (Item.Position.equals(Point)) {
				const Coords = [];
				let Current = Item;
				while (Current.Parent != undefined) {
					Coords.push(Current.Position);
					Current = Current.Parent;
				}
				return Coords.reverse();
			}

			for (const Position of Positions) {
				let nearBlockPos = Item.Position.plus(Position);
				if (
					!Explored.has(nearBlockPos.toString()) &&
					this.isValidPos(nearBlockPos) &&
					this.isInRange(nearBlockPos)
				) {
					Explored.add(nearBlockPos.toString());
					Queue.push(new queueItem(nearBlockPos, Item));
				}
			}
		}
		return undefined;
	}

	async goTo(Point: Vec3) {
		let Path = this.getPath(Point);
		if (Path === undefined) {
			Utility.logError("There is no Path");
			return;
		}
		this.Bot.physicsEnabled = false;
		for (let Position of Path) {
			this.Bot.entity.position = Position.plus(new Vec3(0.5, 0.25, 0.5));
			await Utility.Wait(this.Settings.flyDelay);
		}
	}
}

class queueItem {
	Position;
	Parent;
	constructor(Position: Vec3, Parent: queueItem | undefined) {
		this.Position = Position;
		this.Parent = Parent;
	}
}

// Mi annoio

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
