/**
 * @filename  Pickit.js
 * @author    kolton
 * @desc      Handle item pickup
 * @credits   adpist (auto merc integration)
 */

var Pickit = {
  gidList: [],
  beltSize: 1,
  ignoreLog: [4, 5, 6, 22, 41, 76, 77, 78, 79, 80, 81], // Ignored item types for item logging

  /**
   * Loads configured pickit files and caches the belt size.
   * @param {boolean} [notify] - Whether to notify when loading pickit files.
   * @returns {void}
   */
  init: function (notify) {
    for (let i = 0; i < Config.PickitFiles.length; i++) {
      const filename = "pickit/" + Config.PickitFiles[i];
      NTIP.OpenFile(filename, notify);
    }

    this.beltSize = Storage.BeltSize();
  },

  /**
   * Determines why an item should be kept, identified, sold, or ignored.
   * @param {ItemUnit} unit - Item to evaluate.
   * @returns {{result: number, line: string | null, tier?: number, merctier?: number}}
   *   Pickit result and optional tier metadata.
   */
  checkItem: function (unit) {
    let rval = NTIP.CheckItem(unit, false, true);

    if ((unit.classid === 617 || unit.classid === 618) && Town.repairIngredientCheck(unit)) {
      return {
        result: 6,
        line: null
      };
    }

    if (CraftingSystem.checkItem(unit)) {
      return {
        result: 5,
        line: null
      };
    }

    if (Cubing.checkItem(unit)) {
      return {
        result: 2,
        line: null
      };
    }

    if (Runewords.checkItem(unit)) {
      return {
        result: 3,
        line: null
      };
    }

    // POINTS BASED PICKIT
    if ((NTIP.GetMercTier(unit) > 0 || NTIP.GetTier(unit) > 0) && !unit.getFlag(0x10)) {
      return {
        result: -1,
        line: null
      };
    }

    // POINTS BASED PICKIT
    if ((NTIP.GetMercTier(unit) > 0 || NTIP.GetTier(unit) > 0) && unit.getFlag(0x10)) {
      if (Item.autoEquipCheck(unit)) {
        return {
          result: 1,
          tier: NTIP.GetTier(unit),
          line: "Equip char tier: " + NTIP.GetTier(unit)
        };
      }

      if (Item.autoEquipCheckMerc(unit)) {
        return {
          result: 1,
          merctier: NTIP.GetMercTier(unit),
          line: "Equip merc tier: " + NTIP.GetMercTier(unit)
        };
      }

      //print("ÿc4Checking " + Pickit.itemColor(unit) + unit.name.trim() + " ÿc0 vs no Tier pickit.");
      rval = NTIP.CheckItem(unit, NTIP_CheckListNoTier, true);
    }

    // If total gold is less than 10k pick up anything worth 10 gold per square to sell in town.
    if (rval.result === 0
      && (Town.ignoredItemTypes.indexOf(unit.itemType) === -1 || unit.itemType === 38)
      && me.gold < Config.LowGold && unit.itemType !== 39
    ) {
      // Gold doesn't take up room, just pick it up
      if (unit.classid === 523) {
        return {
          result: 4,
          line: null
        };
      }

      if (unit.getItemCost(1) / (unit.sizex * unit.sizey) >= 10) {
        return {
          result: 4,
          line: null
        };
      }
    }

    return rval;
  },

  /**
   * Picks up nearby items that pass Pickit and have a valid inventory outcome.
   * @returns {boolean} Whether the pickup pass completed.
   */
  pickItems: function () {
    Town.clearBelt();

    if (me.dead) {
      return false;
    }

    while (!me.idle) {
      delay(40);
    }

    let needMule = false;

    try {
      const pickList = [];
      const item = getUnit(4);

      if (item) {
        do {
          if ((item.mode === 3 || item.mode === 5) && getDistance(me, item) <= Config.PickRange) {
            pickList.push(copyUnit(item)); // Create a copy to avoid modifying the original unit
          }
        } while (item.getNext());
      }

      while (pickList.length > 0) {
        if (me.dead) {
          return false;
        }

        pickList.sort(this.sortItems);

        // Validate the first item in the list: Check if it's still on the ground or being dropped
        if (pickList[0]
          && copyUnit(pickList[0]).x !== undefined
          && (pickList[0].mode === 3 || pickList[0].mode === 5) // Item on ground or being dropped
          && (Pather.useTeleport() || me.inTown || !checkCollision(me, pickList[0], 0x1))) {

          const status = this.checkItem(pickList[0]); // Assess the item for pickup suitability

          // Check if the item can and should be picked
          if (status.result && this.canPick(pickList[0]) /*&& Item.autoEquipCheck(pickList[0])*/) {
            if (pickList[0].gid !== undefined) {
              // Determine if the item can fit in the inventory
              let canFit = pickList[0].gid !== undefined
                && (Storage.Inventory.CanFit(pickList[0]) || [4, 22, 76, 77, 78].indexOf(pickList[0].itemType) > -1);

              // Attempt to make room using FieldID
              if (!canFit && Config.FieldID && Town.fieldID() && copyUnit(pickList[0]).gid !== undefined) {
                canFit = pickList[0].gid !== undefined
                  && (Storage.Inventory.CanFit(pickList[0]) || [4, 22, 76, 77, 78].indexOf(pickList[0].itemType) > -1);
              }

              if (!canFit) { // If room can't be made, log a warning and attempt AutoMule
                if (this.canMakeRoom()) {
                  print("Trying to make room for " + this.itemColor(pickList[0]) + (pickList[0].name || "unknown").trim());

                  if (Town.visitTown()) {
                    return this.pickItems(); // Restart the pickup process after making room
                  }

                  print("[ÿc9Warningÿc0] Not enough room for " + this.itemColor(pickList[0]) + (pickList[0].name || "unknown").trim());
                  return false;
                }

                // Log and handle if AutoMule is needed
                Misc.itemLogger("No room for", pickList[0]);
                print("[ÿc9Warningÿc0] Not enough room for " + this.itemColor(pickList[0]) + (pickList[0].name || "unknown").trim());

                needMule = true;
              }

              // If room is available, pick up the item
              if (canFit && copyUnit(pickList[0]).gid !== undefined) {
                this.pickItem(pickList[0], status.result, status.line);
              } else if (!canFit && copyUnit(pickList[0]).gid !== undefined) {
                print("[ÿc8Pickit.jsÿc0] Inventory is full, no action taken for this item.");
              } else {
                print("[ÿc9Warningÿc0] Failed to pick item: " + (pickList[0].classid || "unknown"));
              }
            }
          }
        }

        // Remove the processed item from the list
        pickList.shift();
      }

      // Check for mule info and broadcast mule-related scripts if items need to be moved
      if (needMule && AutoMule.getInfo() && AutoMule.getInfo().hasOwnProperty("muleInfo") && AutoMule.getMuleItems().length > 0) {
        scriptBroadcast("mule");
        scriptBroadcast("quit");
      }

    } catch (e) {
      print("[ÿc9Errorÿc0] Error while Pickit.pickItems(): " + e);
      return false;
    }

    return true;
  },

  /**
   * Checks whether inventory space can be freed by selling, identifying, or stashing items.
   * @returns {boolean} Whether room can be made.
   */
  canMakeRoom: function () {
    if (!Config.MakeRoom) {
      return false;
    }

    const items = Storage.Inventory.Compare(Config.Inventory);

    if (items) {
      for (let i = 0; i < items.length; i++) {
        switch (this.checkItem(items[i]).result) {
        case -1: // Item needs to be identified
          // For low level chars that can't actually get id scrolls -> prevent an infinite loop
          if (me.getStat(14) + me.getStat(15) < 100) {
            return false;
          }

          return true;
        case 0:
          break;
        default: // Check if a kept item can be stashed
          if (Town.canStash(items[i])) {
            return true;
          }

          break;
        }
      }
    }

    return false;
  },

  /**
   * Attempts to pick up an item and records its resulting handling action.
   * @param {ItemUnit} unit - Ground item to pick up.
   * @param {number} status - Pickit result code.
   * @param {string} [keptLine] - Matching pickit rule or explanatory label.
   * @returns {boolean} Whether the pickup was processed.
   */
  pickItem: function (unit, status, keptLine) {
    /**
     * Captures item fields that may no longer be available after pickup.
     * @constructor
     * @param {ItemUnit} itemUnit - Item to snapshot.
     * @returns {void}
     */
    function ItemStats (itemUnit) {
      this.ilvl = itemUnit.ilvl;
      this.type = itemUnit.itemType;
      this.classid = itemUnit.classid;
      this.name = itemUnit.name;
      this.color = Pickit.itemColor(itemUnit);
      this.gold = itemUnit.getStat(14);
      this.useTk = Config.UseTelekinesis
        && me.classid === 1
        && me.getSkill(43, 1)
        && (this.type === 4 || this.type === 22 || (this.type > 75 && this.type < 82))
        && getDistance(me, itemUnit) > 5
        && getDistance(me, itemUnit) < 20
        && !checkCollision(me, itemUnit, 0x4);

      this.picked = false;
    }

    const itemCount = me.itemcount;
    let item;
    let gid;

    if (unit.gid) {
      gid = unit.gid;
      item = getUnit(4, -1, -1, gid);
    }

    if (!item) {
      return false;
    }

    const cancelFlags = [0x01, 0x08, 0x14, 0x0c, 0x19, 0x1a];

    for (let i = 0; i < cancelFlags.length; i++) {
      if (getUIFlag(cancelFlags[i])) {
        delay(500);
        me.cancel(0);

        break;
      }
    }

    const stats = new ItemStats(item);

    MainLoop:
    for (let i = 0; i < 3; i++) {
      if (!getUnit(4, -1, -1, gid)) {
        break MainLoop;
      }

      if (me.dead) {
        return false;
      }

      while (!me.idle) {
        delay(40);
      }

      if (item.mode !== 3 && item.mode !== 5) {
        break MainLoop;
      }

      if (stats.useTk) {
        Skill.cast(43, 0, item);
      } else {
        if (getDistance(me, item) > (Config.FastPick === 2 && i < 1 ? 6 : 4) || checkCollision(me, item, 0x1)) {
          if (Pather.useTeleport()) {
            Pather.moveToUnit(item);
          } else if (!Pather.moveTo(item.x, item.y, 0)) {
            continue MainLoop;
          }
        }

        if (Config.FastPick < 2) {
          Misc.click(0, 0, item);
        } else {
          sendPacket(1, 0x16, 4, 0x4, 4, item.gid, 4, 0);
        }
      }

      const tick = getTickCount();

      while (getTickCount() - tick < 1000) {
        item = copyUnit(item);

        if (stats.classid === 523) {
          if (!item.getStat(14) || item.getStat(14) < stats.gold) {
            print("ÿc7Picked up " + stats.color + (item.getStat(14) ? (item.getStat(14) - stats.gold) : stats.gold) + " " + stats.name);

            return true;
          }
        }

        if (item.mode !== 3 && item.mode !== 5) {
          switch (stats.classid) {
          case 543: // Key
            print("ÿc7Picked up " + stats.color + stats.name + "ÿc7 (" + Town.checkKeys() + "/12)");

            return true;
          case 529: // Scroll of Town Portal
          case 530: // Scroll of Identify
            print("ÿc7Picked up " + stats.color + stats.name + "ÿc7 (" + Town.checkScrolls(stats.classid === 529 ? "tbk" : "ibk") + "/20)");

            return true;
          }

          break MainLoop;
        }

        delay(20);
      }

      // TK failed, disable it
      stats.useTk = false;

      //print("pick retry");
    }

    stats.picked = me.itemcount > itemCount || !!me.getItem(-1, -1, gid);

    if (stats.picked) {
      DataFile.updateStats("lastArea");

      switch (status) {
      case 1: // Keep
        print("ÿc7Picked up " + stats.color + stats.name + "ÿc0 (ilvl " + stats.ilvl + (keptLine ? ") (" + keptLine + ")" : ")"));

        if (this.ignoreLog.indexOf(stats.type) === -1) {
          Misc.itemLogger("Kept", item);
          Misc.logItem("Kept", item, keptLine);
        }

        break;
      case 2: // Cubing
        print("ÿc7Picked up " + stats.color + stats.name + "ÿc0 (ilvl " + stats.ilvl + ")" + " (Cubing)");
        Misc.itemLogger("Kept", item, "Cubing " + me.findItems(item.classid).length);
        Cubing.update();

        break;
      case 3: // Runewords
        print("ÿc7Picked up " + stats.color + stats.name + "ÿc0 (ilvl " + stats.ilvl + ")" + " (Runewords)");
        Misc.itemLogger("Kept", item, "Runewords");
        Runewords.update(stats.classid, gid);

        break;
      case 5: // Crafting System
        print("ÿc7Picked up " + stats.color + stats.name + "ÿc0 (ilvl " + stats.ilvl + ")" + " (Crafting System)");
        CraftingSystem.update(item);

        break;
      default:
        print("ÿc7Picked up " + stats.color + stats.name + "ÿc0 (ilvl " + stats.ilvl + (keptLine ? ") (" + keptLine + ")" : ")"));

        break;
      }
    }

    return true;
  },

  /**
   * Converts an item quality code to its text name.
   * @param {number} quality - Item quality code.
   * @returns {string | undefined} Quality name, an empty string when omitted, or undefined for an unknown code.
   */
  itemQualityToName: function (quality) {
    const qualNames = ["", "lowquality", "normal", "superior", "magic", "set", "rare", "unique", "crafted"];
    return quality !== undefined ? qualNames[quality] : "";
  },

  /**
   * Gets the color code used to display an item.
   * @param {ItemUnit} unit - Item whose color to determine.
   * @param {boolean} [type=true] - Whether to use special colors for item types.
   * @returns {string} Color code such as `ÿc0` or `ÿc4`.
   * @todo Rewrite this so that colors are correctly displayed without errors.
   */
  itemColor: function (unit, type) {
    if (type === undefined) {
      type = true;
    }

    try {
      if (type) {
        switch (unit.itemType) {
        case 4: // Gold
          return "ÿc4";
        case 74: // Runes
          return "ÿc8";
        case 76: // Healing Potions
          return "ÿc1";
        case 77: // Mana Potions
          return "ÿc3";
        case 78: // Rejuvination Pots
          return "ÿc;";
        }
      }
    } catch (e) {
      print("[ÿc9Errorÿc0] Error while Pickit.itemColor(): " + e);
    }

    switch (unit.quality) {
    case 4: // Magic Items
      return "ÿc3";
    case 5: // Set Items
      return "ÿc2";
    case 6: // Rare Items
      return "ÿc9";
    case 7: // Unique Items
      return "ÿc4";
    case 8: // Crafted Items
      return "ÿc8";
    }

    return "ÿc0"; // Normal Items
  },

  /**
   * Checks whether a ground item is eligible for pickup under item-specific rules.
   * @param {ItemUnit} unit - Ground item to check.
   * @returns {boolean} Whether the item can be picked up.
   */
  canPick: function (unit) {
    switch (unit.classid) {
    case 92: // Staff of Kings
    case 173: // Khalim's Flail
    case 521: // Viper Amulet
    case 546: // Jade Figurine
    case 549: // Cube
    case 551: // Mephisto's Soulstone
    case 552: // Book of Skill
    case 553: // Khalim's Eye
    case 554: // Khalim's Heart
    case 555: // Khalim's Brain
      if (me.getItem(unit.classid)) {
        return false;
      }

      break;
    }

    switch (unit.itemType) {
    case 4: // Gold
      if (me.getStat(14) === me.getStat(12) * 10000) { // Check current gold vs max capacity (cLvl*10000)
        return false; // Skip gold if full
      }

      break;
    case 22: // Scroll
      const tome = me.getItem(unit.classid - 11, 0); // 518 - Tome of Town Portal or 519 - Tome of Identify, mode 0 - inventory/stash

      if (tome) {
        do {
          if (tome.location === 3 && tome.getStat(70) === 20) { // In inventory, contains 20 scrolls
            return false; // Skip a scroll if its tome is full
          }
        } while (tome.getNext());
      } else {
        return false; // Don't pick scrolls if there's no tome
      }

      break;
    case 41: // Key (new 26.1.2013)
      if (me.classid === 6) { // Assassins don't ever need keys
        return false;
      }

      const myKey = me.getItem(543, 0);
      const key = getUnit(4, -1, -1, unit.gid); // Passed argument isn't an actual unit, we need to get it

      if (myKey && key) {
        do {
          if (myKey.location === 3 && myKey.getStat(70) + key.getStat(70) > 12) {
            return false;
          }
        } while (myKey.getNext());
      }

      break;
    case 82: // Small Charm
    case 83: // Large Charm
    case 84: // Grand Charm
      if (unit.quality === 7) { // Unique
        const charm = me.getItem(unit.classid, 0);

        if (charm) {
          do {
            if (charm.quality === 7) {
              return false; // Skip Gheed's Fortune, Hellfire Torch or Annihilus if we already have one
            }
          } while (charm.getNext());
        }
      }

      break;
    case 76: // Healing Potion
    case 77: // Mana Potion
    case 78: // Rejuvenation Potion
      let needPots = 0;

      for (let i = 0; i < 4; i++) {
        if (typeof unit.code === "string" && unit.code.indexOf(Config.BeltColumn[i]) > -1) {
          needPots += this.beltSize;
        }
      }

      let potion = me.getItem(-1, 2);
      let potType;

      if (potion) {
        do {
          if (potion.itemType === unit.itemType) {
            needPots--;
          }
        } while (potion.getNext());
      }

      if (needPots < 1 && this.checkBelt()) {
        const buffers = ["HPBuffer", "MPBuffer", "RejuvBuffer"];

        for (let i = 0; i < buffers.length; i++) {
          if (Config[buffers[i]]) {
            switch (buffers[i]) {
            case "HPBuffer":
              potType = 76;

              break;
            case "MPBuffer":
              potType = 77;

              break;
            case "RejuvBuffer":
              potType = 78;

              break;
            }

            if (unit.itemType === potType) {
              if (!Storage.Inventory.CanFit(unit)) {
                return false;
              }

              needPots = Config[buffers[i]];
              potion = me.getItem(-1, 0);

              if (potion) {
                do {
                  if (potion.itemType === potType && potion.location === 3) {
                    needPots--;
                  }
                } while (potion.getNext());
              }
            }
          }
        }
      }

      if (needPots < 1) {
        potion = me.getItem();

        if (potion) {
          do {
            if (potion.itemType === unit.itemType
              && ((potion.mode === 0 && potion.location === 3) || potion.mode === 2)
            ) {
              if (potion.classid < unit.classid) {
                potion.interact();
                needPots++;

                break;
              }
            }
          } while (potion.getNext());
        }
      }

      if (needPots < 1) {
        return false;
      }

      break;
    case undefined: // Yes, it does happen
      print("undefined item (!?)");

      return false;
    }

    return true;
  },

  /**
   * Checks whether the first belt column is full.
   * @returns {boolean} Whether four potion slots are occupied in the first column.
   */
  checkBelt: function () {
    const item = me.getItem(-1, 2);
    let check = 0;

    if (item) {
      do {
        if (item.x < 4) {
          check++;
        }
      } while (item.getNext());
    }

    return check === 4;
  },

  /**
   * Compares items by distance from the player for general pickup.
   * @param {ItemUnit} unitA - First item.
   * @param {ItemUnit} unitB - Second item.
   * @returns {number} Distance comparison for sorting.
   */
  sortItems: function (unitA, unitB) {
    return getDistance(me, unitA) - getDistance(me, unitB);
  },

  /**
   * Prioritizes runes and unique items, then compares remaining items by distance.
   * @param {ItemUnit} unitA - First item.
   * @param {ItemUnit} unitB - Second item.
   * @returns {number} Priority or distance comparison for sorting.
   */
  sortFastPickItems: function (unitA, unitB) {
    if (unitA.itemType === 74 || unitA.quality === 7) {
      return -1;
    }

    if (unitB.itemType === 74 || unitB.quality === 7) {
      return 1;
    }

    return getDistance(me, unitA) - getDistance(me, unitB);
  },

  /**
   * Quickly picks up queued item GIDs, prioritizing runes and unique items.
   * @returns {boolean} Whether the queued pickup pass completed.
   */
  fastPick: function () {
    const itemList = [];
    let item;

    while (this.gidList.length > 0) {
      const gid = this.gidList.shift();
      item = getUnit(4, -1, -1, gid);

      if (item
        && (item.mode === 3 || item.mode === 5)
        && Town.ignoredItemTypes.indexOf(item.itemType) === -1
        && getDistance(me, item) <= Config.PickRange
      ) {
        itemList.push(copyUnit(item));
      }
    }

    while (itemList.length > 0) {
      itemList.sort(this.sortFastPickItems);

      item = copyUnit(itemList.shift());

      // Check if the item unit is still valid
      if (item.x !== undefined) {
        const status = this.checkItem(item);

        if (status.result
          && this.canPick(item)
          && (Storage.Inventory.CanFit(item) || [4, 22, 76, 77, 78].indexOf(item.itemType) > -1)
        ) {
          this.pickItem(item, status.result, status.line);
        }
      }
    }

    return true;
  }
};
