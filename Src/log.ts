import logger from "node-color-log";

export function log(
	msg: any,
	color:
		| "black"
		| "red"
		| "green"
		| "yellow"
		| "blue"
		| "magenta"
		| "cyan"
		| "white",
) {
	logger.color(color).log(msg);
}

export function logError(msg: any) {
	logger
		.color("red")
		.bold()
		.log("[Error] " + msg);
}

export function logDebug(msg: any) {
	logger
		.color("yellow")
		.bold()
		.log("[Debug] " + msg);
}
