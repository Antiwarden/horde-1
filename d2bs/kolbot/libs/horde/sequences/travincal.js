/**
 * @filename  travincal.js
 * @author    Adpist
 * @desc      Kill concil and complete quest
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 * @todo      check for mf run
 */

function travincal_requirements (mfRun) {
  if (!me.getQuest(15, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("travincal", "Can't be done before duriel");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Stop: still act 2
  }

  if (!mfRun) {
    if (me.getQuest(21, 0) && (me.getQuest(18, 0) || me.getQuest(23, 0))) {
      return Sequencer.skip; // Skip: quest done
    }

    if (Role.teleportingChar && ((!me.getItem(555) || !me.getItem(553) || !me.getItem(554)) && !me.getItem(174))) {
      HordeDebug.logUserError("travincal", "can't complete quest, don't have items");
      return Sequencer.stop; // Stop: can't complete quest, don't have items
    }

  } else {
    if (!(me.getQuest(21, 0) && (me.getQuest(18, 0) || me.getQuest(23, 0)))) {
      return Sequencer.skip; // Skip: quest isn't done
    }
  }

  return Sequencer.ok;
}

function travincal (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Travincal");
  const travincalStartTick = getTickCount();

  // For now we always start near wp when questing for safety reasons.
  // Could be added as an option when sequence parameters are a thing.
  const startNearWp = !mfRun;
  
  Town.repair();

  // backup original config
  const ogFastPick = Config.FastPick;
  const ogUseTelekinesis = Config.UseTelekinesis;
  const ogUseMerc = Config.UseMerc;
  const ogMercWatch = Config.MercWatch;
  const ogHPBuffer = Config.HPBuffer;

  this.buildList = function (checkColl) {
    const monsterList = [];
    const monster = getUnit(1);

    if (monster) {
      do {
        if ([345, 346, 347].indexOf(monster.classid) > -1
          && Attack.checkMonster(monster)
          && (!checkColl || !checkCollision(me, monster, 0x1))
        ) {
          monsterList.push(copyUnit(monster));
        }
      } while (monster.getNext());
    }

    return monsterList;
  };

  Party.wholeTeamInGame();
  Town.goToTown(3);

  if (!mfRun) {
    if (Config.HPBuffer < 8) {
      Config.HPBuffer = 8; // bulk up
    }

    Town.buyPotions(); // force load up on pots
  }

  delay(3000);
  Party.allPlayersInArea(); // get team ready for portal

  if (!mfRun) {
    let cain;
    let tries = 0;

    while (!cain || !cain.openMenu()) { // Try more than once to interact with Deckard Cain.
      Packet.flash(me.gid);

      Town.move(NPC.Cain);
      cain = getUnit(1, NPC.Cain);
      delay(1000);

      tries += 1;

      if (tries >= 3) {
        break;
      }
    }

    me.cancel();

    if (Role.teleportingChar) {
      Config.FastPick = true; // get the good items incase we fail
      Config.UseTelekinesis = true;
    }

    Config.UseMerc = false;
    Config.MercWatch = false;
    Config.TeleStomp = false;
  }

  if (Role.teleportingChar) { // I am the Teleporting Sorc, open a portal to Travincal next to the High Council.
    Pather.teleport = true;

    Pather.useWaypoint(83);
    Precast.doPrecast(true);

    const portalStartX = me.x;
    const portalStartY = me.y;

    if (!mfRun) {
      Party.wholeTeamInGame();
    }

    // Make starting next to council configurable for questing
    if (!startNearWp) {
      Pather.moveTo(portalStartX + 129, portalStartY - 92, 5, false); // (<3 kolton)
    } else {
      Pather.moveTo(portalStartX + 17, portalStartY - 5, 5, false); // just outside wp room
    }

    Role.makeTeamJoinPortal();

  } else { // I am not a Sorc, enter the Sorc's Travincal portal.
    Town.goToTown(3);
    Town.move("portalspot");

    let waitCount = 0;

    while (!Pather.usePortal(83, null)) {
      delay(250);

      if (waitCount % 20 == 0) { // Check for Team Members every 5 seconds.
        Party.wholeTeamInGame();
      }

      waitCount += 1;
    }
  }

  const orgX = me.x;
  const orgY = me.y;

  if (startNearWp) {
    // try to move progressivelly to council
    Party.secureWaitSynchro("trav_start");

    Pather.teleport = false;

    Pather.moveTo(orgX + 12, orgY - 31, 2, false, true); // (<3 kolton)
    Attack.clear(30);

    Pather.moveTo(orgX + 80, orgY - 31, 2, false, true); // (<3 kolton)
    delay(me.ping + 50);

    Pather.moveTo(me.x + rand(-3, 3), me.y + rand(-3, 3)); // Move off of waypoint so others can reach it.
    Party.secureWaitSynchro("trav_lake");

    Attack.clear(30);

    Pather.moveTo(orgX + 80, orgY - 59, 2, false, true); // (<3 kolton)
    delay(me.ping + 50);

    Pather.moveTo(me.x + rand(-3, 3), me.y + rand(-3, 3)); // Move off of waypoint so others can reach it.
    Party.secureWaitSynchro("trav_entrance");

    Attack.clear(30);

    Pather.moveTo(orgX + 80, orgY - 73, 2, false, true); // (<3 kolton)
    delay(me.ping + 50);

    Pather.moveTo(me.x + rand(-3, 3), me.y + rand(-3, 3)); // Move off of waypoint so others can reach it.
    Party.secureWaitSynchro("trav_building");

    Attack.clear(30);

    Pather.moveTo(orgX + 80, orgY - 98, 2, false, true); // (<3 kolton)

    Attack.clear(30);

    Pather.moveTo(orgX + 60, orgY - 98, 2, false, true); // (<3 kolton)

    Attack.clear(30);

  } else { // not walking from wp
    try {
      Pather.moveToExit(100, false, 0);
    } catch (error) {
      print("Error in move clear to start trav battle: " + error);
    }
  }

  Attack.clearList(this.buildList(0)); // Kill the High Council
  Pickit.pickItems();

  if (startNearWp) {
    delay(me.ping + 50);
    Pather.moveTo(orgX + 80, orgY - 73, 2, false, true); // (<3 kolton)
    Pather.moveTo(me.x + rand(-3, 3), me.y + rand(-3, 3)); // Move off so others can reach position.
  }

  if (!mfRun) {
    Party.waitForMembers();

    if (Role.isLeader && !me.getQuest(18, 0)) { // I am the Teleporting Sorc and I have not completed Khalim's Will yet. Will smash the orb while the others keep the area clear.
      if (!me.getItem(174)) {
        print("get flail");
        Quest.getQuestItem(173); // Pick up Khalim's Flail.
      }

      const preArea = me.area;

      if (!me.inTown) {
        Town.goToTown();
      }

      if (!me.getItem(174)) {
        print("make will");
        Quest.cubeFlail(); // Make Khalim's Will if I have the ingredients.
      }

      Town.goToTown();
      Quest.equipQuestItem(174); // This function purposely throws an error if Khalim's Will isn't present or is lost in the process.
      Town.move("portalspot");

      if (!Pather.usePortal(preArea, me.name)) {
        throw new Error("HordeSystem.travincal: Failed to go back from town");
      }

      Config.PacketCasting = 1;

      Party.wholeTeamInGame();
      Party.secureWaitSynchro("before_flail");

      Party.wholeTeamInGame();
      Quest.smashPresetUnit(404);

      Party.wholeTeamInGame();
      Party.secureWaitSynchro("after_flail");

    } else { // I am not the Teleporting Sorc or Khalim's Will has been completed. If it the latter is true the while loop on the next line will be skipped.
      Pather.moveToExit(100, false); // Stairs to Durance of Hate Level 1.
      Party.secureWaitSynchro("before_flail");
      Party.secureWaitSynchro("after_flail");
    }

    const flail = getUnit(4, 546);

    if (flail && Role.isLeader) {
      Quest.getQuestItem(546);
    }
  }

  if (Role.teleportingChar) {
    Pather.teleport = true;
  }

  Role.backToTown();

  if (!mfRun) {
    if (Role.isLeader) {
      Pickit.pickItems();
    }

    Item.autoEquip(); // For Role.teleportingChar to re-equip her weapon.
  }

  // restore config
  Config.FastPick = ogFastPick;
  Config.UseTelekinesis = ogUseTelekinesis;
  Config.UseMerc = ogUseMerc;
  Config.MercWatch = ogMercWatch;
  Config.HPBuffer = ogHPBuffer;

  print("ÿc7Travincal ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - travincalStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
