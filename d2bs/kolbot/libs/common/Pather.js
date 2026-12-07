/**
 * @filename  Pather.js
 * @author    kolton
 * @desc      Handle player movement
 */

/**
 * Actions invoked after the player reaches a path node.
 * @namespace NodeAction
 */
var NodeAction = {
  /**
   * Runs every registered action except this dispatcher.
   * @param {{clearPath?: (boolean | number)}} arg - Options passed to each action.
   * @returns {void}
   */
  go: function (arg) {
    // eslint-disable-next-line prefer-const
    for (let i in this) {
      if (this.hasOwnProperty(i) && typeof this[i] === "function" && i !== "go") {
        this[i](arg);
      }
    }
  },

  /**
   * Clears monsters near the player according to the active path-clearing settings.
   * @param {{clearPath?: (boolean | number)}} arg - Path-clearing options.
   * @returns {void}
   */
  killMonsters: function (arg) {
    if (Config.Countess.KillGhosts && [21, 22, 23, 24, 25].indexOf(me.area) > -1) {
      const monList = Attack.getMob(38, 0, 30);

      if (monList) {
        Attack.clearList(monList);
      }
    }

    if ((typeof Config.ClearPath === "number" || typeof Config.ClearPath === "object") && arg.clearPath === false) {
      switch (typeof Config.ClearPath) {
      case "number":
        Attack.clear(30, Config.ClearPath);

        break;
      case "object":
        if (!Config.ClearPath.hasOwnProperty("Areas")
          || Config.ClearPath.Areas.length === 0
          || Config.ClearPath.Areas.indexOf(me.area) > -1
        ) {
          Attack.clear(Config.ClearPath.Range, Config.ClearPath.Spectype);
        }

        break;
      }
    }

    if (arg.clearPath !== false) {
      Attack.clear(15, typeof arg.clearPath === "number" ? arg.clearPath : 0);
    }
  },

  /**
   * Opens nearby chests when chest opening is enabled.
   * @returns {void}
   */
  popChests: function () {
    if (!!Config.OpenChests) {
      Misc.openChests(Config.OpenChestsRange);
    }
  },

  /**
   * Scans for shrines when shrine scanning is enabled.
   * @returns {void}
   */
  getShrines: function () {
    if (!!Config.ScanShrines && Config.ScanShrines.length > 0) {
      Misc.scanShrines();
    }
  }
};

/**
 * Debug utilities for drawing and querying paths.
 * @namespace PathDebug
 */
var PathDebug = {
  /** @type {Line[]} Lines currently drawn for the path. */
  hooks: [],
  /** @type {boolean} Whether path drawing is enabled. */
  enableHooks: false,

  /**
   * Draws the segments of a path when debug hooks are enabled.
   * @param {{x: number, y: number}[]} path - Ordered path coordinates.
   * @returns {void}
   */
  drawPath: function (path) {
    if (!this.enableHooks) {
      return;
    }

    this.removeHooks();

    if (path.length < 2) {
      return;
    }

    for (let i = 0; i < path.length - 1; i += 1) {
      this.hooks.push(new Line(path[i].x, path[i].y, path[i + 1].x, path[i + 1].y, 0x84, true));
    }
  },

  /**
   * Removes all debug lines currently drawn for a path.
   * @returns {void}
   */
  removeHooks: function () {
    for (let i = 0; i < this.hooks.length; i += 1) {
      this.hooks[i].remove();
    }

    this.hooks = [];
  },

  /**
   * Checks whether a set of coordinates is within five units of any path point.
   * @param {{x: number, y: number}[]} path - Path coordinates to inspect.
   * @param {number} x - x-coordinate to test.
   * @param {number} y - y-coordinate to test.
   * @returns {boolean} Whether the coordinate is near the path.
   */
  coordsInPath: function (path, x, y) {
    for (let i = 0; i < path.length; i += 1) {
      if (getDistance(x, y, path[i].x, path[i].y) < 5) {
        return true;
      }
    }

    return false;
  }
};

/**
 * Handles movement, path traversal, area transitions, and waypoint navigation.
 * @namespace Pather
 */
var Pather = {
  /** @type {boolean} Whether teleport is available for movement. */
  teleport: true,
  /** @type {number} Maximum walking distance used when building paths. */
  walkDistance: 5,
  /** @type {number} Maximum teleport distance used when building paths. */
  teleDistance: 40,
  /** @type {number[]} UI flags that interrupt pathing and should be cancelled. */
  cancelFlags: [0x01, 0x02, 0x04, 0x08, 0x14, 0x16, 0x0c, 0x0f, 0x17, 0x19, 0x1A],
  /** @type {number[]} Area IDs that contain waypoints. */
  wpAreas: [1, 3, 4, 5, 6, 27, 29, 32, 35, 40, 48, 42, 57, 43, 44, 52, 74, 46, 75, 76, 77, 78, 79, 80, 81, 83, 101, 103, 106, 107, 109, 111, 112, 113, 115, 123, 117, 118, 129], // eslint-disable-line @stylistic/max-len
  /** @type {boolean} Prevents recursive path-node actions. */
  recursion: true,

  /**
   * Determines whether the player can currently teleport.
   * @returns {boolean} Whether teleport can be used.
   */
  useTeleport: function () {
    return this.teleport
      && !me.getState(139)
      && !me.getState(140)
      && !me.inTown && ((me.classid === 1 && me.getSkill(54, 1)) || me.getStat(97, 54));
  },

  /**
   * Moves the player to a set of coordinates by following a generated path.
   * @param {number} x - Destination x-coordinate.
   * @param {number} y - Destination y-coordinate.
   * @param {number} [retry=3] - Maximum failed movement attempts before stopping.
   * @param {boolean | number} [clearPath=false] - Whether, or which monsters, to clear along the path.
   * @param {boolean} [pop=false] - Whether to omit the final path node.
   * @returns {boolean} - Whether the destination was reached.
   * @throws {Error} If coordinates are invalid or a path cannot be generated.
   */
  moveTo: function (x, y, retry, clearPath, pop) {
    if (me.dead) { // Abort if dead
      return false;
    }

    for (let i = 0; i < this.cancelFlags.length; i += 1) {
      if (getUIFlag(this.cancelFlags[i])) {
        me.cancel();
      }
    }

    if (getDistance(me, x, y) < 2) {
      return true;
    }

    if (x === undefined || y === undefined) {
      throw new Error("moveTo: Function must be called with at least 2 arguments.");
    }

    if (typeof x !== "number" || typeof y !== "number") {
      throw new Error("moveTo: Coords must be numbers");
    }

    if (retry === undefined) {
      retry = 3;
    }

    if (clearPath === undefined) {
      clearPath = false;
    }

    if (pop === undefined) {
      pop = false;
    }

    const useTeleport = this.useTeleport();

    // Disabling getPath optimizations, they are causing desync -- noah
    // Teleport without calling getPath if the spot is close enough
    /*
    if (useTeleport && getDistance(me, x, y) <= this.teleDistance) {
      //Misc.townCheck();

      return this.teleportTo(x, y);
    }

    // Walk without calling getPath if the spot is close enough
    if (!useTeleport && (getDistance(me, x, y) <= 5 || (getDistance(me, x, y) <= 25 && !CollMap.checkColl(me, {x: x, y: y}, 0x1)))) {
      return this.walkTo(x, y);
    } */

    let path = getPath(
      me.area, x, y, me.x, me.y,
      useTeleport ? 1 : 0,
      useTeleport ? ([62, 63, 64].indexOf(me.area) > -1 ? 30 : this.teleDistance) : this.walkDistance
    );

    if (!path) {
      throw new Error("moveTo: Failed to generate path.");
    }

    path.reverse();

    if (pop) {
      path.pop();
    }

    PathDebug.drawPath(path);

    if (useTeleport && Config.TeleSwitch && path.length > 5) {
      Attack.weaponSwitch(Attack.getPrimarySlot() ^ 1);
    }

    let node = { x: x, y: y };
    let fail = 0;

    while (path.length > 0) {
      if (me.dead) { // Abort if dead
        return false;
      }

      for (let i = 0; i < this.cancelFlags.length; i += 1) {
        if (getUIFlag(this.cancelFlags[i])) {
          me.cancel();
        }
      }

      node = path.shift();

      /**
       * Right now getPath's first node is our own position so it's not necessary to take it into account.
       * This will be removed if getPath changes.
       */
      let cleared = false;

      if (getDistance(me, node) > 2) {
        // Make life in Maggot Lair easier
        if ([62, 63, 64].indexOf(me.area) > -1) {
          const adjustedNode = this.getNearestWalkable(node.x, node.y, 15, 3, 0x1 | 0x4 | 0x800 | 0x1000);

          if (adjustedNode) {
            node.x = adjustedNode[0];
            node.y = adjustedNode[1];
          }
        }

        if (useTeleport
          ? this.teleportTo(node.x, node.y)
          : this.walkTo(node.x, node.y, (fail > 0 || me.inTown) ? 2 : 4)
        ) {
          if (!me.inTown) {
            if (this.recursion) {
              this.recursion = false;

              NodeAction.go({ clearPath: clearPath });

              if (getDistance(me, node.x, node.y) > 5) {
                this.moveTo(node.x, node.y);
              }

              this.recursion = true;
            }

            Misc.townCheck();
          }

        } else {
          if (fail > 0 && !useTeleport && !me.inTown) {
            // Don't go berserk on longer paths
            if (!cleared) {
              Attack.clear(5);
              Misc.openChests(5, true);
              cleared = true;
            }

            if (fail > 1 && me.getSkill(143, 1)) {
              Skill.cast(143, 0, node.x, node.y);
            }
          }

          // Reduce node distance in new path
          path = getPath(
            me.area, x, y, me.x, me.y,
            useTeleport ? 1 : 0,
            useTeleport ? rand(25, 35) : rand(10, 15)
          );

          fail += 1;

          if (!path) {
            throw new Error("moveTo: Failed to generate path.");
          }

          path.reverse();
          PathDebug.drawPath(path);

          if (pop) {
            path.pop();
          }

          print("[ÿc:Pather.jsÿc0] move retry " + fail);

          if (fail > 0) {
            Packet.flash(me.gid);

            if (fail >= retry) {
              break;
            }
          }
        }
      }

      delay(5);
    }

    if (useTeleport && Config.TeleSwitch) {
      Attack.weaponSwitch(Attack.getPrimarySlot());
    }

    PathDebug.removeHooks();

    return getDistance(me, node.x, node.y) < 5;
  },

  /**
   * Teleports toward a set of coordinates and waits for the player to arrive.
   * @param {number} x - Destination x-coordinate.
   * @param {number} y - Destination y-coordinate.
   * @param {number} [maxRange=5] - Maximum distance from the destination to count as success.
   * @returns {boolean} Whether the player reached the destination range.
   */
  teleportTo: function (x, y, maxRange) {
    if (maxRange === undefined) {
      maxRange = 5;
    }

    MainLoop:
    for (let i = 0; i < 3; i += 1) {
      if (Config.PacketCasting) {
        Skill.setSkill(54, 0);
        Packet.castSkill(0, x, y);
      } else {
        Skill.cast(54, 0, x, y);
      }

      const tick = getTickCount();

      while (getTickCount() - tick < Math.max(500, me.ping * 2 + 200)) {
        if (getDistance(me.x, me.y, x, y) < maxRange) {
          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Walks toward a coordinate until the player is within the requested distance.
   * @param {number} x - Destination x-coordinate.
   * @param {number} y - Destination y-coordinate.
   * @param {number} [minDist] - Minimum distance; defaults to 2 in town and 4 elsewhere.
   * @returns {boolean} Whether the player reached the destination range.
   */
  walkTo: function (x, y, minDist) {
    while (!me.gameReady) {
      delay(100);
    }

    if (minDist === undefined) {
      minDist = me.inTown ? 2 : 4;
    }

    // Stamina handler and Charge
    if (!me.inTown && !me.dead) {
      if (me.runwalk === 1 && me.stamina / me.staminamax * 100 <= 20) {
        me.runwalk = 0;
      }

      if (me.runwalk === 0 && me.stamina / me.staminamax * 100 >= 50) {
        me.runwalk = 1;
      }

      if (Config.Charge
        && me.classid === 3
        && me.mp >= 9
        && getDistance(me.x, me.y, x, y) > 8
        && Skill.setSkill(107, 1)
      ) {
        if (Config.Vigor) {
          Skill.setSkill(115, 0);
        }

        Misc.click(0, 1, x, y);

        while (me.mode !== 1 && me.mode !== 5 && !me.dead) {
          delay(40);
        }
      }
    }

    if (me.inTown && me.runwalk === 0) {
      me.runwalk = 1;
    }

    let nFail = 0;
    let attemptCount = 0;

    while (getDistance(me.x, me.y, x, y) > minDist && !me.dead) {
      if (me.classid === 3 && Config.Vigor) {
        Skill.setSkill(115, 0);
      }

      if (this.openDoors(x, y) && getDistance(me.x, me.y, x, y) <= minDist) {
        return true;
      }

      Misc.click(0, 0, x, y);
      attemptCount += 1;

      const nTimer = getTickCount();

      ModeLoop:
      while (me.mode !== 2 && me.mode !== 3 && me.mode !== 6) {
        if (me.dead) {
          return false;
        }

        if ((getTickCount() - nTimer) > 500) {
          nFail += 1;

          if (nFail >= 3) {
            return false;
          }

          const angle = Math.atan2(me.y - y, me.x - x);
          const angles = [Math.PI / 2, -Math.PI / 2];

          for (let i = 0; i < angles.length; i += 1) {
            // TODO: might need rework into getnearestwalkable
            const whereToClick = {
              x: Math.round(Math.cos(angle + angles[i]) * 5 + me.x),
              y: Math.round(Math.sin(angle + angles[i]) * 5 + me.y)
            };

            if (Attack.validSpot(whereToClick.x, whereToClick.y)) {
              Misc.click(0, 0, whereToClick.x, whereToClick.y);

              const tick = getTickCount();

              while (getDistance(me, whereToClick) > 2 && getTickCount() - tick < 1000) {
                delay(40);
              }

              break;
            }
          }

          break ModeLoop;
        }

        delay(10);
      }

      // Wait until we're done walking - idle or dead
      while (getDistance(me.x, me.y, x, y) > minDist && me.mode !== 1 && me.mode !== 5 && !me.dead) {
        delay(10);
      }

      if (attemptCount >= 3) {
        return false;
      }
    }

    return !me.dead && getDistance(me.x, me.y, x, y) <= minDist;
  },

  /**
   * Attempts to open a nearby regular door.
   * @param {number} x - The x-oordinate near the door.
   * @param {number} y - The y-coordinate near the door.
   * @returns {boolean} Whether a door was opened.
   */
  openDoors: function (x, y) {
    if (me.inTown) {
      return false;
    }

    // Regular doors
    const door = getUnit(2, "door", 0);

    if (door) {
      do {
        if ((getDistance(door, x, y) < 4 && getDistance(me, door) < 9) || getDistance(me, door) < 4) {
          for (let i = 0; i < 3; i += 1) {
            Misc.click(0, 0, door);
            //door.interact();

            const tick = getTickCount();

            while (getTickCount() - tick < 1000) {
              if (door.mode === 2) {
                me.overhead("Opened a door!");

                return true;
              }

              delay(10);
            }
          }
        }
      } while (door.getNext());
    }

    // DO: Monsta doors (Barricaded)

    return false;
  },

  /**
   * Moves to a unit, accounting for its current position and optional offsets.
   * @param {Unit | PresetUnit} unit - Target unit.
   * @param {number} [offX=0] - Horizontal offset from the unit.
   * @param {number} [offY=0] - Vertical offset from the unit.
   * @param {boolean | number} [clearPath=false] - Whether, or which monsters, to clear along the path.
   * @param {boolean} [pop=false] - Whether to omit the final path node.
   * @returns {boolean} Whether the movement reached the requested position.
   * @throws {Error} If the target does not have valid coordinates.
   */
  moveToUnit: function (unit, offX, offY, clearPath, pop) {
    const useTeleport = this.useTeleport();

    if (offX === undefined) {
      offX = 0;
    }

    if (offY === undefined) {
      offY = 0;
    }

    if (clearPath === undefined) {
      clearPath = false;
    }

    if (pop === undefined) {
      pop = false;
    }

    if (!unit || !unit.hasOwnProperty("x") || !unit.hasOwnProperty("y")) {
      throw new Error("moveToUnit: Invalid unit.");
    }

    if (unit instanceof PresetUnit) {
      return this.moveTo(unit.roomx * 5 + unit.x + offX, unit.roomy * 5 + unit.y + offY, 3, clearPath);
    }

    if (!useTeleport) {
      // The unit will most likely be moving so call the first walk with 'pop' parameter
      this.moveTo(unit.x + offX, unit.y + offY, 0, clearPath, true);
    }

    return this.moveTo(
      unit.x + offX,
      unit.y + offY,
      useTeleport && unit.type && unit.type === 1 ? 3 : 0,
      clearPath,
      pop
    );
  },

  /**
   * Moves to a preset unit in an area.
   * @param {number} area - Area containing the preset.
   * @param {number} unitType - Preset unit type.
   * @param {number | string} unitId - Preset unit ID.
   * @param {number} [offX=0] - Horizontal offset from the preset.
   * @param {number} [offY=0] - Vertical offset from the preset.
   * @param {boolean | number} [clearPath=false] - Whether, or which monsters, to clear along the path.
   * @param {boolean} [pop=false] - Whether to omit the final path node.
   * @returns {boolean} Whether the movement reached the requested position.
   * @throws {Error} If required parameters are missing or the preset cannot be found.
   */
  moveToPreset: function (area, unitType, unitId, offX, offY, clearPath, pop) {
    if (area === undefined || unitType === undefined || unitId === undefined) {
      throw new Error("moveToPreset: Invalid parameters.");
    }

    if (offX === undefined) {
      offX = 0;
    }

    if (offY === undefined) {
      offY = 0;
    }

    if (clearPath === undefined) {
      clearPath = false;
    }

    if (pop === undefined) {
      pop = false;
    }

    const presetUnit = getPresetUnit(area, unitType, unitId);

    if (!presetUnit) {
      throw new Error("moveToPreset: Couldn't find preset unit - id " + unitId);
    }

    return this.moveTo(
      presetUnit.roomx * 5 + presetUnit.x + offX,
      presetUnit.roomy * 5 + presetUnit.y + offY,
      3,
      clearPath,
      pop
    );
  },

  /**
   * Moves to exits leading to one or more target areas and optionally traverses them.
   * @param {number | number[]} targetArea - Destination area ID or ordered area IDs.
   * @param {boolean} use - Whether to enter the destination area.
   * @param {boolean | number} [clearPath] - Whether, or which monsters, to clear along the path.
   * @returns {boolean} Whether the requested exit traversal succeeded.
   * @throws {Error} If the current area cannot be retrieved.
   */
  moveToExit: function (targetArea, use, clearPath) {
    //print("[ÿc2Start moveToExitÿc0] :: Start moveToExit");

    const areas = targetArea instanceof Array ? targetArea : [targetArea];

    print("[ÿc8moveToExitÿc0] :: " + Pather.getAreaName(me.area) + " ÿc8 --> ÿc0" + Pather.getAreaName(targetArea));

    for (let i = 0; i < areas.length; i++) {
      const area = getArea();

      if (!area) {
        throw new Error("moveToExit: error in getArea()");
      }

      const exits = area.exits;

      if (!exits || !exits.length) {
        return false;
      }

      for (let j = 0; j < exits.length; j++) {
        const currExit = {
          x: exits[j].x,
          y: exits[j].y,
          type: exits[j].type,
          target: exits[j].target,
          tileid: exits[j].tileid
        };

        if (currExit.target === areas[i]) {
          const dest = this.getNearestWalkable(currExit.x, currExit.y, 5, 1);

          if (!dest) {
            return false;
          }

          if (!this.moveTo(dest[0], dest[1], 3, clearPath)) {
            return false;
          }

          /*
            i < areas.length - 1 is for crossing multiple areas.
            In that case we must use the exit before the last area.
          */
          if (use || i < areas.length - 1) {
            switch (currExit.type) {
            case 1: // Walk through
              const targetRoom = this.getNearestRoom(areas[i]);

              if (targetRoom) {
                this.moveTo(targetRoom[0], targetRoom[1]);
              } else {
                // Might need adjustments
                return false;
              }

              break;
            case 2: // Stairs
              if (!this.openExit(areas[i]) && !this.useUnit(5, currExit.tileid, areas[i])) {
                return false;
              }

              break;
            }
          }

          break;
        }
      }
    }

    //print("[ÿc1End moveToExitÿc0] :: moveToExit done");

    if (use) {
      return typeof targetArea === "object" ? me.area === targetArea[targetArea.length - 1] : me.area === targetArea;
    }

    return true;
  },

  /**
   * Finds the room in an area nearest to the player and returns a walkable point in it.
   * @param {number} area - Area ID to search.
   * @returns {number[] | false} Walkable coordinates, or false if no room is available.
   */
  getNearestRoom: function (area) {
    let room;

    for (let i = 0; i < 5; i += 1) {
      room = getRoom(area);

      if (room) {
        break;
      }

      delay(200);
    }

    if (!room) {
      return false;
    }

    let x, y;
    let minDist = 10000;

    do {
      const dist = getDistance(me, room.x * 5 + room.xsize / 2, room.y * 5 + room.ysize / 2);

      if (dist < minDist) {
        x = room.x * 5 + room.xsize / 2;
        y = room.y * 5 + room.ysize / 2;
        minDist = dist;
      }
    } while (room.getNext());

    room = getRoom(area, x, y);

    if (room) {
      CollMap.addRoom(room);

      return this.getNearestWalkable(x, y, 20, 4);
    }

    return [x, y];
  },

  /**
   * Uses the appropriate unit or stairs to open a special area exit.
   * @param {number} targetArea - Destination area ID.
   * @returns {boolean} Whether an exit was used.
   */
  openExit: function (targetArea) {
    switch (targetArea) {
    case 47:
      if (me.area === 40 && getDistance(me, 5218, 5180) < 20) {
        break;
      }
    case 65:
      return this.useUnit(2, 74, targetArea);
    case 93:
      return this.useUnit(2, 366, targetArea);
    case 94:
    case 95:
    case 96:
    case 97:
    case 98:
    case 99:
      return this.useUnit(2, "stair", targetArea);
    case 100:
      if (me.area === 101) {
        break;
      }

      return this.useUnit(2, 386, targetArea);
    case 128:
      if (me.area === 129) {
        break;
      }

      return this.useUnit(2, 547, targetArea);
    }

    return false;
  },

  /**
   * Opens a unit, retrying interaction when necessary.
   * @param {number} type - Unit type.
   * @param {number | string} id - Unit ID.
   * @returns {boolean} Whether the unit opened.
   * @throws {Error} If the unit cannot be found.
   */
  openUnit: function (type, id) {
    let unit;

    for (let i = 0; i < 5; i += 1) {
      unit = getUnit(type, id);

      if (unit) {
        break;
      }

      delay(200);
    }

    if (!unit) {
      throw new Error("openUnit: Unit not found. ID: " + unit);
    }

    if (unit.mode != 0) {
      return true;
    }

    for (let i = 0; i < 3; i += 1) {
      if (getDistance(me, unit) > 5) {
        this.moveToUnit(unit);
      }

      delay(300);
      sendPacket(1, 0x13, 4, unit.type, 4, unit.gid);

      const tick = getTickCount();

      while (getTickCount() - tick < 1500) {
        if (unit.mode != 0) {
          delay(100);

          return true;
        }

        delay(10);
      }

      const coord = CollMap.getRandCoordinate(me.x, -1, 1, me.y, -1, 1, 3);
      this.moveTo(coord.x, coord.y);
    }

    return false;
  },

  /**
   * Interacts with a unit to move to its destination area.
   * @param {number} type - Unit type.
   * @param {number | string} id - Unit ID.
   * @param {number} [targetArea] - Expected destination area ID.
   * @returns {boolean} Whether the expected area transition occurred.
   * @throws {Error} If the unit is not found or a required quest is incomplete.
   */
  useUnit: function (type, id, targetArea) {
    const preArea = me.area;

    let unit;
    
    for (let i = 0; i < 5; i += 1) {
      unit = getUnit(type, id);

      if (unit) {
        break;
      }

      delay(200);
    }

    if (!unit) {
      throw new Error("useUnit: Unit not found. ID: " + id);
    }

    for (let i = 0; i < 3; i += 1) {
      if (getDistance(me, unit) > 5) {
        this.moveToUnit(unit);
      }

      if (type === 2 && unit.mode === 0) {
        if ((me.area === 83 && targetArea === 100 && me.getQuest(21, 0) !== 1)
          || (me.area === 120 && targetArea === 128 && me.getQuest(39, 0) !== 1)
        ) {
          throw new Error("useUnit: Incomplete quest.");
        }

        if (me.area === 92) {
          this.openUnit(2, 367);
        } else {
          this.openUnit(2, id);
        }
      }

      delay(300);

      if (type === 5) {
        Misc.click(0, 0, unit);
      } else {
        sendPacket(1, 0x13, 4, unit.type, 4, unit.gid);
      }

      const tick = getTickCount();

      while (getTickCount() - tick < 3000) {
        if ((!targetArea && me.area !== preArea) || me.area === targetArea) {
          delay(100);

          return true;
        }

        delay(10);
      }

      const coord = CollMap.getRandCoordinate(me.x, -1, 1, me.y, -1, 1, 3);
      this.moveTo(coord.x, coord.y);
    }

    return targetArea ? me.area === targetArea : me.area !== preArea;
  },

  /**
   * Uses a waypoint to travel to an area.
   * @param {number | string | null} targetArea - Destination area, "random", or null to close the menu.
   * @param {boolean} [check] - Whether to force opening and checking the waypoint menu.
   * @returns {boolean} Whether waypoint travel succeeded.
   * @throws {Error} If the target is invalid or travel fails.
   */
  useWaypoint: function useWaypoint (targetArea, check) {
    switch (targetArea) {
    case undefined:
      throw new Error("useWaypoint: Invalid targetArea parameter: " + targetArea);
    case null:
    case "random":
      check = true;

      break;
    default:
      if (typeof targetArea !== "number") {
        throw new Error("useWaypoint: Invalid targetArea parameter");
      }

      if (this.wpAreas.indexOf(targetArea) < 0) {
        throw new Error("useWaypoint: Invalid area");
      }

      break;
    }

    if (targetArea != null && targetArea !== me.area) {
      print("[ÿc8useWaypointÿc0] :: " + Pather.getAreaName(me.area) + " ÿc8-->ÿc0 " + Pather.getAreaName(targetArea));
    }

    for (let i = 0; i < 12; i += 1) {
      if (me.area === targetArea || me.dead) {
        break;
      }

      if (me.inTown) {
        const npc = getUnit(1, NPC.Warriv);

        if (me.area === 40 && npc && getDistance(me, npc) < 50) {
          if (npc && npc.openMenu()) {
            Misc.useMenu(0x0D37);

            if (!Misc.poll(function () {
              return me.area === 1;
            }, 2000, 100)) {
              throw new Error("Failed to go to act 1 using Warriv");
            }
          }
        }

        Town.move("waypoint");
      }

      const wp = getUnit(2, "waypoint");

      if (wp && wp.area === me.area) {
        if (!me.inTown && getDistance(me, wp) > 7) {
          this.moveToUnit(wp);
        }

        let tick;

        if (check || Config.WaypointMenu) {
          if (getDistance(me, wp) > 5) {
            this.moveToUnit(wp);
          }

          Misc.click(0, 0, wp);

          tick = getTickCount();

          while (getTickCount() - tick < Math.max(Math.round((i + 1) * 1000 / (i / 5 + 1)), me.ping * 2)) {
            if (getUIFlag(0x14)) { // Waypoint screen is open
              delay(500);

              switch (targetArea) {
              case "random":
                while (true) {
                  targetArea = this.wpAreas[rand(0, this.wpAreas.length - 1)];

                  // get a valid wp, avoid towns
                  if ([1, 40, 75, 103, 109].indexOf(targetArea) === -1
                    && getWaypoint(this.wpAreas.indexOf(targetArea))
                  ) {
                    break;
                  }

                  delay(5);
                }

                break;
              case null:
                me.cancel();

                return true;
              }

              if (!getWaypoint(this.wpAreas.indexOf(targetArea))) {
                me.cancel();
                me.overhead("Trying to get the waypoint");

                if (this.getWP(targetArea)) {
                  return true;
                }

                throw new Error("Pather.useWaypoint: Failed to go to waypoint");
              }

              break;
            }

            delay(10);
          }

          if (!getUIFlag(0x14)) {
            print("[ÿc:Pather.jsÿc0] waypoint retry " + (i + 1));

            const retry = Math.min(i + 1, 5);
            const coord = CollMap.getRandCoordinate(me.x, -5 * retry, 5 * retry, me.y, -5 * retry, 5 * retry);
            this.moveTo(coord.x, coord.y);
            delay(200 + me.ping);

            Packet.flash(me.gid);

            continue;
          }
        }

        if (!check || getUIFlag(0x14)) {
          delay(200);
          wp.interact(targetArea);

          tick = getTickCount();

          while (getTickCount() - tick < Math.max(Math.round((i + 1) * 1000 / (i / 5 + 1)), me.ping * 2)) {
            if (me.area === targetArea) {
              delay(100);

              return true;
            }

            delay(10);
          }

          me.cancel(); // In case lag causes the wp menu to stay open
        }

        Packet.flash(me.gid);

        if (i > 1) { // Activate check if we fail direct interact twice
          check = true;
        }

      } else {
        Packet.flash(me.gid);
      }

      delay(200 + me.ping);
    }

    if (me.area === targetArea) {
      return true;
    }

    throw new Error("useWaypoint: Failed to use waypoint");
  },

  /**
   * Creates a town portal and optionally enters it.
   * @param {boolean} [use] - Whether to enter the newly created portal.
   * @returns {Unit | boolean} The portal unit when not entering it, otherwise the operation status.
   * @throws {Error} If no portal tome or scrolls are available.
   */
  makePortal: function (use) {
    if (me.inTown) {
      return true;
    }

    for (let i = 0; i < 5; i += 1) {
      if (me.dead) {
        break;
      }

      const tpTome = me.findItem("tbk", 0, 3);

      if (!tpTome) {
        throw new Error("makePortal: No TP tomes.");
      }

      if (!tpTome.getStat(70)) {
        throw new Error("makePortal: No scrolls.");
      }

      const oldPortal = getUnit(2, "portal");
      let oldGid;

      if (oldPortal) {
        do {
          if (oldPortal.getParent() === me.name) {
            oldGid = oldPortal.gid;

            break;
          }
        } while (oldPortal.getNext());
      }

      tpTome.interact();

      const tick = getTickCount();

      MainLoop:
      while (getTickCount() - tick < Math.max(500 + i * 100, me.ping * 2 + 100)) {
        const portal = getUnit(2, "portal");

        if (portal) {
          do {
            if (portal.getParent() === me.name && portal.gid !== oldGid) {
              if (use) {
                if (this.usePortal(null, null, copyUnit(portal))) {
                  return true;
                }

                break MainLoop; // don't spam usePortal
              } else {
                return copyUnit(portal);
              }
            }
          } while (portal.getNext());
        }

        delay(10);
      }

      Packet.flash(me.gid);
    }

    return false;
  },

  /**
   * Enters a portal matching the requested destination and owner.
   * @param {number | null} [targetArea] - Destination area ID, or null for any destination.
   * @param {string | null} [owner] - Portal owner, null for a party portal, or undefined for a red portal.
   * @param {Unit} [unit] - Specific portal unit to use.
   * @returns {boolean} Whether the expected area transition occurred.
   */
  usePortal: function (targetArea, owner, unit) {
    if (targetArea && me.area === targetArea) {
      return true;
    }

    me.cancel();

    const preArea = me.area;

    for (let i = 0; i < 10; i += 1) {
      if (me.dead) {
        break;
      }

      if (i > 0 && owner && me.inTown) {
        Town.move("portalspot");
      }

      const portal = unit ? copyUnit(unit) : this.getPortal(targetArea, owner);

      if (portal) {
        if (portal.area === me.area) {
          if (getDistance(me, portal) > 5) {
            this.moveToUnit(portal);
          }

          if (i < 2) {
            sendPacket(1, 0x13, 4, 0x2, 4, portal.gid);
          } else {
            Misc.click(0, 0, portal);
          }
        }

        let tick;

        if (portal.classid === 298 && portal.mode !== 2) { // Portal to/from Arcane
          Misc.click(0, 0, portal);

          tick = getTickCount();

          while (getTickCount() - tick < 2000) {
            if (portal.mode === 2 || me.area === 74) {
              break;
            }

            delay(10);
          }
        }

        tick = getTickCount();

        while (getTickCount() - tick < Math.max(Math.round((i + 1) * 1000 / (i / 5 + 1)), me.ping * 2)) {
          if (me.area !== preArea) {
            delay(100);

            return true;
          }

          delay(10);
        }

        if (i > 1) {
          Packet.flash(me.gid);
        }
      } else {
        Packet.flash(me.gid);
      }

      delay(200 + me.ping);
    }

    return targetArea ? me.area === targetArea : me.area !== preArea;
  },

  /**
   * Finds a portal matching the requested destination and owner.
   * @param {number} [targetArea] - Destination area ID.
   * @param {string | null} [owner] - Portal owner, null for a party portal, or undefined for a red portal.
   * @returns {Unit | false} A matching portal unit, or false if none is found.
   */
  getPortal: function (targetArea, owner) {
    const portal = getUnit(2, "portal");

    if (portal) {
      do {
        if (typeof targetArea !== "number" || portal.objtype === targetArea) {
          switch (owner) {
          case undefined: // Pather.usePortal(area) - red portal
            if (!portal.getParent()) {
              return copyUnit(portal);
            }

            break;
          case null: // Pather.usePortal(area, null) - any blue portal leading to area
            if (portal.getParent() === me.name || Misc.inMyParty(portal.getParent())) {
              return copyUnit(portal);
            }

            break;
          default:
            // Pather.usePortal(null, owner) - any blue portal belonging to owner
            // OR Pather.usePortal(area, owner) - blue portal matching area and owner
            if (portal.getParent() === owner && (owner === me.name || Misc.inMyParty(owner))) {
              return copyUnit(portal);
            }

            break;
          }
        }
      } while (portal.getNext());
    }

    return false;
  },

  /**
   * Finds the nearest walkable set of coordinates within a search radius.
   * @param {number} x - Center x-coordinate.
   * @param {number} y - Center y-coordinate.
   * @param {number} range - Maximum search radius.
   * @param {number} [step=1] - Distance between search rings.
   * @param {number} [coll=0x1] - Collision flags that make a coordinate invalid.
   * @param {number} [size=1] - Coordinate footprint to validate.
   * @returns {number[]|false} The nearest valid coordinates, or false if none are found.
   */
  getNearestWalkable: function (x, y, range, step, coll, size) {
    if (!step) {
      step = 1;
    }

    if (coll === undefined) {
      coll = 0x1;
    }

    let distance = 1;
    let result = false;

    // Check if the original spot is valid
    if (this.checkSpot(x, y, coll, false, size)) {
      result = [x, y];
    }

    MainLoop:
    while (!result && distance < range) {
      for (let i = -distance; i <= distance; i += 1) {
        for (let j = -distance; j <= distance; j += 1) {
          // Check outer layer only (skip previously checked)
          if (Math.abs(i) >= Math.abs(distance) || Math.abs(j) >= Math.abs(distance)) {
            if (this.checkSpot(x + i, y + j, coll, false, size)) {
              result = [x + i, y + j];

              break MainLoop;
            }
          }
        }
      }

      distance += step;
    }

    CollMap.reset();

    return result;
  },

  /**
   * Checks whether a set of coordinates has no matching collision flags in its footprint.
   * @param {number} x - x-coordinate to check.
   * @param {number} y - y-coordinate to check.
   * @param {number} [coll=0x1] - Collision flags that make a coordinate invalid.
   * @param {boolean} [cacheOnly] - Whether to use only cached collision data.
   * @param {number} [size=1] - Coordinates footprint to validate.
   * @returns {boolean} Whether the coordinate is valid.
   */
  checkSpot: function (x, y, coll, cacheOnly, size) {
    if (coll === undefined) {
      coll = 0x1;
    }

    if (!size) {
      size = 1;
    }

    for (let dx = -size; dx <= size; dx += 1) {
      for (let dy = -size; dy <= size; dy += 1) {
        if (Math.abs(dx) !== Math.abs(dy)) {
          const value = CollMap.getColl(x + dx, y + dy, cacheOnly);

          if (value & coll) {
            return false;
          }
        }
      }
    }

    return true;
  },

  /**
   * Checks whether the player has unlocked access to an act.
   * @param {number} act - Act number.
   * @returns {boolean} Whether the act is accessible.
   */
  accessToAct: function (act) {
    switch (act) {
    // Act 1 is always accessible
    case 1:
      return true;
      // For the other acts, check the "Able to go to Act *" quests
    case 2:
      return me.getQuest(7, 0) === 1;
    case 3:
      return me.getQuest(15, 0) === 1;
    case 4:
      return me.getQuest(23, 0) === 1;
    case 5:
      return me.getQuest(28, 0) === 1;
    default:
      return false;
    }
  },

  /**
   * Travels to an area's waypoint and activates it if present.
   * @param {number} area - Area ID containing the waypoint.
   * @param {boolean | number} [clearPath] - Whether, or which monsters, to clear on the way.
   * @returns {boolean} Whether the waypoint was activated.
   */
  getWP: function (area, clearPath) {
    if (area !== me.area) {
      this.journeyTo(area);
    }

    const wpIDs = [119, 145, 156, 157, 237, 238, 288, 323, 324, 398, 402, 429, 494, 496, 511, 539];

    for (let i = 0; i < wpIDs.length; i += 1) {
      const preset = getPresetUnit(area, 2, wpIDs[i]);

      if (preset) {
        this.moveToUnit(preset, 0, 0, clearPath);

        const wp = getUnit(2, "waypoint");

        if (wp) {
          for (let j = 0; j < 10; j += 1) {
            Misc.click(0, 0, wp);
            //wp.interact();

            if (getUIFlag(0x14)) {
              delay(500);
              me.cancel();

              return true;
            }

            delay(500);
          }
        }
      }
    }

    return false;
  },

  /**
   * Travels from the current area to the requested area.
   * @param {number} area - Destination area ID.
   * @returns {boolean} Whether the player reached the destination area.
   */
  journeyTo: function (area) {
    const target = this.plotCourse(area, me.area);
    //print("[ÿc:Pather.jsÿc0] " + target.course);

    if (target.useWP) {
      Town.goToTown();
    }

    // handle variable flayer jungle entrances
    if (target.course.indexOf(78) > -1) {
      Town.goToTown(3); // without initiated act, getArea().exits will crash

      let special = getArea(78);

      if (special) {
        special = special.exits;

        for (let i = 0; i < special.length; i += 1) {
          if (special[i].target === 77) {
            target.course.splice(target.course.indexOf(78), 0, 77); // add great marsh if needed

            break;
          }
        }
      }
    }

    while (target.course.length) {
      if (!me.inTown) {
        Precast.doPrecast(false);
      }

      if (this.wpAreas.indexOf(me.area) > -1 && !getWaypoint(this.wpAreas.indexOf(me.area))) {
        this.getWP(me.area);
      }

      let unit;

      if (me.inTown
        && this.wpAreas.indexOf(target.course[0]) > -1
        && getWaypoint(this.wpAreas.indexOf(target.course[0]))
      ) {
        this.useWaypoint(target.course[0], !this.plotCourse_openedWpMenu);
        Precast.doPrecast(false);
      } else if (me.area === 109 && target.course[0] === 110) { // Harrogath -> Bloody Foothills
        this.moveTo(5026, 5095);

        unit = getUnit(2, 449); // Gate

        if (unit) {
          for (let i = 0; i < 3; i += 1) {
            if (unit.mode) {
              break;
            }

            Misc.click(0, 0, unit);
            //unit.interact();

            const tick = getTickCount();

            while (getTickCount() - tick < 3000) {
              if (unit.mode) {
                delay(1000);

                break;
              }

              delay(10);
            }
          }
        }

        this.moveToExit(target.course[0], true);

      } else if (me.area === 4 && target.course[0] === 38) { // Stony Field -> Tristram
        this.moveToPreset(me.area, 1, 737, 0, 0, false, true);

        for (let i = 0; i < 5; i += 1) {
          if (this.usePortal(38)) {
            break;
          }

          delay(1000);
        }

      } else if (me.area === 40 && target.course[0] === 47) { // Lut Gholein -> Sewers, Level 1 (use Trapdoor)
        this.moveToPreset(me.area, 5, 19);
        this.useUnit(2, 74, 47);
      } else if (me.area === 74 && target.course[0] === 46) { // Arcane Sanctuary -> Canyon of the Magi
        this.moveToPreset(me.area, 2, 357);

        for (let i = 0; i < 5; i += 1) {
          unit = getUnit(2, 357);

          Misc.click(0, 0, unit);
          delay(1000);
          me.cancel();

          if (this.usePortal(46)) {
            break;
          }
        }

      } else if (me.area === 54 && target.course[0] === 74) { // Palace Cellar, Level 3 -> Arcane
        this.moveTo(10073, 8670);
        this.usePortal(null);
      } else if (me.area === 109 && target.course[0] === 121) { // Harrogath -> Nihlathak's Temple
        Town.move(NPC.Anya);
        this.usePortal(121);
      } else if (me.area === 111 && target.course[0] === 125) { // Fridgig Highlands -> Abaddon
        this.moveToPreset(111, 2, 60);
        this.usePortal(125);
      } else if (me.area === 112 && target.course[0] === 126) { // Arreat Plateau -> Pit of Acheron
        this.moveToPreset(112, 2, 60);
        this.usePortal(126);
      } else if (me.area === 117 && target.course[0] === 127) { // Frozen Tundra -> Infernal Pit
        this.moveToPreset(117, 2, 60);
        this.usePortal(127);
      } else {
        this.moveToExit(target.course[0], true);
      }

      target.course.shift();
    }

    return me.area === area;
  },

  plotCourse_openedWpMenu: false,

  /**
   * Calculates an area-by-area route from a source to a destination.
   * @param {number} dest - Destination area ID.
   * @param {number} [src] - Starting area ID; defaults to the current area.
   * @returns {{course: number[], useWP: boolean} | false} Route details, or false if no route is found.
   */
  plotCourse: function (dest, src) {
    let useWP = false;

    if (!src) {
      src = me.area;
    }

    if (!this.plotCourse_openedWpMenu && me.inTown && Pather.useWaypoint(null)) {
      this.plotCourse_openedWpMenu = true;
    }

    // eslint-disable-next-line @stylistic/max-len
    const previousAreas = [0, 0, 1, 2, 3, 10, 5, 6, 2, 3, 4, 6, 7, 9, 10, 11, 12, 3, 17, 17, 6, 20, 21, 22, 23, 24, 7, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 4, 1, 1, 40, 41, 42, 43, 44, 74, 40, 47, 48, 40, 50, 51, 52, 53, 41, 42, 56, 45, 55, 57, 58, 43, 62, 63, 44, 46, 46, 46, 46, 46, 46, 46, 1, 54, 1, 75, 76, 76, 78, 79, 80, 81, 82, 76, 76, 78, 86, 78, 88, 87, 89, 80, 92, 80, 80, 81, 81, 82, 82, 83, 100, 101, 1, 103, 104, 105, 106, 107, 1, 109, 110, 111, 112, 113, 113, 115, 115, 117, 118, 118, 109, 121, 122, 123, 111, 112, 117, 120, 128, 129, 130, 131, 109, 109, 109, 109];
    const visitedNodes = [];
    const toVisitNodes = [{ from: dest, to: null }];

    let node;

    while (toVisitNodes.length > 0) {
      node = toVisitNodes[0];

      // If we've already visited it, just move on
      if (visitedNodes[node.from] === undefined) {
        visitedNodes[node.from] = node.to;

        if (this.areasConnected(node.from, node.to)) {
          // If we have this wp we can start from there
          if ((me.inTown // check wp in town
            || ((src !== previousAreas[dest] && dest !== previousAreas[src]) // check wp if areas aren't linked
            && previousAreas[src] !== previousAreas[dest])) // check wp if areas aren't linked with a common area
            && Pather.wpAreas.indexOf(node.from) > 0 && getWaypoint(Pather.wpAreas.indexOf(node.from))
          ) {
            if (node.from !== src) {
              useWP = true;
            }

            src = node.from;
          }

          // We found it, time to go
          if (node.from === src) {
            break;
          }

          let prevArea;

          if ((prevArea = previousAreas[node.from]) !== 0 && visitedNodes.indexOf(prevArea) === -1) {
            toVisitNodes.push({ from: prevArea, to: node.from });
          }

          for (prevArea = 1; prevArea < previousAreas.length; prevArea += 1) {
            // Only interested in those connected to node
            if (previousAreas[prevArea] === node.from && visitedNodes.indexOf(prevArea) === -1) {
              toVisitNodes.push({ from: prevArea, to: node.from });
            }
          }
        }

        toVisitNodes.shift();
      } else {
        useWP = true;
      }
    }

    const arr = [];
    arr.push(src);

    node = src;

    while (node !== dest && node !== undefined) {
      arr.push(node = visitedNodes[node]);
    }

    // Something failed
    if (node === undefined) {
      return false;
    }

    return { course: arr, useWP: useWP };
  },

  /**
   * Determines whether two areas are connected for route planning.
   * @param {number} src - Source area ID.
   * @param {number} dest - Destination area ID.
   * @returns {boolean} Whether the areas are considered connected.
   */
  areasConnected: function (src, dest) {
    if (src === 46 && dest === 74) {
      return false;
    }

    return true;
  },

  /**
   * Returns the display name for an area ID.
   * @param {number} [area] - Area ID.
   * @returns {string | undefined} Area name, "undefined" when omitted, or undefined for an unknown ID.
   */
  getAreaName: function (area) {
    const areas = [
      "None",
      "Rogue Encampment",
      "Blood Moor",
      "Cold Plains",
      "Stony Field",
      "Dark Wood",
      "Black Marsh",
      "Tamoe Highland",
      "Den of Evil",
      "Cave, Level 1",
      "Underground Passage, Level 1",
      "Hole, Level 1",
      "Pit, Level 1",
      "Cave, Level 2",
      "Underground Passage, Level 2",
      "Hole, Level 2",
      "Pit, Level 2",
      "Burial Grounds",
      "Crypt",
      "Mausoleum",
      "Forgotten Tower",
      "Tower Cellar, Level 1",
      "Tower Cellar, Level 2",
      "Tower Cellar, Level 3",
      "Tower Cellar, Level 4",
      "Tower Cellar, Level 5",
      "Monastery Gate",
      "Outer Cloister",
      "Barracks",
      "Jail, Level 1",
      "Jail, Level 2",
      "Jail, Level 3",
      "Inner Cloister",
      "Cathedral",
      "Catacombs, Level 1",
      "Catacombs, Level 2",
      "Catacombs, Level 3",
      "Catacombs, Level 4",
      "Tristram",
      "Moo Moo Farm",
      "Lut Gholein",
      "Rocky Waste",
      "Dry Hills",
      "Far Oasis",
      "Lost City",
      "Valley of Snakes",
      "Canyon of the Magi",
      "Sewers, Level 1",
      "Sewers, Level 2",
      "Sewers, Level 3",
      "Harem, Level 1",
      "Harem, Level 2",
      "Palace Cellar, Level 1",
      "Palace Cellar, Level 2",
      "Palace Cellar, Level 3",
      "Stony Tomb, Level 1",
      "Halls of the Dead, Level 1",
      "Halls of the Dead, Level 2",
      "Claw Viper Temple, Level 1",
      "Stony Tomb, Level 2",
      "Halls of the Dead, Level 3",
      "Claw Viper Temple, Level 2",
      "Maggot Lair, Level 1",
      "Maggot Lair, Level 2",
      "Maggot Lair, Level 3",
      "Ancient Tunnels",
      "Tal Rashas Tomb #1",
      "Tal Rashas Tomb #2",
      "Tal Rashas Tomb #3",
      "Tal Rashas Tomb #4",
      "Tal Rashas Tomb #5",
      "Tal Rashas Tomb #6",
      "Tal Rashas Tomb #7",
      "Duriels Lair",
      "Arcane Sanctuary",
      "Kurast Docktown",
      "Spider Forest",
      "Great Marsh",
      "Flayer Jungle",
      "Lower Kurast",
      "Kurast Bazaar",
      "Upper Kurast",
      "Kurast Causeway",
      "Travincal",
      "Spider Cave",
      "Spider Cavern",
      "Swampy Pit, Level 1",
      "Swampy Pit, Level 2",
      "Flayer Dungeon, Level 1",
      "Flayer Dungeon, Level 2",
      "Swampy Pit, Level 3",
      "Flayer Dungeon, Level 3",
      "Sewers, Level 1",
      "Sewers, Level 2",
      "Ruined Temple",
      "Disused Fane",
      "Forgotten Reliquary",
      "Forgotten Temple",
      "Ruined Fane",
      "Disused Reliquary",
      "Durance of Hate, Level 1",
      "Durance of Hate, Level 2",
      "Durance of Hate, Level 3",
      "The Pandemonium Fortress",
      "Outer Steppes",
      "Plains of Despair",
      "City of the Damned",
      "River of Flame",
      "Chaos Sanctuary",
      "Harrogath",
      "Bloody Foothills",
      "Frigid Highlands",
      "Arreat Plateau",
      "Crystalline Passage",
      "Frozen River",
      "Glacial Trail",
      "Drifter Cavern",
      "Frozen Tundra",
      "Ancient's Way",
      "Icy Cellar",
      "Arreat Summit",
      "Nihlathak's Temple",
      "Halls of Anguish",
      "Halls of Pain",
      "Halls of Vaught",
      "Abaddon",
      "Pit of Acheron",
      "Infernal Pit",
      "Worldstone Keep, Level 1",
      "Worldstone Keep, Level 2",
      "Worldstone Keep, Level 3",
      "Throne of Destruction",
      "The Worldstone Chamber",
      "Matron's Den",
      "Fogotten Sands",
      "Furnace of Pain",
      "Tristram"
    ];

    if (area !== undefined) {
      return areas[area];
    }

    return "undefined";
  }
};
