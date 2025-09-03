
// ✅ Import required modules
import { Client, GatewayIntentBits, Collection } from "discord.js";
import { loadCommands, loadButtons, loadEvents } from "./botManager.js";
import { startScheduler } from "./automations/playtestScheduler.js";
import statuses from "./config/statuses.js";
import { timeToMilliseconds } from './events/helpers/timeToMs.js';
import dotenv from 'dotenv';


// Set status interval using helper function. Input: { days: 0, hours: 0, minutes: 0, seconds: 0 }
const intervalMs = timeToMilliseconds({ days: 2 });


dotenv.config();

// ✅ Create a new bot instance
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers, // Required to fetch members
        GatewayIntentBits.GuildVoiceStates 
    ],
});

loadCommands(client);
loadEvents(client);


// ✅ Bot Ready Event

client.once("ready", () => {
    console.log(`✅ Logged in as ${client.user.tag}!`);

    //startScheduler(client);   // uncomment this line of code to initialize playtest announcement automation!
    
    function setRandomStatus() {
        // Pick a random status message from statuses.js
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)].name;

        // Set a custom status
        client.user.setPresence({
            activities: [{ name: randomStatus, type: 4 }],
            status: 'online' // Always online
        });

        console.log(`✅ Custom status updated: "${randomStatus}"`);
    }

    // Set an initial random status
    setRandomStatus();

    // Update status randomly using the variable created at the top
    setInterval(setRandomStatus, intervalMs);
    console.log(`Interval for random statuses set to, "${intervalMs}"`)
});


// ✅ Log in the bot using the token from the .env file
client.login(process.env.TOKEN);
console.log(client.commands.keys());

