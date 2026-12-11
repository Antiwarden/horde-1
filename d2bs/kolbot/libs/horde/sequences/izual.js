/**
 * @filename  izual.js
 * @author    Adpist
 * @desc      Kill izual & complete quest
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function izual_requirements (mfRun) {
  if (!me.getQuest(23, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("izual.js", "No access to Act 4: Haven't completed Act 3 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (mfRun && !me.getQuest(25, 0)) {
    return Sequencer.skip; // Skip: mf run, and quest isn't completed
  }

  if ((!mfRun && me.getQuest(25, 0))) {
    return Sequencer.skip; // Skip: quest already complete
  }

  return Sequencer.ok;
}

function izual (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Izual");
  const izualStartTick = getTickCount();

  Town.goToTown(4);

  if (Role.teleportingChar) {
    Travel.travel(8);
  }

  Party.wholeTeamInGame();

  if (mfRun || !me.getQuest(25, 1)) {
    if (Role.teleportingChar) {
      Pather.teleport = true;

      Town.goToTown(4);
      Precast.doPrecast(true);

      Config.ClearType = false;

      Travel.clearToExit(103, 104, false); // Outer Steppes
      Travel.clearToExit(104, 105, false); // Plains Of Despair

      //Pather.moveToPreset(105, 1, 256);
      const presetUnit = getPresetUnit(105, 1, 256);

      if (!presetUnit) {
        return Sequencer.fail;
      }

      Pather.moveTo(presetUnit.roomx * 5 + presetUnit.x, presetUnit.roomy * 5 + presetUnit.y, 15, false);

      if (me.diff === 0) { // Don't Teleport while killing Izual in Normal Difficulty.
        Pather.teleport = false;
      }

      Role.makeTeamJoinPortal();

    } else {
      Town.goToTown(4);
      Town.move("portalspot");

      let waitCount = 0;

      while (!Pather.usePortal(105, null)) {
        delay(250);

        if (waitCount % 20 == 0) { // Check for Team Members every 5 seconds.
          Party.wholeTeamInGame();
        }

        waitCount += 1;
      }
    }

    Party.wholeTeamInGame();

    try {
      if (!Attack.clear(15, 0, 256)) { // Izual
        Attack.clear(20);
      }
    } catch (e) {
      Attack.clear(20);
    }

    Role.backToTown();
  }

  if (!mfRun) {
    Town.move(NPC.Tyrael);
    const tyrael = getUnit(1, NPC.Tyrael);
    tyrael.openMenu();
    
    me.cancel();
  }

  print("ÿc7Izual ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - izualStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
