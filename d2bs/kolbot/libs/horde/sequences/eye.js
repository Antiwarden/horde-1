/**
 * @filename  eye.js
 * @author    Adpist
 * @desc      Get Khalim's eye
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function eye_requirements (mfRun) {
  if (!me.getQuest(15, 0)) {
    if (mfRun) {
      HordeDebug.logUserError("eye", "Can't be done before duriel");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Stop: still Act 2
  }

  if (mfRun) {
    HordeDebug.logUserError("eye", "not supported as mf run");
    return Sequencer.skip; // Skip: not supported
  }

  if (me.getQuest(18, 0) || me.getItem(553) || me.getItem(174)) {
    return Sequencer.skip; // Skip: quest completed or item in inventory
  }

  return Sequencer.ok;
}

function eye (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Eye");
  const eyeStartTick = getTickCount();

  Town.goToTown(3);
  Party.wholeTeamInGame();

  if (Role.teleportingChar) {
    Travel.travel(6); // Travel to all waypoints up to and including Travincal if I don't have them.
  } else if (!Role.isLeader) {
    print("ÿc7Eye ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - eyeStartTick) / 1000).toFixed(2) + "s");
    return Sequencer.done;
  }

  Pather.teleport = true;

  if (Role.teleportingChar) {
    Pather.useWaypoint(76, true);
    Precast.doPrecast(true);

    Travel.clearToExit(76, 85, false);

    //Pather.moveToPreset(me.area, 2, 407);
    const presetUnit = getPresetUnit(85, 2, 407);

    if (!presetUnit) {
      return Sequencer.fail;
    }

    Pather.moveTo(presetUnit.roomx * 5 + presetUnit.x, presetUnit.roomy * 5 + presetUnit.y, 15, false);

    if (Role.isLeader) {
      Quest.getQuestItem(553, 407);
    } else {
      Role.makeTeamJoinPortal();
    }

  } else {
    Town.move("portalspot");

    while (!Pather.usePortal(85, null)) {
      delay(250);
    }

    Quest.getQuestItem(553, 407);
  }

  Role.backToTown();

  if (me.getItem(553)) {
    Town.move("stash");
    delay(me.ping > 0 ? me.ping : 50);

    Town.openStash();
    
    Storage.Stash.MoveTo(me.getItem(553));
  }

  print("ÿc7Eye ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - eyeStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
