/**
 * @filename  mephisto.js
 * @author    Adpist
 * @desc      Kill mephisto and take portal
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function mephisto_requirements (mfRun) {
  if (!me.getQuest(15, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("mephisto", "Can't be done before duriel");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Stop: still act 2
  }

  if (mfRun && !me.getQuest(23, 0)) {
    return Sequencer.skip; // Skip: Mephisto isn't dead
  }

  if (!mfRun) {
    if (me.getQuest(23, 0)) {
      return Sequencer.skip; // Skip: quest already completed
    }

    if (!me.getQuest(18, 0) || !me.getQuest(21, 0)) {
      HordeDebug.logScriptError("mephisto", "Can't complete quest");
      return Sequencer.stop; // Stop: can't complete quest
    }
  }

  return Sequencer.ok;
}

function mephisto (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Mephisto");
  const mephistoStartTick = getTickCount();

  const clearLvl3 = false; // needs a char config option maybe?
  let redPortal;

  Town.repair();
  Pather.teleport = true;

  if (Role.teleportingChar) {
    Travel.travel(7);
    Pather.useWaypoint(101); // Durance of Hate Lvl 2 WP
    Precast.doPrecast(true);

    Travel.clearToExit(101, 102, false);

    Pather.moveTo(17566, 8069);
    Pather.makePortal();

  } else {
    Town.goToTown(3);

    if (mfRun) {
      Town.move(NPC.Cain);

      const cain = getUnit(1, NPC.Cain);

      if (!cain || !cain.openMenu()) {
        return Sequencer.fail;
      }

      me.cancel();
    }

    Town.move("portalspot");

    let waitCount = 0;

    while (!Pather.usePortal(102, null)) {
      delay(250);

      // Check for team members every 5 seconds.
      if (waitCount % 20 == 0) {
        Party.wholeTeamInGame();
      }

      waitCount += 1;
    }

    if (mfRun) {
      Buff.selfBo();
    }
  }

  Party.wholeTeamInGame();

  try {
    if (!Attack.kill(242)) {
      Attack.clear(20);
    }
  } catch (e) {
    Attack.clear(20);
  }

  Pickit.pickItems();

  if (mfRun) {
    if (mfRun && clearLvl3) { // What is the point of `clearLvl3` never evaluating true?
      Pather.teleport = HordeSystem.isEndGame();
      Attack.clearLevel(0);
      Pather.teleport = true;
    }
  }

  for (let i = 0; i < 5; i += 1) {
    redPortal = getPresetUnit(102, 2, 342);

    if (redPortal) {
      break;
    }

    delay(me.ping * 2 + 250);
  }

  while (getDistance(me.x, me.y, redPortal.roomx * 5 + redPortal.x, redPortal.roomy * 5 + redPortal.y) > 10) {
    try {
      Pather.moveToPreset(102, 2, 342, 0, 0, false, false);
    } catch (e) {
      print(e);
    }
  }

  while (me.area === 102) {
    redPortal = getUnit(2, 342);
    Pather.usePortal(null, null, redPortal); // go to act 4
  }

  //Pather.teleport = false;

  Party.waitForMembers();

  print("ÿc7Mephisto ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - mephistoStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
