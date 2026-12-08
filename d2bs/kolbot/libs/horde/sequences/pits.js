/**
 * @filename  pits.js
 * @author    M
 * @desc      clear pits
 * @credits   Adpist, kolton
 */

function pits_requirements (mfRun) {
  if (!mfRun) {
    HordeDebug.logUserError("pits", "pits isn't a questing run");
    return Sequencer.skip; // Skip: not a questing run
  }

  return Sequencer.ok;
}

function pits (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Pits");
  const pitsStartTick = getTickCount();

  const startLvl2 = true; // make it a char config option maybe?

  if (Role.teleportingChar) {
    Town.goToTown();

    if (!Pather.useWaypoint(6)) {
      throw new Error();
    }

    Pather.teleport = true;

    if (!Pather.moveToExit(7, true)) {
      throw new Error("Failed to move to Tamoe Highland");
    }

    if (!Pather.moveToExit(12, true)) {
      throw new Error("Failed to move to Pit level 1");
    }

    if (startLvl2) {
      if (!Pather.moveToExit(16, true)) {
        throw new Error("Failed to move to Pit level 2");
      }
    }

    // We are in Pits Lvl 2 now
    Role.makeTeamJoinPortal();
    delay(1750);

  } else { // non-teleporting char
    Town.goToTown(1);
    Town.move("portalspot");

    let waitCount = 0;

    while (!Pather.usePortal(startLvl2 ? 16 : 12, null)) {
      delay(250);

      // Check for team embers every 5 seconds.
      if (waitCount % 20 == 0) {
        Party.wholeTeamInGame();
      }

      waitCount += 1;
    }
  }

  if (HordeSystem.teamSize > 1) {
    Pather.teleport = HordeSystem.isEndGame();
  }

  if (!startLvl2) {
    Party.waitForMembers();

    Attack.clearLevel(Config.ClearType);

    if (!Pather.moveToExit(16, true, Config.Pit.ClearPath)) {
      throw new Error("Failed to move to Pit level 2");
    }
  }

  Party.waitForMembers();

  Attack.clearLevel();

  Pather.teleport = true;
  Role.backToTown();

  print("ÿc7Pits ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - pitsStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
