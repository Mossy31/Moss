export type Settings = typeof import("./Settings/Settings.json");

declare module "mineflayer" {
	interface GameState {
		minY: number;
		height: number;
	}
}
