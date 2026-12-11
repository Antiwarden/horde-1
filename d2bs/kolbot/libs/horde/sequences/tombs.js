/**
 * @filename  tombs.js
 * @author    Adpist
 * @desc      Teleporting Sorc shares Canyon of The Magi waypoint with the others
 *            and they each clear to the chest in all of the tombs.
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function tombs_requirements (mfRun) {
  if (!me.getQuest(7, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("tombs.js", "No access to Act 2: Haven't completed Act 1 yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (!me.getQuest(13, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("tombs.js", "No access to Canyon of the Magi: Haven't completed the Summoner yet");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop;
  }

  if (!mfRun) {
    HordeDebug.logUserError("tombs.js", "Not supported as questing run");
    return Sequencer.skip;
  }

  if (me.diff !== 0) {
    HordeDebug.logUserError("tombs.js", "Tombs is not nm/hell difficulty friendly. Skipping...");
    return Sequencer.skip;
  }

  if (!getWaypoint(Pather.wpAreas.indexOf(46))) {
    return Sequencer.skip; // what a bummer; can't the leader just teleport through palace?
  }

  return Sequencer.ok;
}

function tombs (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Tombs");
  const tombsStartTick = getTickCount();

  const clearAreas = true; // make it a char config option maybe?

  if (!mfRun && Role.teleportingChar) {
    Travel.travel(4);
  }

  Pather.teleport = false;

  if (me.act !== 2) {
    Town.goToTown(2);
  }

  Config.ClearType = 0;

  if (Role.teleportingChar) {
    me.area !== 46 && Pather.useWaypoint(46);
    Role.makeTeamJoinPortal();
  } else {
    if (!getWaypoint(17)) { // Canyon Of The Magi
      Town.goToTown(2);

      let cain;

      while (!cain || !cain.openMenu()) { // Try more than once to interact with Deckard Cain.
        Packet.flash(me.gid);

        Town.move(NPC.Cain);
        cain = getUnit(1, NPC.Cain);
        delay(1000);
      }

      me.cancel();

      Town.move("portalspot");

      print("Waiting for Town Portal in Canyon of the Magi.");

      let waitCount = 0;

      while (!Pather.usePortal(46, null)) { // Canyon Of The Magi
        delay(250);

        // Check for team members every 5 seconds.
        if (waitCount % 20 == 0) {
          Party.wholeTeamInGame();
        }

        waitCount += 1;
      }

      Waypoint.clickWP();
      
    } else {
      Pather.useWaypoint(46);
    }
  }

  Party.waitForMembers();
  Buff.Bo();
  Precast.doPrecast(true);

  for (let i = 66; i <= 72; i += 1) {
    if (i !== getRoom().correcttomb) {
      Party.wholeTeamInGame();

      while (me.area === 46) {
        Pather.moveToExit(i, false, Config.ClearType); // Move to tomb, don't go in.
        Role.makeTeamJoinPortal(); // Make a portal outside of the tomb.

        Pather.moveToExit(i, true, Config.ClearType); // Go in the tomb.
      }

      Party.waitForMembers();
      Buff.Bo();

      if (clearAreas) {
        Attack.clearLevel(0);
      }

      let chest = getPresetUnit(me.area, 2, 397);

      for (let j = 0; j < 5; j += 1) {
        chest = getPresetUnit(me.area, 2, 397);

        if (chest) {
          break;
        }

        delay(me.ping * 2 + 250);
      }

      if (chest) {
        while (getDistance(me.x, me.y, chest.roomx * 5 + chest.x, chest.roomy * 5 + chest.y) > 10) {
          try {
            Pather.moveToPreset(me.area, 2, 397, 0, 0, true, false);
          } catch (e) {
            print(e);
          }

          delay(me.ping * 2 + 250);

          Packet.flash(me.gid);
        }

        chest = getUnit(2, "chest");
        Misc.openChest(chest);
        delay(me.ping * 2 + 250);

        Pickit.pickItems();
      }

      Role.backToTown();
      HordeTown.doChores();

      delay(me.ping * 2 + 250);

      if (!Pather.usePortal(46, null)) {
        Town.move("waypoint");
        Pather.useWaypoint(46);
      }
    }

    if (Sequencer.shouldSkipCurrentSequence()) {
      break;
    }
  }

  Role.backToTown();

  print("ÿc7Tombs ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - tombsStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
