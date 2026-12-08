/**
 * @filename  staff.js
 * @author    Adpist
 * @desc      Get staff
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function staff_requirements (mfRun) {
  if (!me.getQuest(7, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("staff", "andy isn't dead");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Stop: still act 1
  }

  if (mfRun) {
    HordeDebug.logUserError("staff", "not supported as mf run");
    return Sequencer.skip; // Skip: not supported
  }

  if (me.getItem(92) || me.getItem(91) || me.getQuest(10, 0)) {
    return Sequencer.skip; // Skip: have staff or quest
  }

  return Sequencer.ok;
}

function staff (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Staff");
  const staffStartTick = getTickCount();

  if (Role.teleportingChar) {
    if (me.diff !== 0) { // The Teleporting Sorc needs to travel to Lost City in Nightmare and Hell, otherwise it's already been done in this.cube();
      Travel.travel(2); // Halls Of The Dead Level 2
      Travel.travel(3); // Lost City
    }

    Pather.useWaypoint(43, true);
    Precast.doPrecast(true);

    const tele = me.classid === 1;
    Pather.teleport = tele;

    !tele && Town.repair();

    Travel.clearToExit(43, 62, !tele);
    Travel.clearToExit(62, 63, !tele);
    Travel.clearToExit(63, 64, !tele);

    const presetUnit = getPresetUnit(64, 2, 356);

    if (!presetUnit) {
      return Sequencer.fail;
    }

    Pather.moveTo(presetUnit.roomx * 5 + presetUnit.x, presetUnit.roomy * 5 + presetUnit.y, 15, !tele);

    if (Role.isLeader) {
      Quest.getQuestItem(92, 356);
    } else {
      Role.makeTeamJoinPortal();
    }

    if (!Pather.usePortal(null, null)) {
      Town.goToTown();
    }

    if (me.getItem(92)) {
      Town.move("stash");
      delay(me.ping > 0 ? me.ping : 50);

      Town.openStash();

      Storage.Stash.MoveTo(me.getItem(92));
    }

  } else if (Role.isLeader) {
    Town.goToTown(2);
    Town.move("portalspot");

    let waitCount = 0;

    while (!Pather.usePortal(64, null)) {
      delay(250);

      // Check for team members every 5 seconds.
      if (waitCount % 20 == 0) {
        Party.wholeTeamInGame();
      }

      waitCount += 1;
    }

    Quest.getQuestItem(92, 356);

    if (!Pather.usePortal(null, null)) {
      Town.goToTown();
    }

    if (me.getItem(92)) {
      Town.move("stash");
      delay(me.ping > 0 ? me.ping : 50);

      Town.openStash();
      
      Storage.Stash.MoveTo(me.getItem(92));
    }
  }

  print("ÿc7Staff ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - staffStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
