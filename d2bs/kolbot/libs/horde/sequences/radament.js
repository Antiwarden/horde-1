/**
 * @filename  radament.js
 * @author    Adpist
 * @desc      Kill radament, use book and complete quest
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 * @todo      Do the sync for followers
 */

function radament_requirements (mfRun) {
  if (!me.getQuest(7, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("radament", "andy isn't dead");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Stop: still act 1
  }

  if (mfRun) {
    HordeDebug.logUserError("radament", "not supported as mf run");
    return Sequencer.skip; // Skip: not supported
  }

  if (!mfRun && me.getQuest(9, 0)) {
    return Sequencer.skip; // Skip: quest done
  }

  return Sequencer.ok;
}

function radament (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Radament");
  const radamentStartTick = getTickCount();

  Town.goToTown(2);
  Party.wholeTeamInGame();

  const clearPath = !Party.hasReachedLevel(18);

  if (Role.teleportingChar || clearPath) {
    Pather.teleport = Role.teleportingChar && !clearPath;

    if (getWaypoint(10)) {
      Pather.useWaypoint(48, true);
    } else {
      Town.goToTown(2);

      while (me.area !== 48) {
        if (me.area === 47) {
          try {
            Pather.moveToExit(48, true, clearPath);
          } catch (e2) {
            print(e2);
            Town.goToTown(2);
          }
        } else if (me.area === 40) {
          const pathX = [5106, 5205, 5205, 5214, 5222];
          const pathY = [5125, 5125, 5152, 5153, 5181];

          for (let i = 0; i < pathX.length; i += 1) {
            Pather.moveTo(pathX[i], pathY[i]);
            Packet.flash(me.gid);
            delay(me.ping * 2 + 100);
          }

          try {
            Pather.moveToExit(47, true, clearPath);
          } catch (e3) {
            print(e3);
            Town.goToTown(2);
          }
        }

        Packet.flash(me.gid);
        delay(me.ping * 2 + 100);
      }

      Waypoint.clickWP(clearPath);

      if (clearPath) {
        Party.secureWaitSynchro("radament_wp");
      }
    }

    Travel.clearToExit(48, 49, clearPath);

    let chestPreset;

    for (let j = 0; j < 5; j += 1) {
      chestPreset = getPresetUnit(49, 2, 355); // Chest by Radament.

      if (chestPreset) {
        break;
      }

      delay(me.ping * 2 + 250);
    }

    while (getDistance(me.x, me.y, chestPreset.roomx * 5 + chestPreset.x, chestPreset.roomy * 5 + chestPreset.y) > 10) {
      try {
        Pather.moveToPreset(49, 2, 355, 0, 0, clearPath, false);
      } catch (e) {
        print(e);
      }
    }

    Role.makeTeamJoinPortal();

  } else { // non-teleporting char
    Town.move("portalspot");

    let waitCount = 0;

    while (me.area === 40) {
      delay(250);

      if (waitCount % 20 == 0) { // Check for Team Members every 5 seconds.
        Party.wholeTeamInGame();
      }

      waitCount += 1;

      Pather.usePortal(49, null);
    }
  }

  Attack.clear(30);

  Party.wholeTeamInGame();

  try {
    Attack.kill(229); // Radament
  } catch (e) {
    print(e);
    Attack.clear(30);
  }

  Quest.getQuestItem(552);
  const book = me.findItem(552);

  if (book) {
    clickItem(1, book);
  }

  Role.backToTown();

  if (!mfRun) {
    Town.move(NPC.Atma);
    const atma = getUnit(1, NPC.Atma);
    atma.openMenu();

    me.cancel();
  }
  
  print("ÿc7Radament ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - radamentStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
