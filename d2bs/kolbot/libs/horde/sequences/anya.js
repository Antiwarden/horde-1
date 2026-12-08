/**
 * @filename  anya.js
 * @author    Adpist
 * @desc      rescue anya
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function anya_requirements (mfRun) {
  if (me.gametype !== 1) {
    HordeDebug.logUserError("anya", "not supported as classic run");

    return Sequencer.stop; // Stop: classic
  }

  if (!me.getQuest(28, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("anya", "diablo is not dead");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Stop: Diablo isn't done
  }

  if (mfRun) {
    HordeDebug.logUserError("anya", "not supported as mf run");
    return Sequencer.skip; // Skip: not supported
  }

  if (!mfRun && me.getQuest(37, 0)) {
    return Sequencer.skip; // Skip: quest is done
  }

  return Sequencer.ok;
}

function anya (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Anya");
  const anyaStartTick = getTickCount();

  let anyaUnit, malah;
  let unit;

  Town.goToTown(5);
  Party.wholeTeamInGame();

  if (Role.teleportingChar) {
    Travel.travel(9); // Get all act WPs if needed
  }

  if (!me.getQuest(37, 1)) {
    if (Role.teleportingChar) {
      Precast.doPrecast(true);
      Pather.useWaypoint(113, false);

      let clearType;

      if (me.classid === 1) {
        Pather.teleport = true;
        clearType = false;
      } else {
        Pather.teleport = false;
        clearType = true;
      }

      try {
        Pather.moveToExit(114, true, clearType);
      } catch (e) {
        print(e);
      }

      if (me.area !== 114) {
        try {
          Pather.moveToExit(114, true, clearType);
        } catch (e) {
          print(e);
        }
      }

      if (me.classid === 1) {
        unit = getPresetUnit(me.area, 2, 460);

        while (true) {
          Pather.moveToUnit(unit, 5, 5, false);
          anyaUnit = getUnit(2, 558);

          if (anyaUnit && getDistance(me, anyaUnit) < 35) {
            break;
          }
        }
      }

      Role.makeTeamJoinPortal();

    } else {
      Town.goToTown(5);
      Town.move("portalspot");

      while (!Pather.usePortal(114, null)) {
        delay(1000);
      }
    }

    Attack.clear(40);

    unit = getPresetUnit(me.area, 2, 460);

    while (true) {
      Pather.moveToUnit(unit, 5, 5, true);
      anyaUnit = getUnit(2, 558);

      if (anyaUnit && getDistance(me, anyaUnit) < 10) {
        break;
      }
    }

    if (anyaUnit) {
      if (Role.isLeader) {
        Pather.moveToUnit(anyaUnit);

        for (let i = 0; i < 3; i += 1) {
          if (getDistance(me, anyaUnit) > 3) {
            Pather.moveToUnit(anyaUnit);
          }

          anyaUnit.interact();
          delay(300 + me.ping);

          me.cancel();
        }

        Role.backToTown();

        Town.move("malah");
        malah = getUnit(1, "malah");

        while (true) {
          malah.interact();

          if (malah && malah.openMenu()) {
            me.cancel();
          }

          if (me.getItem(644) || me.getItem(646) || me.getQuest(37, 1)) {
            break;
          }

          delay(500);
        }

        Party.secureWaitSynchro("free_anya", 30000);

      } else {
        Party.secureWaitSynchro("free_anya", 30000);
      }

      if (me.getItem(644)) {
        Town.move("portalspot");

        while (!Pather.usePortal(114, null)) {
          delay(1000);
        }

        for (let j = 0; j < 3; j += 1) {
          if (getDistance(me, anyaUnit) > 3) {
            Pather.moveToUnit(anyaUnit);
          }

          anyaUnit.interact();
          delay(300 + me.ping);

          me.cancel();
        }
      }

    } else {
      HordeDebug.LogScriptError("Anya", "failed to find anya");
      return Sequencer.fail;
    }

    Role.backToTown();
    Town.move(NPC.Malah);

    malah = getUnit(1, NPC.Malah);

    let retryCount = 0;

    if (!me.getQuest(37, 0)) {
      while (true) {
        malah.interact();
        malah.openMenu();
        me.cancel(1);

        if (me.getItem(646) || me.getQuest(37, 1)) {
          break;
        }

        delay(1000);

        if (retryCount % 20 == 0) { // Check for Team Members every 5 seconds.
          Party.wholeTeamInGame();

          sendPacket(1, 0x40); // Refresh quest status
          delay(1000);
        }

        if (retryCount > 60) {
          return Sequencer.fail;
        }

        retryCount += 1;
      }
    }
  }

  Town.goToTown(5);
  
  const scroll = me.getItem(646);

  if (scroll) {
    clickItem(1, scroll);
  }

  anyaUnit = getUnit(1, NPC.Anya);
  Town.move(NPC.Anya);

  if (!anyaUnit) {
    for (let waitAnya = 0; waitAnya < 30; waitAnya += 1) {
      delay(1000);
      anyaUnit = getUnit(1, NPC.Anya);

      if (anyaUnit) {
        break;
      }
    }
  }

  if (anyaUnit) {
    Town.move(NPC.Anya);
    anyaUnit.openMenu();
    me.cancel();
  }

  print("ÿc7Anya ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - anyaStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
