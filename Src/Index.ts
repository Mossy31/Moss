import settings from "./Settings/Settings.json" with { type: "json" };
import MossBot from "./Workers/Moss/MossBot.js";

const mario = new MossBot(settings);

await mario.setup();
await mario.start();
