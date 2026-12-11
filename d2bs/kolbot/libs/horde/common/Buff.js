/**
 * @filename  Buff.js
 * @author    Adpist
 * @desc      Buffing: Battle Orders, Antidotes etc.
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

var Buff = {
  boing: 0,
  boed: 0,
  goBo: 0,
  toldBarb: false,
  readyToDrink: 0,

  /* WIP
  boWps: [
    { index: 29, area: 107 },
    { index: 8, area: 35 },
    { index: 0, area: 1 }
  ],
  
  getMyBoWaypoint: function () {
    for (var i = 0; i < this.boWps.length; i++) {
      if (getWaypoint(this.boWps[i].index)) {
        return i;
      }
    }
    
    return this.boWps.length - 1;
  },
  
  teamBo: function () {
    if (HordeSystem.teamSize === 1) {
      return;
    }
    
    if (HordeSystem.boProfile !== "") {
      if (Role.boChar) {
        if (canBo) {
          // Wait for all teammate answers to see if we do bo or skip
        } else {
          // skip bo
        }
      } else {
        //All profiles send to bo profile if they need or not
      }
      
      if (doBo) {
        // All give highest bo location
        // Pick lowest available bo location
        // Go to location
        // Give bo
      }
    }
  }, */

  giveBo: function () {
    print("ÿc2Starting script: ÿc9 :: Battle Orders");
    const start = getTickCount();

    const preArea = me.area;
    let usingWaypoint = true;

    if (Party.lowestAct < 2) {
      usingWaypoint = false;
      Town.goToTown(1);

      // Be sure to enter Blood Moor
      while (me.area === 1) {
        Pather.moveToExit(2, true, false);
        delay(me.ping * 2 + 250);

        Packet.flash(me.gid);
        delay(me.ping * 2 + 250);
      }

    } else {
      // meet in river of flames if act 4 accessbible, catacombs lvl 2 otherwise
      getWaypoint(29) && Party.lowestAct >= 4 ? Pather.useWaypoint(107) : Pather.useWaypoint(35);
    }

    let waypoint;

    if (usingWaypoint) {
      while (!waypoint) {
        waypoint = getUnit(2, "waypoint");
        delay(250);
      }
    }

    Party.waitForMembers();

    if (usingWaypoint) {
      // move off the waypoint
      while (getDistance(me, waypoint) < 5) {
        Pather.walkTo(me.x + rand(5, 15), me.y);
        delay(me.ping * 2 + 500);

        Packet.flash(me.gid);
        delay(me.ping * 2 + 500);
      }
    }

    Role.goToLeader();
    Precast.doPrecast(true);

    for (let i = 0; i < 2; i++) {
      if (this.boed === (HordeSystem.teamSize - 1)) {
        break;
      }

      this.Bo();
      delay(me.ping * 2 + 500);
    }

    Communication.sendToList(HordeSystem.allTeamProfiles, "I'm bored -.-");
    print("Bo-ed");

    if (Party.lowestAct < 2) {
      if (!Pather.moveToExit(1, true)) {
        Town.goToTown();
      }

      Town.move("waypoint");
    } else {
      Pather.useWaypoint(preArea);
    }

    print("ÿc7Battle Orders ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
    return true;
  },

  beBo: function () {
    print("ÿc2Starting script: ÿc9 :: Battle Orders");
    const start = getTickCount();

    const preArea = me.area;
    let usingWaypoint = true;

    if (Party.lowestAct < 2) {
      Town.goToTown(1);
      usingWaypoint = false;

      // Be sure to enter Blood Moor
      while (me.area === 1) {
        Pather.moveToExit(2, true, false);
        delay(me.ping * 2 + 250);

        Packet.flash(me.gid);
        delay(me.ping * 2 + 250);
      }

    } else {
      // meet in river of flames if act 4 accessbible, catacombs lvl 2 otherwise
      getWaypoint(29) && Party.lowestAct >= 4 ? Pather.useWaypoint(107) : Pather.useWaypoint(35);
    }

    let waypoint;

    if (usingWaypoint) {
      while (!waypoint) {
        waypoint = getUnit(2, "waypoint");
        delay(250);
      }
    }

    Party.waitForMembers();

    if (usingWaypoint) {
      // move off the waypoint
      while (getDistance(me, waypoint) < 5) {
        const coord = CollMap.getRandCoordinate(me.x, -5, 5, me.y, -5, 5);

        Pather.moveTo(coord.x, coord.y);
        //Pather.walkTo(me.x + rand(5, 15), me.y);
        delay(me.ping * 2 + 500);

        Packet.flash(me.gid);
        delay(me.ping * 2 + 500);
      }
    }

    let waitCounter = 0;

    while (this.goBo !== 1) {
      delay(250);

      if (!this.toldBarb && me.getState(32) && me.getState(26)) {
        Communication.sendToList(HordeSystem.allTeamProfiles, "I'm Boed!");
        this.toldBarb = true;
      }

      print("Got bo-ed");

      if (waitCounter % 20 == 0) { // Check for Team Members every 5 seconds.
        Party.wholeTeamInGame();
      }

      waitCounter += 1;
    }

    if (Party.lowestAct < 2) {
      if (!Pather.moveToExit(1, true)) {
        Town.goToTown();
      }

      Town.move("waypoint");
    } else {
      Pather.useWaypoint(preArea);
    }

    print("ÿc7Battle Orders ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
    return true;
  },

  selfBo: function () {
    if (Role.boChar) {
      delay(500);

      me.getSkill(138) && Skill.Cast(138, 0); // Shout
      me.getSkill(146) && Skill.Cast(146, 0); // Battle Cry
      me.getSkill(155) && Skill.Cast(155, 0); // Battle Command
      me.getSkill(149) && Skill.Cast(149, 0); // Battle Orders
    }

    return true;
  },

  Bo: function () {
    Role.goToLeader();

    if (Role.boChar) {
      me.getSkill(138) && Skill.Cast(138, 0); // Shout
      me.getSkill(146) && Skill.Cast(146, 0); // Battle Cry
      me.getSkill(155) && Skill.Cast(155, 0); // Battle Command
      me.getSkill(149) && Skill.Cast(149, 0); // Battle Orders
    } else {
      delay(me.ping * 2 + 1000);
    }

    return true;
  },

  initialBo: function () {
    Buff.boing === 1 && !Role.boChar && Buff.beBo();
    Role.boChar && me.charlvl >= 24 && Buff.giveBo();
  },

  /** 
   * Goes to Town, buys three Antidote potions from Akara,
   * drinks them, and returns to Catacombs Level 4.
   */
  prebuffPoisonRes: function () {
    //print("[ÿc:Buff.jsÿc0] Buying Antidote Potions from Akara");

    Town.goToTown(1);
    const akara = Town.initNPC("Shop", "buyAntidotes");

    if (!akara) {
      print("[ÿc:Buff.jsÿc0] Failed to open Akara's shop");
      return false;
    }

    const akaraPots = akara.getItem(514); // 514 = Antidote Potion

    if (!akaraPots) {
      print("[ÿc:Buff.jsÿc0] Cannot find Antidotes. Skipping...");
      me.cancel();

      return false;
    }

    for (let i = 0; i < 3; i++) {
      akaraPots.buy();
    }

    me.cancel();

    Town.move("portalspot");
    Party.waitSynchro("buff_poison", 30000);

    const invPots = me.findItems(514, -1, 3); // 514 = Antidote Potion

    if (invPots.length) {
      for (let i = 0; i < invPots.length; i++) {
        invPots[i].interact();
        delay(me.ping * 2 + 500);
      }
    }

    if (Role.teleportingChar && me.diff > 0) {
      return true;
    } else {
      Pather.usePortal(37, null);
    }

    //print("[ÿc:Buff.jsÿc0] Done buying Antidote Potions from Akara");
    return true;
  },

  raiseSkeletonArmy: function () {
    if (!me.getQuest(1, 0) || (me.diff === 0 /*&& TODO add AND mephisto not done*/)) {
      return;
    }

    const wasTeleporting = Pather.teleport;

    if (getWaypoint(1)) {
      print("[ÿc:Buff.jsÿc0] Raise skeleton army");

      Pather.useWaypoint(3);
      Party.waitForMembers(me.area, 2);

      Precast.doPrecast(true);
      delay(5000);

      Pather.teleport = false;

      Pather.moveToExit(2, true, true);
      Party.waitForMembers(me.area, 8);

      Travel.safeMoveToExit(8, true, true);

      Pather.teleport = wasTeleporting;

      Party.waitForMembers();

      Buff.selfBo();
      Precast.doPrecast(true);

      delay(5000);

      Town.goToTown();
    }
  }
};
