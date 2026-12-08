/**
 * @filename  mausoleum.js
 * @author    Adpist
 * @desc      clear mausoleum
 * @credits   Adpist, kolton
 */

function mausoleum_requirements (mfRun) {
  if (!mfRun) {
    HordeDebug.logUserError("mausoleum", "mausoleum isn't a questing run");
    return Sequencer.skip; // Skip: not a questing run
  }

  if (me.diff === 0) {
    HordeDebug.logUserError("mausoleum", "mausoleum isn't normal difficulty friendly");
    return Sequencer.skip; // Skip: not a questing run
  }

  return Sequencer.ok;
}

function mausoleum (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Mausoleum");
  const mausoleumStartTick = getTickCount();

  if (Role.teleportingChar) {
    Town.goToTown(1);

    if (!Pather.useWaypoint(3)) {
      throw new Error();
    }

    Pather.teleport = true;

    if (!Pather.moveToExit(17, true)) {
      throw new Error("Failed to move to burial grounds");
    }

    if (!Pather.moveToExit(19, true)) {
      throw new Error("Failed to move to Mausoleum");
    }

    Role.makeTeamJoinPortal();
    delay(1750);

  } else {
    Town.goToTown(1);
    Town.move("portalspot");

    let waitCount = 0;
    
    while (!Pather.usePortal(19, null)) {
      delay(250);

      // Check for team members every 5 seconds.
      if (waitCount % 20 == 0) {
        Party.wholeTeamInGame();
      }

      waitCount += 1;
    }
  }

  if (HordeSystem.teamSize > 1 || me.diff === 0) {
    Pather.teleport = HordeSystem.isEndGame();
  }

  Party.waitForMembers();
  Attack.clearLevel(Config.ClearType);

  if (HordeSystem.teamSize > 1) {
    Pather.teleport = true;
  }

  Role.backToTown();

  print("ÿc7Mausoleum ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - mausoleumStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
