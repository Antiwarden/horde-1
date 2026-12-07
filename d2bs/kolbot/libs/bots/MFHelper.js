/**
 * @filename  MFHelper.js
 * @author    kolton
 * @desc      Help another player kill bosses or clear areas.
 */

function MFHelper () {
  let player, oldCommand = "", command = "";

  function ChatEvent (name, msg) {
    if (!player) {
      const match = ["kill", "clearlevel", "clear", "quit", "cows", "council"];

      if (msg) {
        for (let i = 0; i < match.length; i += 1) {
          if (msg.match(match[i])) {
            player = this.findPlayer(name);

            break;
          }
        }
      }
    }

    if (player && name === player.name) {
      command = msg;
    }
  }

  this.findPlayer = function (name) {
    const partyUnit = getParty();

    if (partyUnit) {
      do {
        if (partyUnit.name !== me.name && partyUnit.name === name) {
          return partyUnit;
        }
      } while (partyUnit.getNext());
    }

    return false;
  };

  this.getPlayerAct = function (partyUnit) {
    if (partyUnit.area > 0 && partyUnit.area <= 39) return 1;
    if (partyUnit.area >= 40 && partyUnit.area <= 74) return 2;
    if (partyUnit.area >= 75 && partyUnit.area <= 102) return 3;
    if (partyUnit.area >= 103 && partyUnit.area <= 108) return 4;
    if (partyUnit.area >= 109) return 5;

    return false;
  };

  this.buildCowRooms = function () {
    const indices = [];

    const kingPreset = getPresetUnit(me.area, 1, 773);
    const badRooms = getRoom(kingPreset.roomx * 5 + kingPreset.x, kingPreset.roomy * 5 + kingPreset.y).getNearby();

    for (let i = 0; i < badRooms.length; i += 1) {
      const badRooms2 = badRooms[i].getNearby();

      for (let j = 0; j < badRooms2.length; j += 1) {
        if (indices.indexOf(badRooms2[j].x.toString() + badRooms2[j].y.toString()) === -1) {
          indices.push(badRooms2[j].x.toString() + badRooms2[j].y.toString());
        }
      }
    }

    const finalRooms = [];
    const room = getRoom();

    do {
      if (indices.indexOf(room.x.toString() + room.y.toString()) === -1) {
        finalRooms.push([room.x * 5 + room.xsize / 2, room.y * 5 + room.ysize / 2]);
      }
    } while (room.getNext());

    return finalRooms;
  };

  this.clearCowLevel = function () {
    const rooms = this.buildCowRooms();
    let myRoom;

    function RoomSort (a, b) {
      return getDistance(myRoom[0], myRoom[1], a[0], a[1]) - getDistance(myRoom[0], myRoom[1], b[0], b[1]);
    }

    while (rooms.length > 0) {
      let room;

      // get the first room + initialize myRoom var
      if (!myRoom) {
        room = getRoom(me.x, me.y);
      }

      if (room) {
        if (room instanceof Array) { // use previous room to calculate distance
          myRoom = [room[0], room[1]];
        } else { // create a new room to calculate distance (first room, done only once)
          myRoom = [room.x * 5 + room.xsize / 2, room.y * 5 + room.ysize / 2];
        }
      }

      rooms.sort(RoomSort);
      room = rooms.shift();

      const result = Pather.getNearestWalkable(room[0], room[1], 10, 2);

      if (result) {
        Pather.moveTo(result[0], result[1], 3);

        if (!Attack.clear(30)) {
          return false;
        }
      }
    }

    return true;
  };

  addEventListener("chatmsg", ChatEvent);

  Town.doChores();
  Town.move("portalspot");

  if (Config.Leader) {
    let attempts = 0;

    for (; attempts < 30; attempts += 1) {
      if (Misc.inMyParty(Config.Leader)) {
        break;
      }

      delay(1000);
    }

    if (attempts === 30) {
      throw new Error("MFHelper: Leader not partied");
    }

    player = this.findPlayer(Config.Leader);
  }

  // START
  MainLoop:
  while (true) {
    if (player) {
      while (!player.area) {
        delay(100);
      }

      const playerAct = this.getPlayerAct(player);

      if (playerAct && playerAct !== me.act) {
        Town.goToTown(playerAct);
        Town.move("portalspot");
      }

      // Finish if leader is in Chaos or Throne
      if ([108, 131].indexOf(player.area) > -1) {
        break;
      }

      if (command !== oldCommand) {
        oldCommand = command;

        if (command.indexOf("kill") > -1) {
          print("ÿc4MFHelperÿc0: Kill");

          let split = command.split("kill ")[1];

          for (let i = 0; i < 5; i += 1) {
            if (Pather.usePortal(player.area, player.name)) {
              break;
            }

            delay(1000);
          }

          if (me.area === player.area) {
            Precast.doPrecast(false);

            try {
              if (!!parseInt(split, 10)) {
                split = parseInt(split, 10);
              }

              Attack.kill(split);
              Pickit.pickItems();
            } catch (killerror) {
              print(killerror);
            }

            delay(1000);

            if (!me.inTown && !Pather.usePortal(null, player.name)) {
              Town.goToTown();
            }

          } else {
            print("Failed to use portal.");
          }

        } else if (command.indexOf("clearlevel") > -1) {
          print("ÿc4MFHelperÿc0: Clear Level");

          for (let i = 0; i < 5; i += 1) {
            if (Pather.usePortal(player.area, player.name)) {
              break;
            }

            delay(1000);
          }

          if (me.area === player.area) {
            Precast.doPrecast(false);
            Attack.clearLevel(Config.ClearType);
            Precast.doPrecast(true);

            if (!Pather.usePortal(null, player.name)) {
              Town.goToTown();
            }
          } else {
            print("Failed to use portal.");
          }

        } else if (command.indexOf("clear") > -1) {
          print("ÿc4MFHelperÿc0: Clear");

          let split = command.split("clear ")[1];

          for (let i = 0; i < 5; i += 1) {
            if (Pather.usePortal(player.area, player.name)) {
              break;
            }

            delay(1000);
          }

          if (me.area === player.area) {
            Precast.doPrecast(false);

            try {
              if (!!parseInt(split, 10)) {
                split = parseInt(split, 10);
              }

              Attack.clear(15, 0, split);
            } catch (killerror2) {
              print(killerror2);
            }

            delay(1000);

            if (!me.inTown && !Pather.usePortal(null, player.name)) {
              Town.goToTown();
            }

          } else {
            print("Failed to use portal.");
          }
          
        } else if (command.indexOf("quit") > -1) {
          break MainLoop;

        } else if (command.indexOf("cows") > -1) {
          print("ÿc4MFHelperÿc0: Clear Cows");

          for (let i = 0; i < 5; i += 1) {
            if (Town.goToTown(1) && Pather.usePortal(39)) {
              break;
            }

            delay(1000);
          }

          if (me.area === 39) {
            Precast.doPrecast(false);

            this.clearCowLevel();
            delay(1000);

            if (!Pather.usePortal(null, player.name)) {
              Town.goToTown();
            }

          } else {
            print("Failed to use portal.");
          }
          
        } else if (command.indexOf("council") > -1) {
          print("ÿc4MFHelperÿc0: Kill Council");

          for (let i = 0; i < 5; i += 1) {
            if (Pather.usePortal(player.area, player.name)) {
              break;
            }

            delay(1000);
          }

          if (me.area === player.area) {
            Precast.doPrecast(false);
            Attack.clearList(Attack.getMob([345, 346, 347], 0, 40));

            if (!Pather.usePortal(null, player.name)) {
              Town.goToTown();
            }
            
          } else {
            print("Failed to use portal.");
          }
        }
      }
    }

    delay(100);
  }

  return true;
}
