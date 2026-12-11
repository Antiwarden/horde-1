/**
 * @filename  kurastchests.js
 * @author    M
 * @desc      do kurast chests
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function kurastchests_requirements (mfRun) {
  if (!me.getQuest(15, 0)) {
    if (mfRun) {
      HordeDebug.logUserError("kurastchests.js", "No access to Act 3: Haven't completed Act 2 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (!mfRun) {
    if (me.getQuest(23, 0)) { // skip once out of act 3 for quest line
      return Sequencer.skip;
    }
  }

  return Sequencer.ok;
}

function kurastchests (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Kurast Chests");
  const kurastchestsStartTick = getTickCount();

  Party.wholeTeamInGame();

  if (!me.inTown) {
    Town.goToTown(3);
  }

  if (Role.teleportingChar) {
    // backup original config
    const ogCainIDEnable = Config.CainID.Enable;
    const ogCainIDMinGold = Config.CainID.MinGold;
    const ogCainIDMinUnids = Config.CainID.MinUnids;

    const ogHealHP = Config.HealHP;
    const ogHealMP = Config.HealMP;

    let ConfigChestManiaAct3 = [79, 80, 81]; // skip sewers when in questline

    if (!mfRun) {
      Config.HealHP = 60; // Go to a healer if under designated percent of life.
      Config.HealMP = 0; // Go to a healer if under designated percent of mana.
      Config.CainID.Enable = true; // Identify items at Cain
      Config.CainID.MinGold = 50000; // Minimum gold (stash + character) to have in order to use Cain.
      Config.CainID.MinUnids = 1; // Minimum number of unid items in order to use Cain.
    } else {
      ConfigChestManiaAct3 = [79, 80, 81, 92, 93];
    }

    Travel.travel(6); // Travel to all waypoints up to and including Travincal if I don't have them.
    Pickit.pickItems();

    for (let i = 0; i < ConfigChestManiaAct3.length; i += 1) {
      Pather.journeyTo(ConfigChestManiaAct3[i]);
      Precast.doPrecast(false);
      Misc.openChestsInArea(ConfigChestManiaAct3[i]);
    }

    Config.CainID.Enable = ogCainIDEnable;
    Config.CainID.MinGold = ogCainIDMinGold;
    Config.CainID.MinUnids = ogCainIDMinUnids;
    Config.HealHP = ogHealHP;
    Config.HealMP = ogHealMP;

    Town.goToTown();
  } else {
    Town.goToTown(3);
  }
  
  print("ÿc7Kurast Chests ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - kurastchestsStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
