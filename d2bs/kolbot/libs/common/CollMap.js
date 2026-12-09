/**
 * @filename  CollMap.js
 * @author    kolton
 * @desc      Manipulate map collision data
 */

var CollMap = new function () {
  this.rooms = [];
  this.maps = [];

  /**
   * Loads and caches the rooms near the specified map coordinates.
   * @param {number} x - Map x-coordinate.
   * @param {number} y - Map y-coordinate.
   * @returns {boolean} Whether room data was available and processing completed.
   */
  this.getNearbyRooms = function (x, y) {
    const room = getRoom(x, y);

    if (!room) {
      return false;
    }

    const rooms = room.getNearby();

    if (!rooms) {
      return false;
    }

    for (let i = 0; i < rooms.length; i += 1) {
      if (this.getRoomIndex(
        rooms[i].x * 5 + rooms[i].xsize / 2,
        rooms[i].y * 5 + rooms[i].ysize / 2,
        true) === undefined
      ) {
        this.addRoom(rooms[i]);
      }
    }

    return true;
  };

  /**
   * Loads and caches the collision map for a room or map coordinate.
   * @param {Room | number} x - Room object or map x-coordinate.
   * @param {number} [y] - Map y-coordinate when x is a coordinate.
   * @returns {boolean} Whether the room collision map was cached.
   */
  this.addRoom = function (x, y) {
    const room = x instanceof Room ? x : getRoom(x, y);

    // Coords are not in the returned room.
    if (arguments.length === 2 && !this.coordsInRoom(x, y, room)) {
      return false;
    }

    let coll;

    if (room) {
      coll = room.getCollision();
    }

    if (coll) {
      this.rooms.push({ x: room.x, y: room.y, xsize: room.xsize, ysize: room.ysize });
      this.maps.push(coll);

      return true;
    }

    return false;
  };

  /**
   * Gets the collision flags at a map coordinate.
   * @param {number} x - Map x-coordinate.
   * @param {number} y - Map y-coordinate.
   * @param {boolean} [cacheOnly] - Whether to avoid loading uncached rooms.
   * @returns {number} Collision flags, or 5 when the collision data is unavailable.
   */
  this.getColl = function (x, y, cacheOnly) {
    const index = this.getRoomIndex(x, y, cacheOnly);

    if (index === undefined) {
      return 5;
    }

    const j = x - this.rooms[index].x * 5;
    const i = y - this.rooms[index].y * 5;

    if (this.maps[index] !== undefined
      && this.maps[index][i] !== undefined
      && this.maps[index][i][j] !== undefined
    ) {
      return this.maps[index][i][j];
    }

    return 5;
  };

  /**
   * Finds the cached room containing a coordinate, optionally loading its room data.
   * @param {number} x - Map x-coordinate.
   * @param {number} y - Map y-coordinate.
   * @param {boolean} [cacheOnly] - Whether to search the cache without loading new rooms.
   * @returns {number | undefined} Room index, or undefined when no matching room is available.
   */
  this.getRoomIndex = function (x, y, cacheOnly) {
    if (this.rooms.length > 25) {
      this.reset();
    }

    let i;

    for (i = 0; i < this.rooms.length; i += 1) {
      if (this.coordsInRoom(x, y, this.rooms[i])) {
        return i;
      }
    }

    if (!cacheOnly && this.addRoom(x, y)) {
      return i;
    }

    return undefined;
  };

  /**
   * Checks whether a map coordinate falls inside a room's bounds.
   * @param {number} x - Map x-coordinate.
   * @param {number} y - Map y-coordinate.
   * @param {Room} room - Room whose bounds to check.
   * @returns {boolean} Whether the coordinate is inside the room.
   */
  this.coordsInRoom = function (x, y, room) {
    if (room
      && x >= room.x * 5
      && x < room.x * 5 + room.xsize
      && y >= room.y * 5
      && y < room.y * 5 + room.ysize
    ) {
      return true;
    }

    return false;
  };

  /**
   * Clears all cached room and collision data.
   * @returns {void}
   */
  this.reset = function () {
    this.rooms = [];
    this.maps = [];
  };

  /**
   * Checks whether a collision bit is present along the line between unitA and unitB.
   * @param {Unit} unitA - First endpoint.
   * @param {Unit} unitB - Second endpoint.
   * @param {number} coll - Collision flag to test (0x1, 0x4).
   * @param {number} [thickness=1] - Width of the line to test around each point.
   * @returns {boolean} Whether the specified collision is present along the path.
   */
  this.checkColl = function (unitA, unitB, coll, thickness) {
    if (thickness === undefined) {
      thickness = 1;
    }

    const angle = Math.atan2(unitA.y - unitB.y, unitA.x - unitB.x);
    const distance = Math.round(getDistance(unitA, unitB));

    for (let i = 1; i < distance; i += 1) {
      const cx = Math.round((Math.cos(angle)) * i + unitB.x);
      const cy = Math.round((Math.sin(angle)) * i + unitB.y);

      for (let j = cx - thickness; j <= cx + thickness; j += 1) { // check thicker line
        for (let k = cy - thickness; k <= cy + thickness; k += 1) {
          if (this.getColl(j, k, false) & coll) {
            return true;
          }
        }
      }
    }

    return false;
  };

  /**
   * Finds a valid teleport destination near the center of a room.
   * Returns `{ x, y, distance }` of a valid point with the lowest distance from the room center.
   * `distance` is from room center, handy for keeping bot from trying to teleport on walls.
   * @param {Room} room - Room to find a destination in.
   * @returns {{x: number, y: number, distance: number} | null} Nearest valid point, or null if none exists.
   * @throws {Error} If no room is provided.
   */
  this.getTelePoint = function (room) {
    if (!room) {
      throw new Error("Invalid room passed to getTelePoint");
    }

    const roomX = room.x * 5;
    const roomY = room.y * 5;

    if (getCollision(room.area, roomX, roomY) & 1) {
      const collision = room.getCollision();
      const aMid = Math.round(collision.length / 2);
      const bMid = Math.round(collision[0].length / 2);
      const validTiles = [];

      for (let a = 0; a < collision.length; a += 1) {
        for (let b = 0; b < collision[a].length; b += 1) {
          if (!(collision[a][b] & 1)) {
            validTiles.push({
              x: roomX + b - bMid,
              y: roomY + a - aMid,
              distance: getDistance(0, 0, a - aMid, b - bMid)
            });
          }
        }
      }

      if (validTiles.length) {
        validTiles.sort(function (a, b) {
          return a.distance - b.distance;
        });

        return validTiles[0];
      }

      return null;
    }

    return {
      x: roomX,
      y: roomY,
      distance: 0
    };
  };

  /**
   * Finds a randomized coordinate within the supplied offsets that is not blocked.
   * @param {number} cX - Center x-coordinate.
   * @param {number} xmin - Minimum random x-offset.
   * @param {number} xmax - Maximum random x-offset.
   * @param {number} cY - Center y-coordinate.
   * @param {number} ymin - Minimum random y-offset.
   * @param {number} ymax - Maximum random y-offset.
   * @param {number} [factor=1] - Multiplier applied to the random offsets.
   * @returns {{x: number, y: number}} Selected coordinate, falling back to the center after repeated blocked results.
   */
  this.getRandCoordinate = function (cX, xmin, xmax, cY, ymin, ymax, factor = 1) {
    // returns randomized {x, y} object with valid coordinates
    let coordX, coordY;
    let retry = 0;

    do {
      if (retry > 30) {
        print("CollMap.getRandCoordinate: Failed to get valid coordinate; restoring coordX, coordY.");
        coordX = cX;
        coordY = cY;

        break;
      }

      coordX = cX + factor * rand(xmin, xmax);
      coordY = cY + factor * rand(ymin, ymax);

      // recalculate if same coordiante
      if (cX === coordX && cY === coordY) {
        coordX = 0;
        continue;
      }

      retry++;
    } while (getCollision(me.area, coordX, coordY) & 1);

    // print("Move " + retry + " from (" + cX + ", " + cY + ") to (" + coordX + ", " + coordY + ")");
    return { x: coordX, y: coordY };
  };
};
