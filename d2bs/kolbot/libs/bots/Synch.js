function Synch () {
  let synched = false;

  const uRdyMsg = "I'm rdy, u?";
  const rdyMsg = "rdy";
  
  const messageHandler = function (nick, msg) {
    if (nick !== me.name) {
      if (msg === uRdyMsg) {
        say(rdyMsg);
        synched = true;
      } else if (msg === rdyMsg) {
        synched = true;
      } else if (msg === "Yo, I'm rdy, u?") {
        say("No");
        quit();
      }
    }
  };

  addEventListener("chatmsg", messageHandler);
  delay(1000);

  say(uRdyMsg);

  for (let i = 0; i < 720 && !synched; i += 1) {
    delay(1000);

    for (let j = 0; j < Config.Synch.WaitFor.length; j += 1) {
      const party = getParty(Config.Synch.WaitFor[j]);

      if (!party) {
        D2Bot.printToConsole("WaitFor not in game: " + Config.Synch.WaitFor[j] + " so quitting.");
        removeEventListener("chatmsg", messageHandler);
        quit();

        return false;
      }
    }
  }

  if (!synched) {
    D2Bot.printToConsole("Failed to sync.");
    quit();
  }

  removeEventListener("chatmsg", messageHandler);

  return true;
}
