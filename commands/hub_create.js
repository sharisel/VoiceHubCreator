import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from "discord.js";
import fs from "fs";
import path from"path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const hubDataFile = path.join(__dirname, "../../hub/hubData.json");

export default {
    data: new SlashCommandBuilder()
        .setName("hub_create")
        .setDescription("Creates a Voice Hub that generates temporary voice channels.")
        .addChannelOption(option =>
            option.setName("category")
                .setDescription("The category where the hub will be created.")
                .setRequired(false) // ✅ Admin can choose or leave empty
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {

        // Ensuure user has Admin permissions
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply( {
                content: "⚠️ You don't have the correct permissions to use this command.",
                flags: 1 << 6
            })
        }
        const guild = interaction.guild;
        const categoryChannel = interaction.options.getChannel("category");

        // ✅ Ensure selected channel is a category or null
        if (categoryChannel && categoryChannel.type !== ChannelType.GuildCategory) {
            return interaction.reply({
                content: "⚠️ Please select a valid **Category** channel.",
                flags: 1 << 6
            });
        }

        try {
            // ✅ Create the hub inside the specified category (or without one)
            const hubChannel = await guild.channels.create({
                name: "🔊 Voice Hub",
                type: ChannelType.GuildVoice,
                parent: categoryChannel ? categoryChannel.id : null, // Place in category if provided
                //permission Overwrites needs to have an explicit override, otherwise this needs to stay commented out
                /*
                permissionOverwrites: [
                    {
                        id: guild.roles.everyone.id,
                        allow: ["Connect"], // Users can connect but not speak
                        deny: ["Speak"],
                    }
                ]
                */
            });

            console.log(`✅ Created new Voice Hub: ${hubChannel.name} (ID: ${hubChannel.id})`);

            // ✅ Read existing hubs (if any)
            let hubData = fs.existsSync(hubDataFile)
                ? JSON.parse(fs.readFileSync(hubDataFile, "utf8"))
                : {}; // If file doesn't exist, create an empty object

            // ✅ Ensure hubChannels array exists
            if (!Array.isArray(hubData.hubChannels)) {
                hubData.hubChannels = []; // Initialize array if undefined
            }

            // ✅ Store the **NEW** hub ID in the array
            hubData.hubChannels.push({
                hubChannelId: hubChannel.id,
                category: categoryChannel ? categoryChannel.id : null
            });

            // ✅ Save updated hubs to the file
            fs.writeFileSync(hubDataFile, JSON.stringify(hubData, null, 2));
            console.log(`✅ Hub saved to JSON:`, hubData);

            await interaction.reply({
                content: `✅ **Voice Hub created!**\nChannel: ${hubChannel}\nCategory: ${categoryChannel ? categoryChannel.name : "None"}`,
                flags: 1 << 6
            });

        } catch (error) {
            console.error("❌ Error creating Voice Hub:", error);
            await interaction.reply({
                content: "❌ Failed to create the Voice Hub. Please check bot permissions.",
                flags: 1 << 6
            });
        }
    }
};
