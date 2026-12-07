function Synch2 () {
  let synched2 = false;

  const uRdyMsg2 = "Yo, I'm rdy, u?";
  const rdyMsg2 = "Let's go";
  
  const messageHandler2 = function (nick, msg) {
    if (nick !== me.name) {
      if (msg === uRdyMsg2) {
        say(rdyMsg2);
        synched2 = true;
      } else if (msg === rdyMsg2) {
        synched2 = true;
      } else if (msg === "I'm rdy, u?") {
        say("No");
        quit();
      }
    }
  };

  addEventListener("chatmsg", messageHandler2);

  delay(1000);
  say(uRdyMsg2);

  delay(1000);

  for (let i = 0; i < 720 && !synched2; i += 1) {
    for (let j = 0; j < Config.Synch.WaitFor.length; j += 1) {
      const party = getParty(Config.Synch.WaitFor[j]);

      if (!party) {
        D2Bot.printToConsole("WaitFor not in game: " + Config.Synch.WaitFor[j] + " so quitting.");
        removeEventListener("chatmsg", messageHandler2);
        quit();

        return false;
      }
    }

    delay(1000);
  }

  if (!synched2) {
    D2Bot.printToConsole("Failed to sync.");
    quit();
  }

  delay(1000);

  removeEventListener("chatmsg", messageHandler2);

  return true;
}
