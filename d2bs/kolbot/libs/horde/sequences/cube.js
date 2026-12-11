/**
 * @filename  cube.js
 * @author    Adpist
 * @desc      Get cube
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function cube_requirements (mfRun) {
  if (!me.getQuest(7, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("cube.js", "No access to Act 2: Haven't completed Act 1 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Skip if mf run, stop if still act 1
  }

  if (mfRun && !me.getItem(549)) {
    return Sequencer.skip; // Skip: mf run, but we don't have cube
  }

  if (!mfRun && me.getItem(549)) {
    return Sequencer.skip; // I already have cube and nobody requested quest
  }

  return Sequencer.ok;
}

function cube (mfRun) { // Only called in Normal Difficulty.
  print("ÿc2Starting script: ÿc9 :: Cube");
  const cubeStartTick = getTickCount();

  Party.wholeTeamInGame();

  Travel.travel(2); // Halls Of The Dead Level 2
  Travel.travel(3); // Lost City

  if (!me.inTown) {
    Role.backToTown();
  }

  Pather.useWaypoint(57, true); // Halls Of The Dead Level 2
  Party.waitForMembers();
  Precast.doPrecast(true);

  Pather.teleport = false;

  Config.ClearType = 0;

  Travel.clearToExit(57, 60, Config.ClearType);
  Party.waitForMembers();

  let chest;

  for (let i = 0; i < 5; i += 1) {
    chest = getPresetUnit(60, 2, 354);

    if (chest) {
      break;
    }

    delay(me.ping * 2 + 250);
  }

  while (getDistance(me.x, me.y, chest.roomx * 5 + chest.x, chest.roomy * 5 + chest.y) > 10) {
    try {
      Pather.moveToPreset(60, 2, 354, 0, 0, true, false);
    } catch (e) {
      print(e);
    }
  }

  Attack.clear(20);

  if (!me.getItem(549)) {
    Quest.getQuestItem(549, 354);
  }

  Role.backToTown();
  
  print("ÿc7Cube ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - cubeStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
