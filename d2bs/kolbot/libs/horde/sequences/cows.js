/**
 * @filename  cows.js
 * @author    M
 * @desc      Kill cows
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */
function cows_requirements (mfRun) {
  switch (me.gametype) {
  case 0: // classic
    if (!me.getQuest(26, 0)) {
      HordeDebug.logUserError("cows.js", "No access to Cow Level: Haven't completed Act 4 yet");
      return Sequencer.skip;
    }

    break;
  case 1: // expansion
    if (!me.getQuest(40, 0)) {
      HordeDebug.logUserError("cows.js", "No access to Cow Level: Haven't completed Act 5 yet");
      return Sequencer.skip;
    }

    break;
  }

  if (me.getQuest(4, 10)) { // Skip: Cow King dead, or Cain not saved
    return Sequencer.skip;
  }

  if (!me.getQuest(4, 0)) { // Skip: Cain quest incomplete
    return Sequencer.skip;
  }

  return Sequencer.ok;
}

function cows (mfRun) { // SiC-666 TODO: Rewrite this.
  print("ÿc2Starting script: ÿc9 :: Cows");
  const cowsStartTick = getTickCount();

  this.buildCowRooms = function () {
    const indices = [];

    const kingPreset = getPresetUnit(me.area, 1, 773);
    const badRooms = getRoom(kingPreset.roomx * 5 + kingPreset.x, kingPreset.roomy * 5 + kingPreset.y).getNearby();

    for (let i = 0; i < badRooms.length; i += 1) {
      const badRooms2 = badRooms[i].getNearby();

      for (let j = 0; j < badRooms2.length; j += 1) {
        if (indices.indexOf(badRooms2[j].x + "" + badRooms2[j].y) === -1) {
          indices.push(badRooms2[j].x + "" + badRooms2[j].y);
        }
      }
    }

    const finalRooms = [];
    const room = getRoom();

    do {
      if (indices.indexOf(room.x + "" + room.y) === -1) {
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

    let room;

    while (rooms.length > 0) {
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

  this.getLeg = function () {
    if (me.getItem(88)) {
      return me.getItem(88);
    }

    Pather.useWaypoint(4);
    Precast.doPrecast(true);
    Pather.moveToPreset(me.area, 1, 737, 8, 8);

    let portal;

    for (let i = 0; i < 6; i += 1) {
      portal = Pather.getPortal(38);

      if (portal) {
        Pather.usePortal(null, null, portal);

        break;
      }

      delay(500);
    }

    if (!portal) {
      throw new Error("Tristram portal not found");
    }

    Pather.moveTo(25048, 5177);
    const wirt = getUnit(2, 268);

    for (let j = 0; j < 8; j += 1) {
      wirt.interact();
      delay(500);

      const leg = getUnit(4, 88);

      if (leg) {
        Pickit.pickItem(leg);
        Town.goToTown();

        return me.getItem(-1, -1, leg.gid);
      }
    }

    throw new Error("Failed to get the leg");
  };

  this.getTome = function () {
    const myTome = me.findItem("tbk", 0, 3);
    const akara = Town.initNPC("Shop", "buyTome");
    let tome = me.getItem("tbk");

    if (tome) {
      do {
        if (!myTome || tome.gid !== myTome.gid) {
          return copyUnit(tome);
        }
      } while (tome.getNext());
    }

    if (!akara) {
      throw new Error("Failed to buy tome");
    }

    tome = akara.getItem("tbk");

    if (tome && tome.buy()) {
      tome = me.getItem("tbk");

      if (tome) {
        do {
          if (!myTome || tome.gid !== myTome.gid) {
            return copyUnit(tome);
          }
        } while (tome.getNext());
      }
    }

    throw new Error("Failed to buy tome");
  };

  this.openPortal = function (leg, tome) {
    if (!Town.openStash()) {
      throw new Error("Failed to open stash");
    }

    if (!Cubing.emptyCube()) {
      throw new Error("Failed to empty cube");
    }

    if (!Storage.Cube.MoveTo(leg) || !Storage.Cube.MoveTo(tome) || !Cubing.openCube()) {
      throw new Error("Failed to cube leg and tome");
    }

    transmute();
    delay(500);

    for (let i = 0; i < 10; i += 1) {
      if (Pather.getPortal(39)) {
        return true;
      }

      delay(200);
    }

    throw new Error("Portal not found");
  };

  Town.goToTown(1);

  if (Role.teleportingChar) {
    const leg = this.getLeg();
    const tome = this.getTome();
    
    this.openPortal(leg, tome);
    delay(1000);

    Pather.usePortal(39);
    delay(1000);

    Pather.makePortal();
    
  } else {
    Town.move("portalspot");
  }

  while (me.area !== 39) {
    Pather.usePortal(39);
    delay(1000);
  }

  if (me.diff < 2) {
    Pather.teleport = false;
  }

  try {
    Precast.doPrecast(false);
    this.clearCowLevel();
  } catch (e) {
    print(e);
    Town.goToTown(1);
  }

  Pickit.pickItems();

  if (mfRun) {
    Role.backToTown();
  } else {
    Town.goToTown(1);
  }

  Pather.teleport = true;
  
  print("ÿc7Cows ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - cowsStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
