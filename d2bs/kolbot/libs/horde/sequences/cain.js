/**
 * @filename  cain.js
 * @author    Adpist
 * @desc      Get the scroll, open & enter portal, rescue cain
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function cain_requirements (mfRun) {
  if (mfRun) {
    HordeDebug.logUserError("cain", "not supported as mf run");
    return Sequencer.skip; // Skip: not supported
  }

  if (me.getQuest(4, 0)) {
    return Sequencer.skip; // Skip: quest is completed
  }

  return Sequencer.ok;
}

function cain (mfRun) { // Dark-f: rewrite rescue cain
  print("ÿc2Starting script: ÿc9 :: Cain");
  const cainStartTick = getTickCount();

  Communication.Questing.cainStartPoint = "none";

  Party.wholeTeamInGame();
  Party.waitSynchro("cain_start_point");

  // Compute cain sequence start point
  const isLeader = Role.isLeader;
  const cainRescued = isLeader && me.getQuest(4, 1);
  const redPortalOpen = isLeader && !cainRescued && me.getQuest(4, 4);
  const scrollItem = isLeader && !cainRescued && !redPortalOpen && me.getItem(524);

  if (cainRescued) {
    Communication.Questing.cainStartPoint = "completion";
  }

  if (isLeader && !cainRescued && !redPortalOpen && !scrollItem) {
    Communication.Questing.cainStartPoint = "scroll";
  }

  if (redPortalOpen || scrollItem) {
    Communication.Questing.cainStartPoint = "tristram";
  }

  if (isLeader) {
    Communication.sendToList(HordeSystem.allTeamProfiles, "cain " + Communication.Questing.cainStartPoint);
  }

  while (!isLeader && Communication.Questing.cainStartPoint === "none") {
    delay(100);
  }

  Party.waitSynchro("cain_ready");

  if (Communication.Questing.cainStartPoint !== "completion") { // Cain isn't rescued yet
    if (me.diff === 0) {
      Travel.travel(0);
    } else {
      if (Role.teleportingChar) {
        Travel.travel(0);
      }
    }

    if (Communication.Questing.cainStartPoint === "scroll") {
      if (!me.inTown) {
        Role.backToTown();
      }

      if (me.diff === 0 ) {
        Pather.useWaypoint(5); // Dark Wood
      } else {
        if (Role.teleportingChar ) {
          Pather.useWaypoint(5); // Dark Wood
          Pather.makePortal();
        } else {
          Town.move("portalspot");

          let waitCount = 0;

          while (!Pather.usePortal(5, null)) {
            delay(250);

            // Check for team members every 5 seconds.
            if (waitCount % 20 == 0) {
              Party.wholeTeamInGame();
            }

            waitCount += 1;
          }
        }
      }

      Party.waitForMembers();
      Precast.doPrecast(true);
      Buff.Bo();

      Pather.teleport = false;

      Pather.moveToPreset(me.area, 1, 738, 0, 0, true, true); // move to tree
      Attack.clear(40); // treehead

      if (Role.isLeader) {
        Quest.getQuestItem(524, 30);
      }

      Pather.moveToPreset(me.area, 1, 738, 0, 0, true, true); // move to tree
      Party.waitForMembers();

      Role.backToTown();

      /*
      scroll1 = me.getItem(524);
      if (scroll1) {
        if (scroll1.location !== 7 && Storage.Stash.CanFit(scroll1)) {
          Storage.Stash.MoveTo(scroll1);
          delay(me.ping + 1);
          me.cancel();
        }
      } */
    }

    if (Role.isLeader) {
      Role.backToTown();

      Town.move(NPC.Akara);
      const leaderAkara = getUnit(1, NPC.Akara);

      if (leaderAkara && leaderAkara.openMenu()) {
        me.cancel();
      }
    }

    /*
    scroll2 = me.getItem(525);
    if (scroll2) {
      if (scroll2.location !== 7 && Storage.Stash.CanFit(scroll2)) {
        Storage.Stash.MoveTo(scroll2);
        delay(me.ping + 1);
        me.cancel();
      }
    } */

    Party.wholeTeamInGame();

    if (Role.teleportingChar) {
      Pather.useWaypoint(4); // stony field
      Pather.makePortal();

      if (me.diff > 0) {
        Pather.teleport = false;
      }

    } else {
      Town.move("portalspot");

      while (!Pather.usePortal(4, null)) {
        delay(250);
      }
    }

    Party.waitForMembers();
    Precast.doPrecast(true);
    Buff.Bo();

    Pather.moveToPreset(me.area, 1, 737, 0, 0, true, true);

    try {
      Attack.clear(15, 0, getLocaleString(2872)); // Rakanishu
    } catch (e) {
      Attack.clear(20);
    }

    Attack.clear(20);

    if (Role.isLeader && !me.getQuest(4, 4) ) { // red portal already open
      const stoneA = getUnit(2, 17);
      const stoneB = getUnit(2, 18);
      const stoneC = getUnit(2, 19);
      const stoneD = getUnit(2, 20);
      const stoneE = getUnit(2, 21);

      for (let i = 0; i < 5; i += 1) {
        Misc.openChest(stoneA);
        Misc.openChest(stoneB);
        Misc.openChest(stoneC);
        Misc.openChest(stoneD);
        Misc.openChest(stoneE);
      }
    }

    if ( me.diff > 0 ) {
      // Dark-f: now only leader finish the next job when Nightmare & Hell
      if (Role.isLeader) {
        Pather.teleport = true;

        for (let j = 0; j < 5; j += 1) {
          if (Pather.usePortal(38)) {
            break;
          }

          delay(1000);
        }

        Pather.moveTo(25175, 5160, 3, false); // Dark-f: close the slave
        const leaderSlave = getUnit(2, 26);
        
        if (!leaderSlave) {
          return Sequencer.fail;
        }
        
        for (let k = 0; k < 5; k += 1) {
          if (getDistance(me, leaderSlave) > 3) {
            Pather.moveToUnit(leaderSlave);
          }
        }

        Misc.openChest(leaderSlave);
        
        if (!Pather.usePortal(null, null)) {
          Town.goToTown();
        }
        
        delay(3000);
      } else { // Dark-f: other team mates goto town
        Role.backToTown();
      }
    } else {
      Party.secureWaitSynchro("enter_tristram");

      // all team
      for (let l = 0; l < 5; l += 1) {
        if (Pather.usePortal(38)) {
          break;
        }

        delay(1000);
      }

      Pather.moveTo(25175, 5160, 3, false); // Dark-f: close the slave
      const slave = getUnit(2, 26);
      
      if (!slave) {
        return Sequencer.fail;
      }
      
      for (let m = 0; m < 10; m += 1) {
        if (getDistance(me, slave) > 3) {
          Pather.moveToUnit(slave);
        }
      }
      
      Party.secureWaitSynchro("free_cain");
      Misc.openChest(slave);

      // Clear tristram
      const xx = [ 25175, 25147, 25149, 25127, 25128, 25150, 25081, 25115];
      const yy = [ 5187, 5201, 5172, 5188, 5144, 5123, 5137, 5070];

      for (let n = 0; n < xx.length; n += 1) {
        Pather.moveTo(xx[n], yy[n], 3, true);
        Party.secureWaitSynchro("clear_trist_" + n);
        Attack.clear(30);
      }

      Role.backToTown();
    }
  }

  Town.move(NPC.Akara);
  const completionAkara = getUnit(1, NPC.Akara);
  
  if (completionAkara && completionAkara.openMenu()) {
    me.cancel();
  }

  Town.move(NPC.Cain);
  const cainUnit = getUnit(1, NPC.Cain);
  
  if (cainUnit && cainUnit.openMenu()) {
    me.cancel();
  }

  print("ÿc7Cain ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - cainStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
