/**
 * @filename  pindle.js
 * @author    Adpist
 * @desc      kill pindle (mf only)
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function pindle_requirements (mfRun) {
  if (me.gametype !== 1) {
    HordeDebug.logUserError("pindle.js", "No access to Act 5: Character not in expansion mode");
    return Sequencer.stop;
  }

  if (!me.getQuest(28, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("pindle.js", "No access to Act 5: Haven't completed Act 4 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (!mfRun) {
    return Sequencer.skip; // Skip: not supported
  }

  if (!me.getQuest(37, 1) && !me.getQuest(37, 0)) {
    HordeDebug.logUserError("pindle.js", "No access to Nihlathak's Temple: Haven't rescued Anya yet");
    return Sequencer.skip;
  }

  if (Waypoint.hasWaypoint(123)) {
    HordeDebug.logUserError("pindle.js", "No access to Nihlathak's Temple: Already have the Waypoint in Halls of Pain");
    return Sequencer.skip;
  }

  return Sequencer.ok;
}

function pindle (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Pindleskin");
  const pindleStartTick = getTickCount();

  Town.goToTown(5);

  if (Role.teleportingChar) {
    Town.move(NPC.Anya);

    if (!Pather.getPortal(121) && me.getQuest(37, 1)) {
      anya = getUnit(1, NPC.Anya);

      if (anya) {
        anya.openMenu();
        me.cancel();
      }
    }

    if (!Pather.usePortal(121)) {
      return Sequencer.fail;
    }

    Precast.doPrecast(true);
    Pather.moveTo(10058, 13234);
    Role.makeTeamJoinPortal();
  } else {
    Town.move("portalspot");

    while (!Pather.usePortal(121, HordeSystem.team.profiles[HordeSystem.teleProfile].character)) {
      delay(1000);
    }
  }

  try {
    Attack.clear(15, 0, getLocaleString(22497)); // Pindleskin
  } catch (e) {
    print(e);
  }

  Pickit.pickItems();
  Role.backToTown();
  
  print("ÿc7Pindleskin ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - pindleStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
