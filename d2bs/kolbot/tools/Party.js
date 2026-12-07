/**
 * @filename  Party.js
 * @author    kolton
 * @desc      handle party procedure ingame
 */

function main () {
  include("OOG.js");
  include("json2.js");
  include("common/Config.js");
  include("common/Cubing.js");
  include("common/Runewords.js");
  include("common/Misc.js");
  include("common/Prototypes.js");
  include("common/Town.js");

  Config.init();

  const classes = ["Amazon", "Sorceress", "Necromancer", "Paladin", "Barbarian", "Druid", "Assassin"];
  const playerLevels = {};
  
  const partyTick = getTickCount();

  const scriptList = Config.PartyAfterScript ? [] : null;
  const shitList = Config.ShitList || Config.UnpartyShitlisted ? ShitList.read() : null;

  let currScript;
  let otherParty;

  addEventListener("gameevent", function (mode, param1, param2, name1, name2) {
    switch (mode) {
    case 0x02: // "%Name1(%Name2) joined our world. Diablo's minions grow stronger."
      if (Config.Greetings.length > 0) {
        let joiningPlayer;
        
        try {
          joiningPlayer = getParty(name1);
        } catch (joinEventError) {
          //
        }
        
        if (joiningPlayer && joiningPlayer.name !== me.name) {
          say(Config.Greetings[rand(0, Config.Greetings.length - 1)]
            .replace("$name", joiningPlayer.name)
            .replace("$level", joiningPlayer.level)
            .replace("$class", classes[joiningPlayer.classid])
          );
        }
      }
      
      break;
    case 0x06: // "%Name1 was Slain by %Name2"
      if (Config.DeathMessages.length > 0) {
        let deadPlayer;
        
        try {
          deadPlayer = getParty(name1);
        } catch (deathEventError) {
          //
        }
        
        if (deadPlayer && deadPlayer.name !== me.name) {
          say(Config.DeathMessages[rand(0, Config.DeathMessages.length - 1)]
            .replace("$name", deadPlayer.name)
            .replace("$level", deadPlayer.level)
            .replace("$class", classes[deadPlayer.classid])
            .replace("$killer", name2)
          );
        }
      }
      
      break;
    }
  });

  addEventListener("scriptmsg", function (msg) {
    try {
      const scriptMessage = JSON.parse(msg);

      if (scriptMessage && scriptMessage.hasOwnProperty("currScript")) {
        currScript = scriptMessage.currScript;
      }

    } catch (scriptMessageError) {
      //
    }
  });

  print("ÿc2Party thread loaded. Mode: " + (Config.PublicMode === 2 ? "Accept" : "Invite"));

  if (Config.ShitList || Config.UnpartyShitlisted) {
    print(shitList.length + " entries in shit list.");
  }

  if (Config.PartyAfterScript) {
    // eslint-disable-next-line prefer-const
    for (let scriptName in Scripts) {
      if (Scripts.hasOwnProperty(scriptName) && !!Scripts[scriptName]) {
        scriptList.push(scriptName);
      }
    }
  }

  // Main loop
  while (true) {
    if (me.gameReady && (
      !Config.PartyAfterScript || scriptList.indexOf(currScript) > scriptList.indexOf(Config.PartyAfterScript)
    )) {
      const partyPlayer = getParty();

      if (partyPlayer) {
        const myPartyId = partyPlayer.partyid;

        while (partyPlayer.getNext()) {
          switch (Config.PublicMode) {
          case 1: // Invite others
          case 3: // Invite others but never accept
            if (getPlayerFlag(me.gid, partyPlayer.gid, 8)) {
              if (Config.ShitList && shitList.indexOf(partyPlayer.name) === -1) {
                say(partyPlayer.name + " has been shitlisted.");
                shitList.push(partyPlayer.name);
                ShitList.add(partyPlayer.name);
              }

              if (partyPlayer.partyflag === 4) {
                clickParty(partyPlayer, 2); // cancel invitation
                delay(100);
              }

              break;
            }

            if (Config.ShitList && shitList.indexOf(partyPlayer.name) > -1) {
              break;
            }

            if (partyPlayer.partyflag !== 4
              && (Config.PublicMode === 1 || partyPlayer.partyflag !== 2)
              && partyPlayer.partyid === 65535
            ) {
              clickParty(partyPlayer, 2);
              delay(100);
            }

            break;
          case 2: // Accept invites
            if (Config.Leader && partyPlayer.name !== Config.Leader) {
              break;
            }

            if (partyPlayer.partyid !== 65535 && partyPlayer.partyid !== myPartyId) {
              otherParty = partyPlayer.partyid;
            }

            if (partyPlayer.partyflag === 2
              && (!otherParty || partyPlayer.partyid === otherParty)
              && (getTickCount() - partyTick >= 2000 || Config.FastParty)
            ) {
              clickParty(partyPlayer, 2);
              delay(100);
            }

            break;
          }

          if (Config.UnpartyShitlisted) {
            // Add new hostile players to temp shitlist,
            // leader should have Config.ShitList set to true to update the permanent list.
            if (getPlayerFlag(me.gid, partyPlayer.gid, 8) && shitList.indexOf(partyPlayer.name) === -1) {
              shitList.push(partyPlayer.name);
            }

            if (shitList.indexOf(partyPlayer.name) > -1
              && myPartyId !== 65535
              && partyPlayer.partyid === myPartyId
            ) {
              // Only the one sending invites should say this.
              if ([1, 3].indexOf(Config.PublicMode) > -1) {
                say(partyPlayer.name + " is shitlisted. Do not invite them.");
              }

              clickParty(partyPlayer, 3);
              delay(100);
            }
          }
        }
      }

      if (Config.Congratulations.length > 0) {
        const honoree = getParty();

        if (honoree) {
          do {
            if (honoree.name !== me.name) {
              if (!playerLevels[honoree.name]) {
                playerLevels[honoree.name] = honoree.level;
              }

              if (honoree.level > playerLevels[honoree.name]) {
                say(Config.Congratulations[rand(0, Config.Congratulations.length - 1)]
                  .replace("$name", honoree.name)
                  .replace("$level", honoree.level)
                  .replace("$class", classes[honoree.classid])
                );

                playerLevels[honoree.name] = honoree.level;
              }
            }
          } while (honoree.getNext());
        }
      }
    }

    delay(500);
  }
}
