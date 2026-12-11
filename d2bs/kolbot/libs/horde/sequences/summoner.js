/**
 * @filename  summoner.js
 * @author    Adpist
 * @desc      Move to & Kill summoner
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 * @todo      Followers syncro
 */

function summoner_requirements (mfRun) {
  if (!me.getQuest(7, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("summoner.js", "No access to Act 2: Haven't completed Act 1 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (mfRun && !me.getQuest(13, 0)) {
    return Sequencer.skip; // Skip: mf run and Summoner is not done
  }

  if (!mfRun && me.getQuest(13, 0) && getWaypoint(Pather.wpAreas.indexOf(46))) {
    return Sequencer.skip; // Skip: questing run and Summoner is done
  }

  return Sequencer.ok;
}

// Teleporting Sorc will be at least level 18 as required by MAIN to reach this stage.
// TODO : no guarantee anymore
function summoner (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Summoner");
  const summonerStartTick = getTickCount();

  Town.goToTown(2);

  if (!mfRun) {
    let drognan;

    while (!drognan || !drognan.openMenu()) { // Try more than once to interact with Drognan.
      Packet.flash(me.gid);

      Town.move(NPC.Drognan);
      drognan = getUnit(1, NPC.Drognan);
      delay(1000);
    }
  }

  if (!mfRun && Role.teleportingChar) {
    Travel.travel(4);
  }

  if (!me.inTown) {
    Town.goToTown();
  }

  if (!mfRun) {
    Town.repair();
    Town.buyPotions();
    Party.wholeTeamInGame();
  }

  if (Role.teleportingChar) {
    if (mfRun) {
      Pather.useWaypoint(74, true);
    } else {
      Pather.teleport = true;

      if (me.area !== 74) {
        if (!me.inTown) {
          Town.goToTown();
        }

        Town.move("waypoint");
        Pather.useWaypoint(74, true);
      }
    }

    Precast.doPrecast(true);

    const journalPreset = getPresetUnit(74, 2, 357);

    if (!journalPreset) {
      throw new Error("HordeSystem.summoner: No preset unit in Arcane Sanctuary.");
    }

    // eslint-disable-next-line @stylistic/max-len
    while (getDistance(me.x, me.y, journalPreset.roomx * 5 + journalPreset.x - 3, journalPreset.roomy * 5 + journalPreset.y - 3) > 10) {
      try {
        Pather.moveToPreset(74, 2, 357, -3, -3, false, false);
      } catch (e) {
        print(e);
      }
    }

    Pather.makePortal();

  } else { // non-teleporting char
    Town.goToTown(2);
    Town.move("portalspot");

    let waitCount = 0;

    while (!Pather.usePortal(74, null)) {
      delay(250);

      if (waitCount % 20 == 0) { // Check for Team Members every 5 seconds.
        Party.wholeTeamInGame();
      }

      waitCount += 1;
    }
  }

  Party.wholeTeamInGame();

  try {
    Attack.kill(250);
  } catch (e) {
    //
  }

  Pather.moveToPreset(74, 2, 357, -3, -3, true);

  Attack.clear(20);
  Pickit.pickItems();

  Pather.moveToPreset(74, 2, 357, -3, -3, true);
  Party.secureWaitSynchro("after_summoner");

  const journal = getUnit(2, 357);

  let summonerAttempt;

  for (summonerAttempt = 0; summonerAttempt < 5; summonerAttempt += 1) {
    if (journal) {
      sendPacket(1, 0x13, 4, journal.type, 4, journal.gid);
      delay(1000);

      me.cancel();
    }

    if (summonerAttempt > 1) {
      if (summonerAttempt === 2) {
        sendPacket(1, 0x40); // Refresh quest status
        delay(1000);
      }

      if (me.getQuest(13, 0)) {
        summonerAttempt = 5;
        break;
      }
    }

    if (Pather.getPortal(46)) {
      break;
    }
  }

  if (summonerAttempt === 5) {
    if (me.getQuest(13, 0)) {
      for (summonerAttempt = 0; summonerAttempt < 5; summonerAttempt += 1) {
        Town.goToTown();
        delay(1500);

        Town.move("portalspot");
        delay(1500);

        if (Pather.getPortal(46)) {
          break;
        }

        delay(1500);
      }
    }

    if (summonerAttempt === 5) {
      throw new Error("summoner failed");
    }
  }

  while (me.area !== 46) {
    try {
      Pather.usePortal(46);
    } catch (e) {
      Attack.clear(20);
    }
  }

  if (mfRun) {
    Pather.useWaypoint(1);
  } else {
    Waypoint.clickWP();
  }

  Role.backToTown();
  Town.move(NPC.Cain);
  
  const cain = getUnit(1, NPC.Cain);

  if (cain && cain.openMenu()) {
    me.cancel();
  }

  print("ÿc7Summoner ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - summonerStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
