import Moss from "./Workers/Moss/Moss.ts";
import Settings from "./Settings/Settings.json" with {type: 'json'};
import Utility from "./Utility.ts";

const Mario = new Moss("Mario", Settings)

const Test = await Mario.Setup()
if(Test === 200) {
    await Mario.Core()
}