/**
 * @filename  shenk.js
 * @author    Adpist
 * @desc      Kill shenk
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function shenk_requirements (mfRun) {
  if (me.gametype !== 1) {
    HordeDebug.logUserError("shenk.js", "No access to Act 5: Character not in expansion mode");
    return Sequencer.stop;
  }

  if (!me.getQuest(28, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("shenk.js", "No access to Act 5: Haven't completed Act 4 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (mfRun && !me.getQuest(35, 0) && !me.getQuest(35, 1)) {
    return Sequencer.skip; // Skip: mf run, and quest isn't completed
  }

  if (!mfRun && (me.getQuest(35, 0) || me.getQuest(35, 1))) {
    return Sequencer.skip; // Skip: quest run, but quest already completed
  }

  return Sequencer.ok;
}

function shenk (mfRun) { // SiC-666 TODO: Rewrite this.
  print("ÿc2Starting script: ÿc9 :: Shenk");
  const shenkStartTick = getTickCount();

  const killEldritch = false; // make it a char config option maybe?

  Town.goToTown(4);

  if (Role.teleportingChar) {
    Travel.travel(9); // Get all act wp if needed
  }

  if (!mfRun) {
    Party.wholeTeamInGame();
  }

  if (killEldritch) {
    if (Role.teleportingChar) {
      if (!Pather.useWaypoint(111, false)) {
        throw new Error();
      }

      Pather.makePortal();
    } else {
      Town.goToTown(5);
      Town.move("portalspot");

      while (!Pather.usePortal(111, null)) {
        delay(1000);
      }
    }

    Party.secureWaitSynchro("before_eldritch");

    Pather.moveTo(3745, 5084);

    try {
      Attack.clear(15, 0, getLocaleString(22500)); // Eldritch the Rectifier
    } catch (e) {
      Attack.clear(20);
    }

    Pickit.pickItems();
    Party.secureWaitSynchro("after_eldritch");

    if (!Role.teleportingChar) {
      Role.backToTown();
    } else {
      Pather.makePortal();
      delay(2000);
    }
  }

  if (Role.teleportingChar) {
    if (!killEldritch && !Pather.useWaypoint(111, false)) {
      throw new Error();
    }

    Pather.teleport = true;
    Pather.moveTo(3883, 5113, 5, false);
    Pather.makePortal();
  } else {
    Town.goToTown(5);
    Town.move("portalspot");

    while (!Pather.usePortal(110, null)) {
      delay(1000);
    }
  }

  if (mfRun) {
    Attack.clear(20);
  }

  try {
    if (!mfRun) {
      Party.wholeTeamInGame();
    }

    Attack.kill(getLocaleString(22435)); // Shenk the Overseer
  } catch (e) {
    print(e);
    Attack.clear(20);
  }

  Pickit.pickItems();
  Role.backToTown();
  
  print("ÿc7Shenk ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - shenkStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
