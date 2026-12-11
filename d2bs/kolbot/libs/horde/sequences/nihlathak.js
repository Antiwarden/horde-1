/**
 * @filename  nihlathak.js
 * @author    Adpist
 * @desc      kill nihlathak (quest & mf)
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function nihlathak_requirements (mfRun) {
  if (me.gametype !== 1) {
    HordeDebug.logUserError("nihlathak.js", "No access to Act 5: Character not in expansion mode");
    return Sequencer.stop;
  }

  if (!me.getQuest(28, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("nihlathak.js", "No access to Act 5: Haven't completed Act 4 yet");
      return mfRun ? Sequencer.skip : Sequencer.stop;
    }
  }

  if (!me.getQuest(37, 1) && !me.getQuest(37, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("nihlathak.js", "No access to Nihlathak's Temple: Haven't rescued Anya yet");
      return mfRun ? Sequencer.skip : Sequencer.stop;
    }
  }

  if (!mfRun && (me.getQuest(38, 0) || me.getQuest(38, 1))) {
    return Sequencer.skip; // Skip: not an mf run and quest is already done
  }

  return Sequencer.ok;
}

function nihlathak (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Nihlathak");
  const nihlathakStartTick = getTickCount();

  const useWaypoint = false; // make it a char config maybe?

  Town.goToTown(5);

  // teleporting char
  if (Role.teleportingChar) {
    if (Waypoint.hasWaypoint(123)) {
      Pather.useWaypoint(123);
      Precast.doPrecast(true);
    } else {
      Town.move(NPC.Anya);

      if (!Pather.getPortal(121) && me.getQuest(37, 1)) {
        const anya = getUnit(1, NPC.Anya);

        if (anya) {
          anya.openMenu();
          me.cancel();
        }
      }

      if (!Pather.usePortal(121)) {
        if (useWaypoint) {
          Pather.useWaypoint(123);
          Precast.doPrecast(true);
        } else {
          throw new Error("Failed to use portal.");
        }
        
      } else {
        Precast.doPrecast(true);
        Pather.moveToExit(122, true);
        delay(me.ping * 2 + 250);

        Pather.moveToExit(123, true);
        delay(me.ping * 2 + 250);

        if (useWaypoint) {
          Waypoint.clickWP();
        }
      }
    }

    Pather.moveToExit(124, true);
    Pather.moveToPreset(me.area, 2, 462, 0, 0, false, false);

    Role.makeTeamJoinPortal();
    Party.secureWaitSynchro("portal_nihlathak");
    
  } else { // non teleporting char
    Town.move("portalspot");

    while (!Pather.usePortal(124, HordeSystem.team.profiles[HordeSystem.teleProfile].character)) {
      delay(1000);
    }

    Party.secureWaitSynchro("portal_nihlathak");
  }

  try {
    Attack.kill(526);
  } catch (e) {
    print(e);
  }

  try {
    Pather.moveToPreset(me.area, 2, 462, 0, 0, true, false);
    Attack.clear(30);
    Pather.moveToPreset(me.area, 2, 462, 0, 0, true, false);
  } catch (e) {
    Attack.clear(30);
  }

  Party.secureWaitSynchro("post_nihlathak");

  Pickit.pickItems();

  Role.backToTown();

  print("ÿc7Nihlathak ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - nihlathakStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
