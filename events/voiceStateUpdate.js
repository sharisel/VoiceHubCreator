import { Events, ChannelType } from "discord.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const hubDataFile = path.join(__dirname, "../hub/hubData.json"); // ✅ List of hubs
const tempChannelsFile = path.join(__dirname, "../hub/tempChannels.json");  // ✅ List of active temp channels

const deletionTimers = {}; // ✅ Store active deletion timers

export default {
    name: Events.VoiceStateUpdate,
    once: false,
    async execute(oldState, newState) {
        const guild = newState.guild;

        if (!fs.existsSync(hubDataFile)) {
            console.warn("⚠️ No hubData.json found. Skipping voice check.");
            return;
        }

        // ✅ Load all hub channels
        const hubData = JSON.parse(fs.readFileSync(hubDataFile, "utf8"));
        const hubChannels = Array.isArray(hubData.hubChannels) ? hubData.hubChannels : [];

        // ✅ Find the hub the user joined
        const joinedHub = hubChannels.find(hub => newState.channelId === hub.hubChannelId);
        
        
        if (joinedHub) {
            console.log(`🔹 User ${newState.member.user.tag} joined a Voice Hub!`);
            
            //The following makes it a REQUIREMENT to put a hub inside a category
            const categoryChannel = await guild.channels.cache.get(joinedHub.category);
            const newPermissions = await categoryChannel.permissionOverwrites.cache.map(overwrite => ({
                id: overwrite.id,
                allow: overwrite.allow,
                deny: overwrite.deny
            }));
            newPermissions.push({
                id: newState.member.id,
                allow: ["ManageChannels", "CreateInstantInvite", "ManageEvents", "CreateEvents"],
                deny:["KickMembers", "BanMembers", "ManageGuild",
                      "ManageMessages", "MentionEveryone", "ViewGuildInsights", 
                      "MoveMembers", "ManageNicknames",
                      "ManageWebhooks", "ManageGuildExpressions",
                      "ManageThreads", "CreatePrivateThreads", "DeafenMembers",
                      "ModerateMembers", "ViewCreatorMonetizationAnalytics", "CreateGuildExpressions",
                      "UseExternalApps", "Administrator"]
            });

            const tempChannel = await guild.channels.create({
                name: `🔊 ${newState.member.user.username}'s Channel`,
                type: ChannelType.GuildVoice,
                parent: joinedHub.category || null, // ✅ Ensure category is assigned properly
                permissionOverwrites: newPermissions
            });
            //await tempChannel.permissionOverwrites.set(newPermissions);

            console.log(`✅ Temporary Channel Created: ${tempChannel.name}`);

            //await newState.setChannel(tempChannel).catch(console.error);
            // ✅ Add a small delay (500ms) before moving the user
            setTimeout(async () => {
                await newState.setChannel(tempChannel).catch(console.error);
                console.log(`✅ Moved ${newState.member.user.tag} to their temp channel.`);
            }, 250);

            // ✅ Load temp channels JSON properly
            let tempChannels = {};
            if (fs.existsSync(tempChannelsFile)) {
                try {
                    tempChannels = JSON.parse(fs.readFileSync(tempChannelsFile, "utf8"));
                } catch (error) {
                    console.error("❌ Error reading tempChannels.json. Resetting...", error);
                    tempChannels = {};
                }
            }

            // ✅ Track new temp channel
            tempChannels[tempChannel.id] = { ownerId: newState.member.id };
            fs.writeFileSync(tempChannelsFile, JSON.stringify(tempChannels, null, 2));
            console.log(`✅ Stored temp channel in JSON: ${tempChannel.id}`);
        }

        // ✅ If a user leaves a temp channel, schedule its deletion
        if (oldState.channelId) {
            let tempChannels = {};
            if (fs.existsSync(tempChannelsFile)) {
                try {
                    tempChannels = JSON.parse(fs.readFileSync(tempChannelsFile, "utf8"));
                } catch (error) {
                    console.error("❌ Error reading tempChannels.json. Resetting...", error);
                    tempChannels = {};
                }
            }

            if (tempChannels[oldState.channelId]) {
                console.log(`🔹 User left temp channel: ${oldState.channelId}`);
                scheduleDeletion(oldState.channelId, guild);
            }
        }
    }
};

/**
 * 🕒 Schedules a deletion timer **ONLY IF** one isn't already running.
 */
async function scheduleDeletion(channelId, guild) {
    // ✅ If there's already a deletion timer, cancel it when someone re-joins
    if (deletionTimers[channelId]) {
        console.log(`❌ [DEBUG] Canceling previous deletion timer for: ${channelId} (User rejoined)`);
        clearTimeout(deletionTimers[channelId]); // ✅ Cancel the existing timer
        delete deletionTimers[channelId]; // ✅ Remove from tracking
    }

    const fetchedChannel = await guild.channels.fetch(channelId).catch(() => null);

    if (!fetchedChannel) {
        console.warn(`⚠️ Could not fetch channel: ${channelId}`);
        return;
    }

    // ✅ If the channel still has members, don't delete & return
    if (fetchedChannel.members.size > 0) {
        console.log(`✅ Channel ${fetchedChannel.name} still has members. No deletion scheduled.`);
        return;
    }

    console.log(`🕒 [DEBUG] Timer started. Waiting 3 minutes before deleting: ${fetchedChannel.name} (ID: ${channelId})`);

    // ✅ Store the new deletion timer
    deletionTimers[channelId] = setTimeout(async () => {
        const reFetchedChannel = await guild.channels.fetch(channelId).catch(() => null);

        if (reFetchedChannel && reFetchedChannel.members.size === 0) {
            await reFetchedChannel.delete().catch(console.error);
            console.log(`🗑️ Deleted empty temporary channel: ${reFetchedChannel.name}`);

            let tempChannels = JSON.parse(fs.readFileSync(tempChannelsFile, "utf8"));
            delete tempChannels[channelId];
            fs.writeFileSync(tempChannelsFile, JSON.stringify(tempChannels, null, 2));
            console.log(`✅ [DEBUG] Updated tempChannels.json after deletion.`);
        } else if (reFetchedChannel) {
            console.log(`✅ Channel ${reFetchedChannel.name} still has members, not deleting.`);
        } else {
            console.log(`⚠️ [DEBUG] Channel already deleted before timer expired.`);
        }

        delete deletionTimers[channelId];

    }, 180000); // 3 minutes
}
