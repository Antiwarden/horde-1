/**
 * @filename  baal.js
 * @author    Adpist
 * @desc      baalrun
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function baal_requirements (mfRun) {
  if (me.gametype !== 1) {
    HordeDebug.logUserError("baal", "No access to Act 5: Character not in expansion mode");

    return Sequencer.stop;
  }

  if (!me.getQuest(28, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("baal", "No access to Act 5: Haven't completed Act 4 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (mfRun && !me.getQuest(40, 0)) {
    return Sequencer.skip; // Skip: mf run, and quest isn't completed
  }

  if (!mfRun && me.getQuest(40, 0)) {
    return Sequencer.skip; // Skip: quest is done
  }

  return Sequencer.ok;
}

function baal (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Baal");
  const baalStartTick = getTickCount();

  if (Role.teleportingChar && !getWaypoint(38)) {
    Pather.getWP(129, false);
  }

  Party.wholeTeamInGame();
  Town.goToTown(5);

  this.monsterChickenCheck = function () {
    const quitOnDolls = me.diff === 2 && me.playertype;
    const quitOnSouls = me.diff === 2 && me.playerType;

    if (quitOnDolls && getUnit(1, 691)) {
      HordeDebug.logScriptInfo("Baal", "Dolls found, leaving");

      quit();
      return true;
    }

    if (quitOnSouls && getUnit(1, 641)) {
      HordeDebug.logScriptInfo("Baal", "Souls found, leaving");

      quit();
      return true;
    }

    return false;
  };

  this.preattack = function () {
    switch (me.classid) {
    case 1: // Sorceress
      switch (Config.AttackSkill[1]) {
      case 49: // Lightning
      case 53: // Chain Lightning
      case 56: // Meteor
      case 59: // Blizzard
      case 64: // Frozen Orb
        if (me.getState(121)) {
          while (me.getState(121)) {
            delay(100);
          }
        } else {
          return Skill.cast(Config.AttackSkill[1], 0, 15090 + rand(-5, 5), 5026);
        }

        break;
      }

      break;
    case 3: // Paladin
      if (Config.AttackSkill[3] === 112) { // 112 Blessed Hammer
        if (Config.AttackSkill[4] > 0) {
          Skill.setSkill(Config.AttackSkill[4], 0);
        }

        return Skill.cast(Config.AttackSkill[3], 1);
      }

      break;
    case 5: // Druid
      if (Config.AttackSkill[3] === 245) {
        return Skill.cast(Config.AttackSkill[3], 0, 15094 + rand(-1, 1), 5028);
      }

      break;
    case 6: // Assassin
      if (Config.UseTraps) {
        const check = ClassAttack.checkTraps({ x: 15094, y: 5028 });

        if (check) {
          return ClassAttack.placeTraps({ x: 15094, y: 5028 }, 5);
        }
      }

      if (Config.AttackSkill[3] === 256) { // Shock Web
        return Skill.cast(Config.AttackSkill[3], 0, 15094, 5028);
      }

      break;
    }

    return false;
  };

  this.checkThrone = function () {
    const monster = getUnit(1);

    if (monster) {
      do {
        if (Attack.checkMonster(monster) && monster.x >= 15072 && monster.x <= 15118 && monster.y < 5080) {
          switch (monster.classid) {
          case 23:
          case 62:
            return 1;
          case 105:
          case 381:
            return 2;
          case 557:
            return 3;
          case 558:
            return 4;
          case 571:
            return 5;
          default:
            Attack.getIntoPosition(monster, 10, 0x4);
            Attack.clear(15);

            return false;
          }
        }
      } while (monster.getNext());
    }

    return false;
  };

  this.clearThrone = function () {
    const monList = [];
    const pos = [15094, 5022, 15094, 5041, 15094, 5060, 15094, 5041, 15094, 5022];

    // Avoid dolls
    const monster = getUnit(1, 691);

    if (monster) {
      do {
        if (monster.x >= 15072
          && monster.x <= 15118
          && monster.y >= 5002
          && monster.y <= 5079
          && Attack.checkMonster(monster)
          && Attack.skipCheck(monster)
        ) {
          monList.push(copyUnit(monster));
        }
      } while (monster.getNext());
    }

    if (monList.length) {
      Attack.clearList(monList);
    }

    for (let i = 0; i < pos.length; i += 2) {
      Pather.moveTo(pos[i], pos[i + 1]);
      Attack.clear(25);
    }
  };

  this.checkHydra = function () {
    const monster = getUnit(1, "hydra");

    if (monster) {
      do {
        if (monster.mode !== 12 && monster.getStat(172) !== 2) {
          if (me.classid === 1) { // I'm a sorceress, dodge Hydras if
            Pather.moveTo(15072, 5002);
          } else {
            Pather.moveTo(15118, 5002);
          }

          while (monster.mode !== 12) {
            delay(500);

            if (!copyUnit(monster).x) {
              break;
            }
          }

          break;
        }
      } while (monster.getNext());
    }

    return true;
  };

  let quest = false;

  for (let questTry = 0; questTry < 10; questTry += 1) {
    if (me.getQuest(40, 0)) {
      quest = true;

      break;
    }

    delay(100);
  }

  Pather.teleport = true;

  if (Role.teleportingChar) {
    try {
      Pather.useWaypoint(129);
    } catch (e) {
      print(e);

      Town.goToTown();

      for (let baalfail = 0; baalfail < 10; baalfail = +1) {
        if (!Pather.usePortal(131, null)) {
          delay(1000);
        }

        if (!Pather.usePortal(129, null)) {
          delay(1000);
        }

        if (me.area === 131) {
          Pather.moveToExit([130, 129], true, false); // Needs work!
          Waypoint.clickWP();

          break;
        }

        if (me.area === 129) {
          Waypoint.clickWP();

          break;
        }

        delay(10000);

        if (baalfail === 8) {
          HordeDebug.logScriptError("baal", "I'm broken :/");
        }
      }
    }

    if (!Party.hasReachedLevel(28)) {
      Role.makeTeamJoinPortal();
    }

  } else {
    Town.goToTown(5);
    Town.move("portalspot");

    if (Party.hasReachedLevel(28)) {
      while (!Pather.usePortal(131, null)) {
        delay(500);
      }
    } else {
      while (!Pather.usePortal(129, null)) {
        delay(500);
      }
    }
  }

  // Teleporting
  if (Role.teleportingChar && Party.hasReachedLevel(28)) {
    Pather.moveToExit(130, true, false);
    //Pather.moveTo(15121, 5237);

    Pather.moveToExit(131, true, false);
    if (this.monsterChickenCheck()) {
      print("ÿc7Baal ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - baalStartTick) / 1000).toFixed(2) + "s");
      return Sequencer.skip;
    }

    Pather.moveTo(15095, 5029);

    if (this.monsterChickenCheck()) {
      print("ÿc7Baal ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - baalStartTick) / 1000).toFixed(2) + "s");
      return Sequencer.skip;
    }

    Pather.moveTo(15118, 5002);

    if (this.monsterChickenCheck()) {
      print("ÿc7Baal ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - baalStartTick) / 1000).toFixed(2) + "s");
      return Sequencer.skip;
    }

    Pather.makePortal();
  }

  // Walking
  if (!Party.hasReachedLevel(28)) {
    Pather.teleport = false;
    Precast.doPrecast(true);

    try {
      Pather.moveToExit(130, true, Config.ClearType);

      if (me.area !== 130) {
        Pather.teleport = true;
        Pather.moveToExit(130, true);
        Pather.teleport = false;
      }

      Pather.moveToExit(131, true, Config.ClearType);

      if (me.area !== 131) {
        Pather.teleport = true;
        Pather.moveToExit(131, true);
        Pather.teleport = false;
      }

    } catch (e) {
      if (Role.teleportingChar) {
        Pather.teleport = true;

        Town.goToTown();
        Pather.useWaypoint(129);

        Precast.doPrecast(true);
        Travel.moveToExit(130, 131, true, false);

        Pather.teleport = false;
      } else {
        Town.goToTown();
        Town.move("portalspot");

        while (!Pather.usePortal(131, null)) {
          delay(1000);
        }
      }
    }

    Pather.moveTo(15095, 5029, 5, Config.ClearType);
  }

  const ogFindItem = Config.FindItem;

  if (me.classid === 4) {
    Config.FindItem = true;
  }

  Pather.teleport = true;

  Attack.clear(15);
  this.clearThrone();

  let tick = getTickCount();

  if (HordeSystem.team.walkThroneRoomNorm && me.diff === 0) {
    Pather.teleport = false;
  }

  Precast.doPrecast(true);

  BaalLoop:
  while (true) {
    /*
    if (getDistance(me, 15094, me.classid === 3 ? 5029 : 5038) > 3) {
      Pather.moveTo(15094, me.classid === 3 ? 5029 : 5038);
    } */

    if (me.classid === 3 || me.classid === 4) {
      Pather.moveTo(15094, 5029);
      Buff.Bo();
    } else {
      Pather.moveTo(15094, 5038);
    }

    if (!getUnit(1, 543)) {
      break BaalLoop;
    }

    switch (this.checkThrone()) {
    case 1:
      Attack.clear(40);
      tick = getTickCount();
      Precast.doPrecast(true);

      break;
    case 2:
      Attack.clear(40);
      tick = getTickCount();

      break;
    case 3:
      Attack.clear(40);
      this.checkHydra();
      tick = getTickCount();

      break;
    case 4:
      Attack.clear(40);
      tick = getTickCount();

      break;
    case 5:
      Attack.clear(40);

      break BaalLoop;
    default:
      if (getTickCount() - tick < 7e3) {
        if (me.getState(2)) {
          Skill.setSkill(109, 0);
        }

        break;
      }

      if (!this.preattack()) {
        delay(100);
      }

      break;
    }

    delay(10);
  }

  if (me.classid === 1) {
    Pather.teleport = true;
  }

  if (me.classid === 4) {
    Config.FindItem = ogFindItem;
  }

  sendPacket(1, 0x40);
  delay(me.ping * 2 + 250);

  if (!HordeSystem.shouldKillBaal()) {
    print("Don't kill baal");
    print("ÿc7Baal ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - baalStartTick) / 1000).toFixed(2) + "s");
    return Sequencer.done;
  }

  Party.wholeTeamInGame();

  const hasQuestDropProfile = me.diff === 2 && HordeSystem.questDropProfile !== "";

  if (!Role.questDropChar || !hasQuestDropProfile) {
    for (let questTry = 0; questTry < 10; questTry += 1) {
      if (me.getQuest(40, 0)) {
        quest = true;

        break;
      }

      delay(100);
    }

    if (!quest) {
      Config.QuitList = [];
    }

    Pather.moveTo(15090, 5008); //, 5, Config.ClearType);
    delay(5000);

    Precast.doPrecast(true);
    Buff.Bo();

    while (getUnit(1, 543)) {
      delay(500);
    }

    const portal = getUnit(2, 563);

    if (portal) {
      Pather.usePortal(null, null, portal);
    } else {
      throw new Error("Baal: Couldn't find portal.");
    }

    for (let time = 0; time < 200; time += 1) {
      if (time > 30) {
        quit();
      }

      if (Party.allPlayersInArea(me.area, hasQuestDropProfile ? HordeSystem.teamSize - 1 : HordeSystem.teamSize)) {
        break;
      }

      delay(1000);
    }

    Pather.moveTo(15134, 5923);

    let baalded = false;
    const baalloop = getTickCount() + 3 * 6e4;

    while (!baalded && getTickCount() < baalloop) {
      try {
        Attack.kill(544) && (baalded = true);
      } catch (e) {
        delay(1000);
        print(e);
      }
    }

    delay(me.ping * 2);

    Pickit.pickItems();
    delay(200);

    if (!quest) {
      Communication.sendToList(HordeSystem.allTeamProfiles, "avoiding congrats screen");

      delay(20 * me.ping); // Wait 2-4 seconds for others to pause ToolsThread.js before leaving.
      delay(rand(2e3, 1e4));

      D2Bot.restart(); // Avoid congrats screen.
    }

    Pather.teleport = true;

    Role.backToTown();

    if (HordeSystem.questDropProfile !== "") {
      Party.inviteTeammate(HordeSystem.questDropProfile);
      Party.waitSynchro("baal_quest_drop");
    }
    
  } else { // Quest drop char
    Party.leaveParty();
    Town.goToTown();
    Party.waitSynchro("baal_quest_drop");

    for (let i = 0; i < 3; i += 1) {
      if (Party.joinHordeParty()) {
        break;
      }

      if (i === 2) {
        throw new Error("Failed to rejoin party after hellforge");
      }
    }
  }

  print("ÿc7Baal ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - baalStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
