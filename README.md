# VoiceHubCreator
A discord bot that allows you to create unlimited voice hubs!

# How to use

## Setting up the repo 


## Setting up the bot
In the repo, you will find a ```.env``` file. This is where you will include variables used to configure your bot so that it works on your server. You will need to include the following:
- Your bot token
- Your client ID
- Your guild ID

First, you will need to visit https://discord.com/developers/applications to set up your application. Once you have logged in, you will need to **Create an Application**.

<img width="162" height="428" alt="image" src="https://github.com/user-attachments/assets/82f6534a-b271-43ae-a43b-05ef5c9da2cd" />

In **Installation** make sure you have ```application.commands``` entered into **scopes** like in the picture below. 

<img width="989" height="329" alt="image" src="https://github.com/user-attachments/assets/47e95c5d-61cc-45f0-9dd2-bc403992b036" />

### Your bot token
Your bot token can be found in **Bot**. You may need to reset it to view it at first, and you will need to reset it each time you want to view it. **Do not share this token with anyone!**

Copy and paste this bot token into the ```.env``` next to ```TOKEN```.






### Your Client ID
Your Client ID can be found in **OAuth2**. This will never reset and you can view it as many times as needed.

Copy and paste this client ID into the ```.env``` next to ```CLIENT_ID```.

### Your Guild ID
Your Guild ID can be found by right clicking the name of your **server** inside Discord and clicking **Copy Guild ID**.

<img width="140" height="452" alt="image" src="https://github.com/user-attachments/assets/0665d914-f23f-4992-a38f-f53eb879594f" />

Paste this next to ```GUILD_ID``` in your ```.env```.

_____________________________________________________________________________

## Installing the bot and testing

To install the bot onto your server, click on **Installation** and copy the **Install Link** provided by Discord. Paste this into your browser URL. You'll be prompted to log in to Discord and authorize your bot to your server.

<img width="158" height="48" alt="image" src="https://github.com/user-attachments/assets/68d09dea-3bad-4bf1-b8ad-87296f8e4ed8" />

<img width="986" height="152" alt="image" src="https://github.com/user-attachments/assets/88987cdd-c219-41bf-a369-e5100170ddf5" />

When you have added your bot to your server, it's a good idea to test. First, you will need to run the bot in your terminal.

With VSCode open, make sure you are located inside the directory of the bot. First run ```node deploy-commands.js```. This will deploy all the commands and let you know if there are any errors with your command codes. Then, you can run ```node index.js```. If everything has been done correctly, your bot should now be online!

Next, you will want to check to see if your bot commands have been registered correctly. Go to your **Server Settings** --> **Integrations**. You should see your new bot in the list below, along with a list of commands. *If you see them in the list, but they are not populating in the slash-command drop down menu, you may want to adjust the permissions of your bot commands inside the **Integrations** menu. Discord usually takes up to an hour to register commands to a server, but I find that updating the permissions usually speeds up this process.

### Using the commands
Once your bot has been added to your server, you can then test out the commands!

First, type in ```/hub_create``` and hit enter. You will be prompted to enter a **Discord Category** for where you want to create the hub. Once this has been done, you can then change the name of your voice hub by right clicking on the channel and clicking **Edit Channel**.

### Adjusting Voice Channel Scheduled Deletion
The default timer is set to **3 minutes**, but you can set this to longer or shorter intervals if you want voice channels to stay active for longer, or if you want them to delete immediately. This repo also includes a utility function that converts days, hours, minutes, seconds into milliseconds. Inside ```VoiceStateUpdate```, you will find this function being called to create a variable for setting the VC deletion delay. You can change the values of days, hours, minutes, and seconds to adjust how long you want a voice channel to delete itself after inactivity. My recommendation is that you at least delay it by 1 second.

___________________________________________________________________
# Other features of the bot
This bot also includes a file for you to include custom statuses for your bot. You can find them inside the ```statuses.js``` inside the ```config``` directory. You can also adjust the frequency of which these change by adjusting the ```setInterval``` value inside ```index.js```, which also uses the ```timeToMs``` utility function. You can add as many statuses as you want to the config file!

# Deploying the Bot


