import Moss from "./Workers/Moss/Moss.js";
import Settings from "./Settings/Settings.json" with {type: 'json'};

const Mario = new Moss(Settings)

await Mario.Setup()
await Mario.Core()
