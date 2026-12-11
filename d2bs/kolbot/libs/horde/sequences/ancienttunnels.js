/**
 * @filename  ancienttunnels.js
 * @author    M
 * @desc      clear ancient tunnels
 * @credits   Adpist, kolton
 */

function ancienttunnels_requirements (mfRun) {
  if (!mfRun) {
    HordeDebug.logUserError("ancienttunnels.js", "Ancient Tunnels isn't a questing run");

    return Sequencer.skip;
  }

  if (!me.getQuest(7, 0)) {
    HordeDebug.logUserError("ancienttunnels.js", "No access to Act 2: Haven't completed Act 1 yet");
    return Sequencer.skip;
  }

  return Sequencer.ok;
}

function ancienttunnels (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Ancient Tunnels");
  const ancientTunnelsStartTick = getTickCount();

  if (Role.teleportingChar) {
    Town.goToTown();

    if (!Pather.useWaypoint(44)) {
      throw new Error();
    }

    if (me.diff != 0) {
      Pather.teleport = true;

      if (!Pather.moveToExit(65, true)) {
        throw new Error("Failed to move to Ancient Tunnels");
      }

      Role.makeTeamJoinPortal();
      delay(1750);
    } else {
      Role.makeTeamJoinPortal();
    }

  } else {
    Town.goToTown(2);

    if (me.diff === 0) {
      if (!getWaypoint(44)) {
        Town.goToTown(2);

        let cain;

        // Try more than once to interact with Deckard Cain.
        while (!cain || !cain.openMenu()) {
          Packet.flash(me.gid);
          Town.move(NPC.Cain);
          cain = getUnit(1, NPC.Cain);
          delay(1000);
        }

        me.cancel();

        Town.move("portalspot");
        print("Waiting for TP.");

        let waitCount = 0;

        while (!Pather.usePortal(44, null)) {
          delay(250);

          if (waitCount % 20 == 0) { // Check for team members every 5 seconds.
            Party.wholeTeamInGame();
          }

          waitCount += 1;
        }

        Waypoint.clickWP();

      } else {
        Pather.useWaypoint(44);
      }
      
    } else {
      Town.move("portalspot");

      let j = 0;

      while (!Pather.usePortal(65, null)) {
        delay(250);

        if (j % 20 == 0) { // Check for team members every 5 seconds.
          Party.wholeTeamInGame();
        }

        j += 1;
      }
    }
  }

  if (HordeSystem.teamSize > 1 || me.diff === 0) {
    Pather.teleport = HordeSystem.isEndGame();
  }

  if (me.diff === 0) {
    Pather.moveToExit(65, true, Config.ClearType); // Go in the tunnel.
  }

  Party.waitForMembers();
  Attack.clearLevel(Config.ClearType);

  if (HordeSystem.teamSize > 1) {
    Pather.teleport = true;
  }

  Role.backToTown();

  print("ÿc7Ancient Tunnels ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - ancientTunnelsStartTick) / 1000).toFixed(2) + "s");

  return Sequencer.done;
}
