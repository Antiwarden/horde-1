/**
 * @filename  GhostBusters.js
 * @author    kolton
 * @desc      Who you gonna call?
 */

function GhostBusters () {
  this.clearGhosts = function () {
    let room = getRoom();

    if (!room) {
      return false;
    }

    const rooms = [];

    do {
      rooms.push([room.x * 5 + room.xsize / 2, room.y * 5 + room.ysize / 2]);
    } while (room.getNext());

    while (rooms.length > 0) {
      rooms.sort(Sort.points);
      room = rooms.shift();

      const result = Pather.getNearestWalkable(room[0], room[1], 15, 2);

      if (result) {
        Pather.moveTo(result[0], result[1], 3);

        const monList = [];
        const monster = getUnit(1);

        if (monster) {
          do {
            if ([38, 39, 40, 41, 42, 631, 632, 633].indexOf(monster.classid) > -1
              && getDistance(me, monster) <= 30 && Attack.checkMonster(monster)
            ) {
              monList.push(copyUnit(monster));
            }
          } while (monster.getNext());
        }

        if (!Attack.clearList(monList)) {
          return false;
        }
      }
    }

    return true;
  };

  this.cellar = function () {
    Pather.useWaypoint(6); // Black Marsh
    Precast.doPrecast(true);

    for (let i = 20; i <= 25; i += 1) {
      Pather.moveToExit(i, true);
      this.clearGhosts();
    }

    return true;
  };

  this.jail = function () {
    Pather.useWaypoint(32); // Inner Cloister
    Precast.doPrecast(true);

    for (let i = 31; i >= 29; i -= 1) {
      Pather.moveToExit(i, true);
      this.clearGhosts();
    }

    return true;
  };

  this.cathedral = function () {
    Pather.useWaypoint(32); // Inner Cloister
    Precast.doPrecast(true);

    Pather.moveToExit(33, true);
    this.clearGhosts();

    return true;
  };

  this.tombs = function () {
    Pather.useWaypoint(46); // Canyon of the Magi
    Precast.doPrecast(true);

    for (let i = 66; i <= 72; i += 1) {
      Pather.moveToExit(i, true);
      this.clearGhosts();
      Pather.moveToExit(46, true);
    }

    return true;
  };

  this.flayerDungeon = function () {
    Pather.useWaypoint(78); // Flayer Jungle
    Precast.doPrecast(true);

    const areas = [88, 89, 91];

    while (areas.length) {
      Pather.moveToExit(areas.shift(), true);
      this.clearGhosts();
    }

    return true;
  };

  this.crystalinePassage = function () {
    Pather.useWaypoint(113); // Crystaline Passage
    Precast.doPrecast(true);

    this.clearGhosts();
    Pather.moveToExit(114, true); // Frozen River
    this.clearGhosts();

    return true;
  };

  this.glacialTrail = function () {
    Pather.useWaypoint(115); // Glacial Trail
    Precast.doPrecast(true);

    this.clearGhosts();
    Pather.moveToExit(116, true); // Drifter Cavern
    this.clearGhosts();

    return true;
  };

  this.icyCellar = function () {
    Pather.useWaypoint(118); // Glacial Trail
    Precast.doPrecast(true);

    Pather.moveToExit(119, true); // Drifter Cavern
    this.clearGhosts();

    return true;
  };

  const sequence = ["cellar", "jail", "cathedral", "tombs", "flayerDungeon", "crystalinePassage", "glacialTrail", "icyCellar"];

  for (let i = 0; i < sequence.length; i += 1) {
    Town.doChores();

    try {
      this[sequence[i]]();
    } finally {
      Town.goToTown();
    }
  }

  return true;
}
