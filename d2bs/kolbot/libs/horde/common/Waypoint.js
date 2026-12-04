/**
 * @filename  Waypoint.js
 * @author    Adpist
 * @desc      Waypoint management & synchro
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

var Waypoint = {
  playersAtWpCount: 0,
  teamWaypoints: [],
  myWaypoints: [],
  waypointsToShare: {},
  waypointsToReceive: [],
  waypointAreas: [
    0x03, 0x04, 0x05, 0x06, 0x1b, 0x1d, 0x20,
    0x23, 0x30, 0x2a, 0x39, 0x2b, 0x2c, 0x34,
    0x4a, 0x2e, 0x4c, 0x4d, 0x4e, 0x4f, 0x50,
    0x51, 0x53, 0x65, 0x6a, 0x6b, 0x6f, 0x70,
    0x71, 0x73, 0x7b, 0x75, 0x76, 0x81
  ],

  init: function () {
    this.playersAtWpCount = 0;
    this.teamWaypoints = [];
    this.myWaypoints = [];
    this.waypointsToShare = {};
    this.waypointsToReceive = [];
  },

  hasWaypoint: function (targetArea) {
    let wpIndex = Pather.wpAreas.indexOf(targetArea);

    if (wpIndex >= 0) {
      return getWaypoint(wpIndex);
    }

    return false;
  },

  clickWP: function (clearPath) { // Move to nearest wp and click it
    const wpIDs = [119, 145, 156, 157, 237, 238, 288, 323, 324, 398, 402, 429, 494, 496, 511, 539];

    if (clearPath === undefined) {
      clearPath = false;
    }

    for (let i = 0; i < wpIDs.length; i += 1) {
      let presetUnit = getPresetUnit(me.area, 2, wpIDs[i]);

      if (presetUnit) {
        print("Going to nearest Waypoint");

        while (getDistance(me.x, me.y, presetUnit.roomx * 5 + presetUnit.x, presetUnit.roomy * 5 + presetUnit.y) > 10) {
          try {
            Pather.moveToPreset(me.area, 2, wpIDs[i], 0, 0, clearPath, false);
          } catch (e) {
            print(e);
          }

          Packet.flash(me.gid);
          delay(me.ping * 2 + 500);
        }

        let wp = getUnit(2, "waypoint");

        if (wp) {
          for (let j = 0; j < 10; j += 1) {
            sendPacket(1, 0x13, 4, wp.type, 4, wp.gid);
            delay(me.ping * 2 + 500);

            if (getUIFlag(0x14)) {
              delay(me.ping > 0 ? me.ping : 50);
              me.cancel();

              break;
            }

            Packet.flash(me.gid);
            delay(me.ping * 2 + 500);

            Pather.moveToUnit(presetUnit, 0, 0, Config.ClearType, clearPath);
          }
        }
      }
    }
  },

  receiveWaypoint: function (index) {
    let townArea;

    print("Receiving Waypoint in area: " + this.waypointAreas[index]);

    if (!me.inTown) {
      // Attempt taking an existing Town Portal back before
      // using the Waypoint (saves walking to the portal spot)
      Pather.usePortal(null, null);
    }

    // Go to the correct Town as determined by the waypointAreas index value
    if (index < 8) {
      townArea = 1;
    } else if (index < 16) {
      townArea = 40;
    } else if (index < 24) {
      townArea = 75;
    } else if (index < 26) {
      townArea = 103;
    } else {
      townArea = 109;
    }

    // Either the attempt to take a Portal back to Town was unsuccessful
    // or the next Waypoint is in a different Act.
    if (me.area !== townArea) {
      Pather.useWaypoint(townArea);
    }

    // Palace Cellar, Level 1 & Arcane Sanctuary both require completion of The Tainted Sun.
    if ((index === 13 || index === 14) && !me.getQuest(11, 0)) {
      let drognan;

      // Try more than once to interact with Drognan.
      while (!drognan || !drognan.openMenu()) {
        Packet.flash(me.gid);

        Town.move("drognan");
        drognan = getUnit(1, "drognan");
        delay(1000);
      }

      if (!me.getQuest(11, 0)) {
        return false;
      }
    }

    // Canyon Of The Magi requires completion of The Summoner.
    if (index === 15 && !me.getQuest(13, 0)) {
      let cain = getUnit(1, "deckard cain");

      if (!cain || !cain.openMenu()) {
        return false;
      }

      if (!me.getQuest(13, 0)) {
        return false;
      }
    }

    // Durance Of Hate Level 2 requires completion of The Blackened Temple.
    if (index === 23 && !me.getQuest(21, 0)) {
      let cain;

      // Try more than once to interact with Deckard Cain.
      while (!cain || !cain.openMenu()) {
        Packet.flash(me.gid);

        Town.move(NPC.Cain);
        cain = getUnit(1, "deckard cain");
        delay(1000);
      }

      if (!me.getQuest(21, 0)) {
        return false; // still can't take the tp, skip this one
      }
    }

    if (index === 33 && !me.getQuest(39, 0)) {
      return false;
    }

    Town.move("portalspot");

    // Wait up to 3 minutes for a Town Portal to the Waypoint.
    for (let j = 0; j < 720; j += 1) {
      if (Pather.usePortal(this.waypointAreas[index], null)) {
        break;
      }

      delay(250);

      // Check for Team Members every 5 seconds.
      if (j % 20 == 0) {
        Party.wholeTeamInGame();
      }
    }

    this.clickWP();

    // tell the giver that we received the waypoint
    if (this.hasWaypoint(this.waypointAreas[index])) {
      Communication.sendToList(HordeSystem.allTeamProfiles, "waypoint received " + index);
    }

    return true;
  },

  announceWaypoints: function () {
    let myWaypointsString = "Have: "; // Does not need to be a global variable.

    // In Expansion, there are 39 waypoints in total (34 that need to be acquired).
    // In Classic, there are 30 waypoints in total (26 that need to be acquired).
    for (let i = 1; i < (me.gametype ? 39 : 30); i += 1) {
      this.myWaypoints.push(getWaypoint(i) ? 1 : 0);

      // Skip town Waypoint
      if (i === 8 || i === 17 || i === 26 || i === 29) {
        i += 1;
      }
    }

    //print("Waypoint.myWaypoints length: " + Waypoint.myWaypoints.length); // Should be 34 in Expansion and 26 in Classic.

    for (let i = 0; i < this.myWaypoints.length; i += 1) {
      myWaypointsString += this.myWaypoints[i];
    }

    Communication.sendToList(HordeSystem.allTeamProfiles, myWaypointsString); // Announce my Waypoint possession values.
  },

  waitWaypointsAnnounced: function () {
    let j = 0;

    // Wait for everyone's Waypoint data to be shared and recorded (excluding my own).
    // This will ensure all verbal communications have been processed before proceeding.
    while (this.teamWaypoints.length !== HordeSystem.teamSize - 1) {
      delay(250);

      // Check for Team Members every 5 seconds.
      if (j % 20 == 0) {
        Party.wholeTeamInGame();
      }

      j += 1;
    }
  },

  buildWaypointsToShare: function () {
    if (Party.hasReachedLevel(6) || HordeSystem.team.rushMode === true) {
      for (let i = 0; i < this.myWaypoints.length; i += 1) { // Loop through the Waypoint.myWaypoints list
        if (i < 8 // Cold Plains through Catacombs Level 2 have no additional requirements
          || (i >= 8 && i <= 15 && Party.lowestAct > 1) // Sewers Level 2 through Canyon of The Magi requires at least Act 2
          || (i >= 16 && i <= 23 && Party.lowestAct > 2) // Spider Forest through Durance of Hate Level 2 requires at least Act 3
          || ((i === 24 || i === 25) && Party.lowestAct > 3) // City of The Damned and River Of Flame require at least Act 4
          || (i >= 26 && i <= 33 && Party.lowestAct > 4) // Frigid Highlands through Worldstone Keep Level 2 requires Act 5
        ) {

          if (this.myWaypoints[i]) { // I have the waypoint
            for (let j = 0; j < this.teamWaypoints.length; j += 1) { // Loop through the list of team members
              if (!Number(this.teamWaypoints[j][i + 1])) { // This team member is missing the waypoint (skip team member's name by using i + 1)
                if (!this.waypointsToShare.hasOwnProperty(i)) { // The Waypoint.waypointAreas index value isn't an element in the share list object yet
                  // Example Waypoint.waypointsToShare = { "15": ["Player1", "Player2", "Player3"] }; Canyon of The Magi needs to be shared with three players
                  this.waypointsToShare[i] = []; // Add the Waypoint.waypointAreas index value to the share list as an element that contains an array
                }

                this.waypointsToShare[i].push(this.teamWaypoints[j][0]); // Add the team member's name to the array to record how many others need to get it from me
              }
            }

          } else { // I don't have the waypoint. Add it to a list of waypoints to receive.
            for (let j = 0; j < this.teamWaypoints.length; j += 1) { // Loop thru the list of Team Members.
              if (Number(this.teamWaypoints[j][i + 1])) { // This Team Member has the Waypoint (skip Team Member's name by using i + 1).
                this.waypointsToReceive.push(i); // Add the Waypoint.waypointAreas index value to the receive list.

                break; // Only need to add to the receive list once
              }
            }
          }
        }
      }
    }
  },

  giveWaypoints: function () {
    let i;

    print("Start sharing Waypoints.");

    for (i in this.waypointsToShare) {
      print("Current Waypoint.waypointsToShare element: " + i);

      while (this.waypointsToReceive.length) {
        print("Waypoint.waypointsToReceive: " + this.waypointsToReceive[0]);

        // Convert Waypoint.waypointsToShare element to a number (it is a string at this point)
        // and compare it to the number in Waypoint.waypointsToReceive[0].
        if (Number(i) < this.waypointsToReceive[0]) {
          // Exit while loop because we need to share a Waypoint before receiving this one
          // (Waypoint.waypointsToShare element is a lower Waypoint.waypointAreas index
          // than the lowest Waypoint.waypointAreas index in the Waypoint.waypointsToReceive array).
          break;
        }

        // Cut the lowest Waypoint.waypointAreas index from the Waypoint.waypointsToReceive array.
        this.receiveWaypoint(this.waypointsToReceive.shift());
      }

      // No Tome of Town Portal.
      if (!me.findItem(518)) {
        if (me.area !== 1) {
          Pather.useWaypoint(1);
        }

        Town.move("akara");

        let akara = getUnit(1, "akara");

        if (akara) {
          akara.startTrade();
          var scroll = akara.getItem(529);
          scroll.buy(); // Buy Scroll of Town Portal from Akara.

          me.cancel();
        }
      }

      // Go to the Waypoint that needs to be given to other players.
      Pather.useWaypoint(this.waypointAreas[i]);

      // A Town Portal at this stage means someone else is already sharing the Waypoint.
      let portal = getUnit(2, 59);

      // Don't share this Waypoint if someone else is already.
      if (!portal) {
        var playerList = this.waypointsToShare[i],
          finishedPlayerCount = HordeSystem.teamSize - playerList.length;

        print("Sharing a Waypoint in area: " + this.waypointAreas[i]);
        print("playerList.length: " + playerList.length + " finishedPlayerCount: " + finishedPlayerCount);

        if (me.findItem(518)) {
          Pather.makePortal();
        } else {
          scroll = me.findItem(529);
          if (scroll) {
            scroll.interact(); // Use a Scroll of Town Portal.
          }
        }

        delay(250);

        if (Pather.usePortal(null, null)) {
          // Wait safely intown
          HordeTown.goToTownWp();
        }

        let wpWaitTime = getTickCount() + 25e3;

        // Wait up to 25 seconds for confirmations, then continue if one is missing.
        for (let j = 0; j < 100 && playerList.length > 0; j += 1) {
          delay(250);

          // Check for Team Members every 5 seconds.
          if (j % 20 == 0) {
            Party.wholeTeamInGame();

            if (!me.inTown) {
              Attack.clear(2); // In case we got jumped, fight back, but don't back to town
            }
          }

          // 25 seconds exceeded, move on with the next waypoint
          if (getTickCount() > wpWaitTime) {
            break;
          }
        }
      }
    }

    print("Done sharing Waypoints. Start receiving Waypoints.");
  },

  /**
   * Remove a profile from the list of waypoint getters as soon as he acknowledged receiving it.
   * @param {string} profile - The profile that we share the waypoint with.
   * @param {number} index - The waypoint to share.
   * @returns {void}
   */
  acknowledgeWaypoint: function (profile, index) {
    let playerList = this.waypointsToShare[index];

    if (!playerList) {
      return;
    }

    for (let i = 0; i < playerList.length; i += 1) {
      if (playerList[i].toLowerCase() === profile.toLowerCase()) {
        playerList.splice(i, 1);

        break;
      }
    }
  },

  receiveWaypoints: function () {
    print("Waypoint.waypointsToReceive.length: " + this.waypointsToReceive.length);

    // Receive any remaining Waypoints.
    while (this.waypointsToReceive.length) {
      print("Waypoint.waypointsToReceive: " + this.waypointsToReceive[0]);

      // Cut the lowest Waypoint.waypointAreas index from the Waypoint.waypointsToReceive array.
      this.receiveWaypoint(this.waypointsToReceive.shift());
    }

    // Did share/receive something.
    if (me.area !== Quest.initialTownArea) {
      Pather.useWaypoint(Quest.initialTownArea); // All done sharing/receiving! Return to original town.

      delay(5000); // Allow the Waypointer Giver a moment to come back to Town.
    }

    print("Done receiving Waypoints.");
  },

  shareWaypoints: function () {
    this.buildWaypointsToShare();
    this.giveWaypoints();
    this.receiveWaypoints();
  }
};
