
import { REST, Routes } from "discord.js";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CommandDirectories = [
    'commands'
]

const PrepareCommands = (directories) => {
  const baseCommandPaths = path.join(__dirname, "commands");
  const allFiles = [];

    directories.forEach((dirName) => {
    const dirPath = path.join(baseCommandPaths, dirName);
    const commandFiles = fs.readdirSync(dirPath).map((file) => path.join(dirPath, file));
    allFiles.push(...commandFiles);
  });
    
 return allFiles;
};

const commandFiles = PrepareCommands(CommandDirectories);
const commands = [];
for (const file of commandFiles) {
  console.log(`📂 Loading: ${file}`);

  const module = await import(pathToFileURL(file).href);
  const command = module.default;

  if (!command?.data) {
    console.error(`❌ Error: Command "${file}" is missing 'data'`);
    throw new Error("Command data not found.");
  }
 console.log(`✅ Loaded command: ${command.data.name}`);
  commands.push(command.data.toJSON());
}
const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);
try {
  console.log("🔄 Deploying commands...");

  await rest.put(
    Routes.applicationCommands(process.env.CLIENT_ID),
    { body: commands }
  );

  console.log("✅ Successfully registered commands!");
} catch (error) {
  console.error("❌ Error deploying commands:", error);
}