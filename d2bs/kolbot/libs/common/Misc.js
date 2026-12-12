/* eslint-disable @stylistic/max-len */
/**
 * @filename  Misc.js
 * @author    kolton
 * @desc      Misc library containing Skill, Misc and Sort classes
 * @credits   dzik (original auto merc), adpist (auto merc integration)
 */

var Skill = {
  usePvpRange: false,

  /**
   * Gets the configured target range for a skill.
   * @param {number} skillId - Skill ID.
   * @returns {number} Target range in game units.
   */
  getRange: function (skillId) {
    switch (skillId) {
    case 0: // Normal Attack
      return Attack.usingBow() ? 20 : 3;
    case 1: // Kick
    case 5: // Left Hand Swing
    case 10: // Jab
    case 14: // Power Strike
    case 19: // Impale
    case 24: // Charged Strike
    case 30: // Fend
    case 34: // Lightning Strike
    case 46: // Blaze
    case 73: // Poison Dagger
    case 96: // Sacrifice
    case 97: // Smite
    case 106: // Zeal
    case 111: // Vengeance
    case 112: // Blessed Hammer
    case 116: // Conversion
    case 126: // Bash
    case 131: // Find Potion
    case 133: // Double Swing
    case 139: // Stun
    case 142: // Find Item
    case 144: // Concentrate
    case 147: // Frenzy
    case 150: // Grim Ward
    case 152: // Berserk
    case 232: // Feral Rage
    case 233: // Maul
    case 238: // Rabies
    case 239: // Fire Claws
    case 242: // Hunger
    case 248: // Fury
    case 255: // Dragon Talon
    case 260: // Dragon Claw
    case 270: // Dragon Tail
      return 3;
    case 146: // Battle Cry
    case 154: // War Cry
      return 4;
    case 44: // Frost Nova
    case 240: // Twister
    case 245: // Tornado
    case 500: // Summoner
      return 5;
    case 38: // Charged Bolt
      return 6;
    case 48: // Nova
    case 151: // Whirlwind
      return 7;
    case 92: // Poison Nova
      return 8;
    case 249: // Armageddon
      return 9;
    case 15: // Poison Javelin
    case 25: // Plague Javelin
    case 101: // Holy Bolt
    case 107: // Charge
    case 130: // Howl
    case 225: // Firestorm
    case 229: // Molten Boulder
    case 243: // Shock Wave
      return 10;
    case 8: // Inner Sight
    case 17: // Slow Missiles
      return 13;
    case 35: // Lightning Fury
    case 64: // Frozen Orb
    case 67: // Teeth
    case 234: // Fissure
    case 244: // Volcano
    case 251: // Fire Blast
    case 256: // Shock Web
    case 257: // Blade Sentinel
    case 266: // Blade Fury
      return 15;
    case 7: // Fire Arrow
    case 12: // Multiple Shot
    case 16: // Exploding Arrow
    case 22: // Guided Arrow
    case 27: // Immolation Arrow
    case 31: // Freezing Arrow
    case 95: // Revive
    case 121: // Fist of the Heavens
    case 140: // Double Throw
    case 253: // Psychic Hammer
    case 275: // Dragon Flight
      return 20;
    case 91: // Lower Resist
      return 50;
      // Variable range
    case 42: // Static Field
      return Math.floor((me.getSkill(42, 1) + 4) * 2 / 3);
    case 132: // Leap
      const leap = [4, 7, 8, 10, 11, 12, 12, 13, 14, 14, 14, 14, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 17];

      return leap[Math.min(me.getSkill(132, 1) - 1, 24)];
    case 230: // Arctic Blast
      const arctic = [5, 6, 6, 6, 6, 7, 7, 8, 8, 8, 8, 9, 9, 10, 10, 10, 10, 11, 11, 12];

      return arctic[Math.min(me.getSkill(230, 1) - 1, 19)];
    case 49: // Lightning
    case 84: // Bone Spear
    case 93: // Bone Spirit
      if (this.usePvpRange) {
        return 40;
      }

      return 15;
    case 47: // Fire Ball
    case 51: // Fire Wall
    case 53: // Chain Lightning
    case 56: // Meteor
    case 59: // Blizzard
    case 273: // Mind Blast
      if (this.usePvpRange) {
        return 40;
      }

      return 20;
    }

    // Every other skill
    if (this.usePvpRange) {
      return 40;
    }

    return 20;
  },

  /**
   * Gets the hand used to cast a skill.
   * @param {number} skillId - Skill ID.
   * @returns {number} Hand selection: 0, 1, or 2.
   */
  getHand: function (skillId) {
    switch (skillId) {
    case 6: // Magic Arrow
    case 7: // Fire Arrow
    case 9: // Critical Strike
    case 10: // Jab
    case 11: // Cold Arrow
    case 12: // Multiple Shot
    case 13: // Dodge
    case 14: // Power Strike
    case 15: // Poison Javelin
    case 16: // Exploding Arrow
    case 18: // Avoid
    case 19: // Impale
    case 20: // Lightning Bolt
    case 21: // Ice Arrow
    case 22: // Guided Arrow
    case 23: // Penetrate
    case 24: // Charged Strike
    case 25: // Plague Javelin
    case 26: // Strafe
    case 27: // Immolation Arrow
    case 29: // Evade
    case 30: // Fend
    case 31: // Freezing Arrow
    case 33: // Pierce
    case 34: // Lightning Strike
    case 35: // Lightning Fury
    case 36: // Fire Bolt
    case 37: // Warmth
    case 38: // Charged Bolt
    case 39: // Ice Bolt
    case 41: // Inferno
    case 45: // Ice Blast
    case 47: // Fire Ball
    case 49: // Lightning
    case 53: // Chain Lightning
    case 55: // Glacial Spike
    case 61: // Fire Mastery
    case 63: // Lightning Mastery
    case 64: // Frozen Orb
    case 65: // Cold Mastery
    case 67: // Teeth
    case 73: // Poison Dagger
    case 79: // Golem Mastery
    case 84: // Bone Spear
    case 89: // Summon Resist
    case 93: // Bone Spirit
    case 101: // Holy Bolt
    case 107: // Charge
    case 111: // Vengeance
    case 112: // Blessed Hammer
    case 121: // Fist of the Heavens
    case 132: // Leap
    case 140: // Double Throw
    case 143: // Leap Attack
    case 151: // Whirlwind
    case 225: // Firestorm
    case 229: // Molten Boulder
    case 230: // Arctic Blast
    case 240: // Twister
    case 243: // Shock Wave
    case 245: // Tornado
    case 251: // Fire Trauma
    case 254: // Tiger Strike
    case 256: // Shock Field
    case 257: // Blade Sentinel
    case 259: // Fists of Fire
    case 263: // Weapon Block
    case 265: // Cobra Strike
    case 266: // Blade Fury
    case 269: // Claws of Thunder
    case 274: // Blades of Ice
    case 275: // Dragon Flight
      return 1;
    case 0: // Normal Attack
    case 96: // Sacrifice
    case 97: // Smite
    case 106: // Zeal
    case 116: // Conversion
    case 126: // Bash
    case 133: // Double Swing
    case 139: // Stun
    case 144: // Concentrate
    case 147: // Frenzy
    case 152: // Berserk
    case 232: // Feral Rage
    case 233: // Maul
    case 238: // Rabies
    case 239: // Fire Claws
    case 242: // Hunger
    case 248: // Fury
    case 255: // Dragon Talon
    case 260: // Dragon Claw
    case 270: // Dragon Tail
      return 2; // Shift bypass
    }

    // Every other skill
    return 0;
  },

  charges: [],

  /**
   * Casts a skill on the player, a unit, or map coordinates.
   * @param {number} skillId - Skill ID.
   * @param {number} [hand=0] - Hand selection.
   * @param {number | Unit} [x=me.x] - Target x-coordinate or unit.
   * @param {number} [y=me.y] - Target y-coordinate.
   * @param {ItemUnit} [item] - Item that provides a charged skill.
   * @returns {boolean} Whether the skill was cast.
   */
  cast: function (skillId, hand, x, y, item) {
    if (me.inTown && !this.townSkill(skillId)) {
      return false;
    }

    if (!item && !me.getSkill(skillId, 1)) {
      return false;
    }

    if (!this.wereFormCheck(skillId)) {
      return false;
    }

    // Check mana cost, charged skills don't use mana
    if (!item && this.getManaCost(skillId) > me.mp) {
      // Maybe delay on ALL skills that we don't have enough mana for?
      if (Config.AttackSkill.concat([42, 54]).concat(Config.LowManaSkill).indexOf(skillId) > -1) {
        delay(300);
      }

      return false;
    }

    if (skillId === undefined) {
      throw new Error("Skill.cast: Must supply a skill ID");
    }

    if (hand === undefined) {
      hand = 0;
    }

    if (x === undefined) {
      x = me.x;
    }

    if (y === undefined) {
      y = me.y;
    }

    if (!this.setSkill(skillId, hand, item)) {
      return false;
    }

    if (Config.PacketCasting > 1) {
      switch (typeof x) {
      case "number":
        Packet.castSkill(hand, x, y);
        delay(250);

        break;
      case "object":
        Packet.unitCast(hand, x);
        delay(250);

        break;
      }
      
    } else {
      let clickType;
      let shift;

      switch (hand) {
      case 0: // Right hand + No Shift
        clickType = 3;
        shift = 0;

        break;
      case 1: // Left hand + Shift
        clickType = 0;
        shift = 1;

        break;
      case 2: // Left hand + No Shift
        clickType = 0;
        shift = 0;

        break;
      case 3: // Right hand + Shift
        clickType = 3;
        shift = 1;

        break;
      }

      MainLoop:
      for (let n = 0; n < 3; n += 1) {
        if (typeof x === "object") {
          clickMap(clickType, shift, x);
        } else {
          clickMap(clickType, shift, x, y);
        }

        delay(20);

        if (typeof x === "object") {
          clickMap(clickType + 2, shift, x);
        } else {
          clickMap(clickType + 2, shift, x, y);
        }

        for (let i = 0; i < 8; i += 1) {
          if (me.attacking) {
            break MainLoop;
          }

          delay(20);
        }
      }

      while (me.attacking) {
        delay(10);
      }
    }

    if (this.isTimed(skillId)) { // account for lag, state 121 doesn't kick in immediately
      for (let i = 0; i < 10; i += 1) {
        if ([4, 9].indexOf(me.mode) > -1) {
          break;
        }

        if (me.getState(121)) {
          break;
        }

        delay(10);
      }
    }

    return true;
  },

  /**
   * Assigns a skill to the requested hand if it is not already assigned.
   * @param {number} skillId - Skill ID.
   * @param {number} [hand=0] - Hand selection.
   * @param {ItemUnit} [item] - Item that provides a charged skill.
   * @returns {boolean} Whether the skill was assigned or already selected.
   */
  setSkill: function (skillId, hand, item) {
    // Check if the skill is already set
    if (me.getSkill(hand === 0 ? 2 : 3) === skillId) {
      return true;
    }

    if (!item && !me.getSkill(skillId, 1)) {
      return false;
    }

    // Charged skills must be cast from right hand
    if (hand === undefined || hand === 3 || item) {
      item && hand !== 0 && print("[ÿc9Warningÿc0] [Misc.js] :: Charged skills must be cast from the right hand.");
      hand = 0;
    }

    if (me.setSkill(skillId, hand, item)) {
      return true;
    }

    return false;
  },

  /**
   * Checks whether a skill has a casting cooldown.
   * @param {number} skillId - Skill ID.
   * @returns {boolean} Whether the skill is timed.
   */
  isTimed: function (skillId) {
    return [15, 25, 27, 51, 56, 59, 62, 64, 121, 225, 223, 228, 229, 234, 244, 247, 249, 250, 256, 268, 275, 277, 279].indexOf(skillId) > -1;
  },

  /**
   * Checks whether the skill can be used in the player's current wereform.
   * @param {number} skillId - Skill ID.
   * @returns {boolean} Whether the skill is valid in the current form.
   */
  wereFormCheck: function (skillId) {
    if (!me.getState(139) && !me.getState(140)) {
      return true;
    }

    // Can be cast by both
    if ([0, 1, 221, 222, 226, 227, 231, 236, 237, 239, 241, 242, 246, 247, 249].indexOf(skillId) > -1) {
      return true;
    }

    // Can be cast by werewolf only
    if (me.getState(139) && [223, 232, 238, 248].indexOf(skillId) > -1) {
      return true;
    }

    // Can be cast by werebear only
    if (me.getState(140) && [228, 233, 243].indexOf(skillId) > -1) {
      return true;
    }

    return false;
  },

  /**
   * Checks whether a skill can be cast in town.
   * @param {number} skillId - Skill ID.
   * @returns {boolean} Whether the skill is allowed in town.
   */
  townSkill: function (skillId) {
    return [32, 40, 43, 50, 52, 58, 60, 68, 75, 85, 94, 117, 221, 222, 226, 227, 235, 236, 237, 246, 247, 258, 267, 268, 277, 278, 279].indexOf(skillId) > -1;
  },

  manaCostList: {},

  /**
   * Gets and caches a skill's mana cost at the player's current skill level.
   * @param {number} skillId - Skill ID.
   * @returns {number} Mana cost.
   */
  getManaCost: function (skillId) {
    if (skillId < 6) {
      return 0;
    }

    if (this.manaCostList.hasOwnProperty(skillId)) {
      return this.manaCostList[skillId];
    }

    const skillLvl = me.getSkill(skillId, 1);
    const effectiveShift = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];

    // Correction for skills that need less mana with levels (kolton)
    const lvlmana = getBaseStat(3, skillId, "lvlmana") === 65535 ? -1 : getBaseStat(3, skillId, "lvlmana");
    const ret = Math.max((getBaseStat(3, skillId, "mana") + lvlmana * (skillLvl - 1)) * (effectiveShift[getBaseStat(3, skillId, "manashift")] / 256), getBaseStat(3, skillId, "minmana"));

    if (!this.manaCostList.hasOwnProperty(skillId)) {
      this.manaCostList[skillId] = ret;
    }

    return ret;
  }
};

var Item = {
  /**
   * Checks whether auto-equip is enabled and the item has a positive tier.
   * @param {ItemUnit} item - Item to check.
   * @returns {boolean} Whether the item has an auto-equip tier.
   */
  hasTier: function (item) {
    return Config.AutoEquip && NTIP.GetTier(item) > 0;
  },

  /**
   * Checks whether the player can equip an identified item.
   * @param {ItemUnit} item - Item to check.
   * @returns {boolean} Whether the item meets the player's requirements.
   */
  canEquip: function (item) {
    if (item.type !== 4) { // Not an item
      return false;
    }

    if (!item.getFlag(0x10)) { // Unid item
      return false;
    }

    // Higher requirements
    if (item.getStat(92) > me.getStat(12)
      || item.dexreq > me.getStat(2)
      || item.strreq > me.getStat(0)
    ) {
      return false;
    }

    return true;
  },

  /**
   * Equips an item and stores or drops the displaced item.
   * @param {ItemUnit} item - Item to equip.
   * @param {number} bodyLoc - Equipment slot.
   * @returns {boolean} Whether the item was equipped.
   */
  equip: function (item, bodyLoc) {
    if (!this.canEquip(item)) {
      return false;
    }

    // Already equipped in the right slot
    if (item.mode === 1 && item.bodylocation === bodyLoc) {
      return true;
    }

    if (item.location === 7) {
      if (!Town.openStash()) {
        return false;
      }
    }

    let cursorItem;

    for (let i = 0; i < 3; i += 1) {
      if (item.toCursor()) {
        clickItem(0, bodyLoc);
        delay(me.ping * 2 + 500);

        if (item.bodylocation === bodyLoc) {
          if (getCursorType() === 3) {
            //Misc.click(0, 0, me);

            cursorItem = getUnit(100);

            if (cursorItem) {
              if (!Storage.Inventory.CanFit(cursorItem) || !Storage.Inventory.MoveTo(cursorItem)) {
                cursorItem.drop();
              }
            }
          }

          return true;
        }
      }
    }

    return false;
  },

  /**
   * Gets a summary of the item currently equipped in a body slot.
   * @param {number} bodyLoc - Equipment slot.
   * @returns {{bodylocation: number, name: string | number, classid: number, tier: number}} Equipped item data, or sentinel values when the slot is empty.
   */
  getEquippedItem: function (bodyLoc) {
    const item = me.getItem();

    if (item) {
      do {
        if (item.bodylocation === bodyLoc && item.location === 1) {
          return {
            bodylocation: item.bodylocation,
            name: item.name,
            classid: item.classid,
            tier: NTIP.GetTier(item)
          };
        }
      } while (item.getNext());
    }

    // Don't have anything equipped in there
    return {
      bodylocation: -1,
      name: -1,
      classid: -1,
      tier: -1
    };
  },

  /**
   * Gets the equipment slots compatible with an item's type.
   * @param {ItemUnit} item - Item to check.
   * @returns {number[] | false} Compatible body slots, or false if unsupported.
   */
  getBodyLoc: function (item) {
    let bodyLoc;

    switch (item.itemType) {
    case 2: // Shield
    case 69: // Voodoo Heads
    case 70: // Auric Shields
      bodyLoc = 5;

      break;
    case 3: // Armor
      bodyLoc = 3;

      break;
    case 5: // Arrows
    case 6: // Bolts
      bodyLoc = 5;

      break;
    case 10: // Ring
      bodyLoc = [6, 7];

      break;
    case 12: // Amulet
      bodyLoc = 2;

      break;
    case 15: // Boots
      bodyLoc = 9;

      break;
    case 16: // Gloves
      bodyLoc = 10;

      break;
    case 19: // Belt
      bodyLoc = 8;

      break;
    case 37: // Helm
    case 71: // Barb Helm
    case 72: // Druid Pelt
    case 75: // Circlet
      bodyLoc = 1;

      break;
    case 24: //
    case 25: //
    case 26: //
    case 27: //
    case 28: //
    case 29: //
    case 30: //
    case 31: //
    case 32: //
    case 33: //
    case 34: //
    case 35: //
    case 36: //
    case 42: //
    case 43: //
    case 44: //
    case 67: // Handtohand (Assasin Claw)
    case 68: //
    case 69: //
    case 85: //
    case 86: //
    case 87: //
    case 88: //
      bodyLoc = 4;

      break;
    default:
      return false;
    }

    if (typeof bodyLoc === "number") {
      bodyLoc = [bodyLoc];
    }

    return bodyLoc;
  },

  /**
   * Checks whether a tiered item can replace an equipped item and meets requirements.
   * @param {ItemUnit} item - Item to check.
   * @param {number} lvlReq - Required character level.
   * @param {number} tier - Item tier.
   * @returns {boolean} Whether the item should be kept for auto-equip.
   */
  autoEquipCheckTier: function (item, lvlReq, tier) {
    if (!Config.AutoEquip) {
      return false;
    }

    const bodyLoc = this.getBodyLoc(item);

    // Higher requirements
    if (lvlReq > me.getStat(12)
      || item.dexreq > me.getStat(2)
      || item.strreq > me.getStat(0)
    ) {
      return false;
    }

    if (tier > 0 && bodyLoc) {
      for (let i = 0; i < bodyLoc.length; i += 1) {
        // Low tier items shouldn't be kept if they can't be equipped
        if (tier > this.getEquippedItem(bodyLoc[i]).tier) {
          return true;
        }
      }
    }

    return false;
  },

  /**
   * Checks whether an item should be kept for auto-equip.
   * @param {ItemUnit} item - Item to check.
   * @param {number} [tier] - Item tier; calculated when omitted.
   * @returns {boolean} Whether the item passes the auto-equip check.
   */
  autoEquipCheck: function (item, tier) {
    if (!Config.AutoEquip) {
      return true;
    }

    if (tier === undefined) {
      tier = NTIP.GetTier(item);
    }

    const bodyLoc = this.getBodyLoc(item);

    if (tier > 0 && bodyLoc) {
      for (let i = 0; i < bodyLoc.length; i += 1) {
        // Low tier items shouldn't be kept if they can't be equipped
        if (tier > this.getEquippedItem(bodyLoc[i]).tier && (this.canEquip(item) || !item.getFlag(0x10))) {
          return true;
        }
      }
    }

    // Sell/ignore low tier items, keep high tier
    if (tier > 0 && tier < 1000) {
      return false;
    }

    return false;
  },

  /**
   * Equips eligible player items and logs successful equipment changes.
   * @returns {boolean} Whether the auto-equip pass completed.
   */
  autoEquip: function () {
    if (!Config.AutoEquip) {
      return true;
    }

    const items = me.findItems(-1, 0);

    if (!items) {
      return false;
    }

    /**
     * Sorts candidate items so equippable items are considered first.
     * @param {ItemUnit} a - First item.
     * @param {ItemUnit} b - Second item.
     * @returns {number} Sort order.
     */
    function sortEq (a, b) {
      if (Item.canEquip(a)) {
        return -1;
      }

      if (Item.canEquip(b)) {
        return 1;
      }

      return 0;
    }

    me.cancel();

    // Remove items without tier
    for (let i = 0; i < items.length; i += 1) {
      if (NTIP.GetTier(items[i]) === 0) {
        items.splice(i, 1);

        i -= 1;
      }
    }

    while (items.length > 0) {
      items.sort(sortEq);

      const tier = NTIP.GetTier(items[0]);
      const bodyLoc = this.getBodyLoc(items[0]);

      if (tier > 0 && bodyLoc) {
        for (let j = 0; j < bodyLoc.length; j += 1) {
          const equippedItem = this.getEquippedItem(bodyLoc[j]);

          // khalim's will adjustment
          if ([3, 7].indexOf(items[0].location) > -1
            && tier > equippedItem.tier
            && equippedItem.classid !== 174
          ) {
            if (!items[0].getFlag(0x10)) { // unid
              const tome = me.findItem(519, 0, 3);

              if (tome && tome.getStat(70) > 0) {
                if (items[0].location === 7) {
                  Town.openStash();
                }

                Town.identifyItem(items[0], tome);
              }
            }

            const gid = items[0].gid;

            print("[ÿc7AutoEquipÿc0] Equip [" + bodyLoc[j] + "]: " + Pickit.itemColor(items[0]) + items[0].name.trim() + " ÿc0(tier " + tier + ")");
            //print("Remove " + Pickit.itemColor(equippedItem) + equippedItem.name + " ÿc0(tier " + equippedItem.tier + ")");

            if (this.equip(items[0], bodyLoc[j])) {
              Misc.logItem("Equipped", me.getItem(-1, -1, gid), "Tier: " + tier);
            }

            break;
          }
        }
      }

      items.shift();
    }

    return true;
  }
};

var Misc = {
  charClass: ["Amazon", "Sorceress", "Necromancer", "Paladin", "Barbarian", "Druid", "Assassin"],
  difficultyString: ["Normal", "Nightmare", "Hell"],

  /**
   * Performs a mouse click and releases the button on a unit, coordinate, or the player.
   * @param {number} button - Mouse button code.
   * @param {number} shift - Whether to hold Shift.
   * @param {number | Unit} [x] - Target x-coordinate or unit.
   * @param {number} [y] - Target y-coordinate.
   * @returns {boolean} Whether the click sequence was performed.
   */
  click: function (button, shift, x, y) {
    if (arguments.length < 2) {
      throw new Error("Misc.click(): Needs at least 2 arguments.");
    }

    while (!me.gameReady) {
      delay(100);
    }

    switch (arguments.length) {
    case 2:
      me.blockMouse = true;

      clickMap(button, shift, me.x, me.y);
      delay(20);
      clickMap(button + 2, shift, me.x, me.y);

      me.blockMouse = false;

      break;
    case 3:
      if (typeof (x) !== "object") {
        throw new Error("Misc.click(): Third arg must be a Unit.");
      }

      me.blockMouse = true;

      clickMap(button, shift, x);
      delay(20);
      clickMap(button + 2, shift, x);

      me.blockMouse = false;

      break;
    case 4:
      me.blockMouse = true;

      clickMap(button, shift, x, y);
      delay(20);
      clickMap(button + 2, shift, x, y);

      me.blockMouse = false;

      break;
    }

    return true;
  },

  /**
   * Checks whether a named player is in the local player's party.
   * @param {string} name - Player name.
   * @returns {boolean} Whether the player is in the party.
   */
  inMyParty: function (name) {
    if (me.name === name) {
      return true;
    }

    while (!me.gameReady) {
      delay(100);
    }

    let player;
    let myPartyId;

    try {
      player = getParty();

      if (!player) {
        return false;
      }

      myPartyId = player.partyid;
      player = getParty(name); // May throw an error

      if (player && player.partyid !== 65535 && player.partyid === myPartyId) {
        return true;
      }

    } catch (e) {
      player = getParty();

      if (player) {
        myPartyId = player.partyid;

        while (player.getNext()) {
          if (player.partyid !== 65535 && player.partyid === myPartyId) {
            return true;
          }
        }
      }
    }

    return false;
  },

  /**
   * Counts living player units currently present in the game area.
   * @returns {number} Number of nearby living players.
   */
  getNearbyPlayerCount: function () {
    const player = getUnit(0);
    let count = 0;

    if (player) {
      do {
        if (!player.dead) {
          count += 1;
        }
      } while (player.getNext());
    }

    return count;
  },

  /**
   * Counts players listed in the current party roster.
   * @returns {number} Number of players in the game.
   */
  getPlayerCount: function () {
    const party = getParty();
    let count = 0;

    if (party) {
      do {
        count += 1;
      } while (party.getNext());
    }

    return count;
  },

  /**
   * Moves to and opens a chest unit.
   * @param {Unit} unit - Chest unit to open.
   * @returns {boolean} Whether the chest is open.
   */
  openChest: function (unit) {
    // Skip invalid and Countess chests
    if (!unit || unit.x === 12526 || unit.x === 12565) {
      return false;
    }

    // already open
    if (unit.mode) {
      return true;
    }

    // locked chest, no keys
    if (me.classid !== 6 && unit.islocked && !me.findItem(543, 0, 3)) {
      return false;
    }

    for (let i = 0; i < 3; i += 1) {
      if (Pather.moveTo(unit.x + 1, unit.y + 2, 3) && getDistance(me, unit.x + 1, unit.y + 2) < 5) {
        if (i === 2) {
          Misc.click(0, 0, unit);
        } else {
          sendPacket(1, 0x13, 4, unit.type, 4, unit.gid);
        }
      }

      const tick = getTickCount();

      while (getTickCount() - tick < 1000) {
        if (unit.mode) {
          return true;
        }

        delay(10);
      }
    }

    if (!me.idle) {
      Misc.click(0, 0, me.x, me.y); // Click to stop walking in case we got stuck
    }

    return false;
  },

  /**
   * Finds preset chest objects in an area and opens them.
   * @param {number} [area=me.area] - Area ID to search.
   * @param {number[]} [chestIds] - Preset object IDs to include.
   * @returns {boolean} Whether the area scan completed.
   */
  openChestsInArea: function (area, chestIds) {
    if (!area) {
      area = me.area;
    }

    // testing
    if (area !== me.area) {
      Pather.journeyTo(area);
    }

    const presetUnits = getPresetUnits(area, 2);

    if (!chestIds) {
      chestIds = [
        5, 6, 87, 104, 105, 106, 107, 143, 140, 141, 144, 146, 147, 148, 176, 177, 181, 183, 198, 240, 241,
        242, 243, 329, 330, 331, 332, 333, 334, 335, 336, 354, 355, 356, 371, 387, 389, 390, 391, 397, 405,
        406, 407, 413, 420, 424, 425, 430, 431, 432, 433, 454, 455, 501, 502, 504, 505, 580, 581
      ];
    }

    if (!presetUnits) {
      return false;
    }

    const coords = [];

    while (presetUnits.length > 0) {
      if (chestIds.indexOf(presetUnits[0].id) > -1) {
        coords.push({
          x: presetUnits[0].roomx * 5 + presetUnits[0].x,
          y: presetUnits[0].roomy * 5 + presetUnits[0].y
        });
      }

      presetUnits.shift();
    }

    while (coords.length) {
      coords.sort(Sort.units);
      Pather.moveToUnit(coords[0], 1, 2);
      this.openChests(Config.OpenChestsRange);

      for (let i = 0; i < coords.length; i += 1) {
        if (getDistance(coords[i].x, coords[i].y, coords[0].x, coords[0].y) < 20) {
          coords.shift();
        }
      }
    }

    return true;
  },

  /**
   * Opens nearby containers and picks up their drops.
   * @param {number} [range=15] - Maximum distance to search.
   * @param {boolean} [all=false] - Whether to include all supported container types.
   * @returns {boolean} Whether the scan completed.
   */
  openChests: function (range, all) {
    if (!range) {
      range = 15;
    }

    let containers = ["chest", "chest3", "armorstand", "weaponrack"];

    // Testing all container code
    if (Config.OpenChests === 2 || all) {
      containers = [
        "chest", "loose rock", "hidden stash", "loose boulder", "corpseonstick", "casket", "armorstand", "weaponrack", "barrel", "holeanim", "tomb2",
        "tomb3", "roguecorpse", "ratnest", "corpse", "goo pile", "largeurn", "urn", "chest3", "jug", "skeleton", "guardcorpse", "sarcophagus", "object2",
        "cocoon", "basket", "stash", "hollow log", "hungskeleton", "pillar", "skullpile", "skull pile", "jar3", "jar2", "jar1", "bonechest", "woodchestl",
        "woodchestr", "barrel wilderness", "burialchestr", "burialchestl", "explodingchest", "chestl", "chestr", "groundtomb", "icecavejar1", "icecavejar2",
        "icecavejar3", "icecavejar4", "deadperson", "deadperson2", "evilurn", "tomb1l", "tomb3l", "groundtombl"
      ];
    }

    const unitList = [];
    let unit = getUnit(2);

    if (unit) {
      do {
        if (unit.name && unit.mode === 0
          && getDistance(me.x, me.y, unit.x, unit.y) <= range
          && containers.indexOf(unit.name.toLowerCase()) > -1
        ) {
          unitList.push(copyUnit(unit));
        }
      } while (unit.getNext());
    }

    while (unitList.length > 0) {
      unitList.sort(Sort.units);
      unit = unitList.shift();

      if (unit && (Pather.useTeleport() || !checkCollision(me, unit, 0x4)) && this.openChest(unit)) {
        Pickit.pickItems();
      }
    }

    return true;
  },

  shrineStates: false,

  /**
   * Scans for configured nearby shrines and uses eligible ones.
   * @param {number} [range] - Search radius; defaults according to teleport availability.
   * @returns {boolean} Whether the shrine scan was performed.
   */
  scanShrines: function (range) {
    if (!Config.ScanShrines.length) {
      return false;
    }

    if (!range) {
      range = Pather.useTeleport() ? 25 : 15;
    }

    // Initiate shrine states
    if (!this.shrineStates) {
      this.shrineStates = [];

      for (let i = 0; i < Config.ScanShrines.length; i += 1) {
        switch (Config.ScanShrines[i]) {
        case 0: // None
        case 1: // Refilling
        case 2: // Health
        case 3: // Mana
        case 4: // Health Exchange (doesn't exist)
        case 5: // Mana Exchange (doesn't exist)
        case 16: // Enirhs (doesn't exist)
        case 17: // Portal
        case 18: // Gem
        case 19: // Fire
        case 20: // Monster
        case 21: // Exploding
        case 22: // Poison
          this.shrineStates[i] = 0; // no state

          break;
        case 6: // Armor
        case 7: // Combat
        case 8: // Resist Fire
        case 9: // Resist Cold
        case 10: // Resist Lightning
        case 11: // Resist Poison
        case 12: // Skill
        case 13: // Mana Recharge
        case 14: // Stamina
        case 15: // Experience
          // Both states and shrines are arranged in same order with armor shrine starting at 128
          this.shrineStates[i] = Config.ScanShrines[i] + 122;

          break;
        }
      }
    }

    const shrineList = [];
    const shrine = getUnit(2, "shrine");

    let index = -1;

    if (shrine) {
      // Build a list of nearby shrines
      do {
        if (shrine.mode === 0 && getDistance(me.x, me.y, shrine.x, shrine.y) <= range) {
          shrineList.push(copyUnit(shrine));
        }
      } while (shrine.getNext());

      // Check if we have a shrine state, store its index if yes
      for (let i = 0; i < this.shrineStates.length; i += 1) {
        if (me.getState(this.shrineStates[i])) {
          index = i;

          break;
        }
      }

      for (let i = 0; i < Config.ScanShrines.length; i += 1) {
        for (let j = 0; j < shrineList.length; j += 1) {
          // Get the shrine if we have no active state or to refresh current state or if the shrine has no state
          // Don't override shrine state with a lesser priority shrine
          if (index === -1 || i <= index || this.shrineStates[i] === 0) {
            if (shrineList[j].objtype === Config.ScanShrines[i]
              && (Pather.useTeleport() || !checkCollision(me, shrineList[j], 0x4))
            ) {
              this.getShrine(shrineList[j]);

              // Gem shrine - pick gem
              if (Config.ScanShrines[i] === 18) {
                Pickit.pickItems();
              }
            }
          }
        }
      }
    }

    return true;
  },

  /**
   * Moves to and activates a shrine.
   * @param {Unit} unit - Shrine unit to activate.
   * @returns {boolean} Whether the shrine was activated.
   */
  getShrine: function (unit) {
    if (unit.mode) {
      return false;
    }

    for (let i = 0; i < 3; i += 1) {
      if (getDistance(me, unit) < 4 || Pather.moveToUnit(unit, 3, 0)) {
        Misc.click(0, 0, unit);
        //unit.interact();
      }

      const tick = getTickCount();

      while (getTickCount() - tick < 1000) {
        if (unit.mode) {
          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Searches preset shrine locations in an area for the requested shrine type.
   * @param {number} area - Area ID to search.
   * @param {number} type - Shrine object type.
   * @param {boolean} [use=false] - Whether to activate the shrine when found.
   * @returns {boolean} Whether a matching shrine was found and, if requested, used.
   */
  getShrinesInArea: function (area, type, use) {
    const shrineIds = [2, 81, 83];
    const shrineLocs = [];

    const unit = getPresetUnits(area);

    if (unit) {
      for (let i = 0; i < unit.length; i += 1) {
        if (shrineIds.indexOf(unit[i].id) > -1) {
          shrineLocs.push([unit[i].roomx * 5 + unit[i].x, unit[i].roomy * 5 + unit[i].y]);
        }
      }
    }

    while (shrineLocs.length > 0) {
      shrineLocs.sort(Sort.points);

      const coords = shrineLocs.shift();
      Pather.moveTo(coords[0], coords[1], 2);
      const shrine = getUnit(2, "shrine");

      if (shrine) {
        do {
          if (shrine.objtype === type && shrine.mode === 0) {
            Pather.moveTo(shrine.x - 2, shrine.y - 2);

            if (!use || this.getShrine(shrine)) {
              return true;
            }
          }
        } while (shrine.getNext());
      }
    }

    return false;
  },

  /**
   * Formats an item's description with colors and item level.
   * @param {ItemUnit} unit - Item whose description to format.
   * @returns {string} Formatted item description, or an empty string if unavailable.
   */
  getItemDesc: function (unit) {
    let desc = unit.description;
    let stringColor = "";

    if (!desc) {
      return "";
    }

    desc = desc.split("\n");

    // Lines are normally in reverse. Add color tags if needed and reverse order.
    for (let i = 0; i < desc.length; i += 1) {
      if (desc[i].indexOf(getLocaleString(3331)) > -1) { // Remove sell value
        desc.splice(i, 1);

        i -= 1;
      } else {
        // Add color info
        if (!desc[i].match(/^(y|ÿ)c/)) {
          desc[i] = stringColor + desc[i];
        }

        // Find and store new color info
        const index = desc[i].lastIndexOf("ÿc");

        if (index > -1) {
          stringColor = desc[i].substring(index, index + "ÿ".length + 2);
        }
      }

      desc[i] = desc[i].replace(/(y|ÿ)c([0-9!"+<:;.*])/g, "\\xffc$2");
    }

    if (desc[desc.length - 1]) {
      desc[desc.length - 1] = desc[desc.length - 1].trim() + " (" + unit.ilvl + ")";
    }

    desc = desc.reverse().join("\n");

    return desc;
  },

  /**
   * Gets the socket contents in display order.
   * @param {ItemUnit} unit - Socketed item.
   * @returns {string[]} Socket item codes, using "gemsocket" for empty sockets.
   */
  getItemSockets: function (unit) {
    const sockets = unit.getStat(194);
    const subItems = unit.getItems();

    let tempArray = [];

    if (subItems) {
      switch (unit.sizex) {
      case 2:
        switch (unit.sizey) {
        case 3: // 2 x 3
          switch (sockets) {
          case 4:
            tempArray = [subItems[0], subItems[3], subItems[2], subItems[1]];

            break;
          case 5:
            tempArray = [subItems[1], subItems[4], subItems[0], subItems[3], subItems[2]];

            break;
          case 6:
            tempArray = [subItems[0], subItems[3], subItems[1], subItems[4], subItems[2], subItems[5]];

            break;
          }

          break;
        case 4: // 2 x 4
          switch (sockets) {
          case 5:
            tempArray = [subItems[1], subItems[4], subItems[0], subItems[3], subItems[2]];

            break;
          case 6:
            tempArray = [subItems[0], subItems[3], subItems[1], subItems[4], subItems[2], subItems[5]];

            break;
          }

          break;
        }

        break;
      }

      if (tempArray.length === 0 && subItems.length > 0) {
        tempArray = subItems.slice(0);
      }
    }

    let code;

    for (let i = 0; i < sockets; i += 1) {
      if (tempArray[i]) {
        code = tempArray[i].code;

        if ([10, 12, 58, 82, 83, 84].indexOf(tempArray[i].itemType) > -1) {
          code += (tempArray[i].gfx + 1);
        }

      } else {
        code = "gemsocket";
      }

      tempArray[i] = code;
    }

    return tempArray;
  },

  useItemLog: true, // Might be a bit dirty

  /**
   * Writes an item event to the configured item log.
   * @param {string} action - Item action label.
   * @param {ItemUnit} unit - Item being logged.
   * @param {string} [text] - Optional contextual text.
   * @returns {boolean} Whether the item was logged.
   */
  itemLogger: function (action, unit, text) {
    if (!Config.ItemInfo || !this.useItemLog) {
      return false;
    }

    const date = new Date();
    const dateString = "[" + new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0, -5).replace(/-/g, "/").replace("T", " ") + "]";

    let desc;

    switch (action) {
    case "Sold":
      if (Config.ItemInfoQuality.indexOf(unit.quality) === -1) {
        return false;
      }

      desc = this.getItemDesc(unit).split("\n").join(" | ").replace(/(\\xff|ÿ)c[0-9!"+<:;.*]/gi, "").trim();

      break;
    case "Kept":
    case "Field Kept":
    case "Runeword Kept":
    case "Cubing Kept":
    case "Shopped":
    case "Gambled":
    case "Dropped":
      desc = this.getItemDesc(unit).split("\n").join(" | ").replace(/(\\xff|ÿ)c[0-9!"+<:;.*]|\/|\\/gi, "").trim();

      break;
    case "No room for":
      desc = unit.name;

      break;
    default:
      desc = unit.fname.split("\n").reverse().join(" ").replace(/(\\xff|ÿ)c[0-9!"+<:;.*]|\/|\\/gi, "").trim();

      break;
    }

    return this.fileAction("logs/ItemLog.txt", 2, dateString + " <" + me.profile + "> <" + action + "> (" + Pickit.itemQualityToName(unit.quality) + ") " + desc + (text ? " {" + text + "}" : "") + "\n");
  },

  /**
   * Sends item details and socket contents to the manager's item log.
   * @param {string} action - Item action label.
   * @param {ItemUnit} unit - Item being logged.
   * @param {string} [keptLine] - Optional pick-list line associated with the item.
   * @returns {boolean} Whether the item was logged.
   */
  logItem: function (action, unit, keptLine) {
    if (!this.useItemLog) {
      return false;
    }

    if (!Config.LogKeys && ["pk1", "pk2", "pk3"].indexOf(unit.code) > -1) {
      return false;
    }

    if (!Config.LogOrgans && ["dhn", "bey", "mbr"].indexOf(unit.code) > -1) {
      return false;
    }

    if (!Config.LogLowRunes && ["r01", "r02", "r03", "r04", "r05", "r06", "r07", "r08", "r09", "r10", "r11", "r12", "r13", "r14"].indexOf(unit.code) > -1) {
      return false;
    }

    if (!Config.LogMiddleRunes && ["r15", "r16", "r17", "r18", "r19", "r20", "r21", "r22", "r23"].indexOf(unit.code) > -1) {
      return false;
    }

    if (!Config.LogHighRunes && ["r24", "r25", "r26", "r27", "r28", "r29", "r30", "r31", "r32", "r33"].indexOf(unit.code) > -1) {
      return false;
    }

    if (!Config.LogLowGems && ["gcv", "gcy", "gcb", "gcg", "gcr", "gcw", "skc", "gfv", "gfy", "gfb", "gfg", "gfr", "gfw", "skf", "gsv", "gsy", "gsb", "gsg", "gsr", "gsw", "sku"].indexOf(unit.code) > -1) {
      return false;
    }

    if (!Config.LogHighGems && ["gzv", "gly", "glb", "glg", "glr", "glw", "skl", "gpv", "gpy", "gpb", "gpg", "gpr", "gpw", "skz"].indexOf(unit.code) > -1) {
      return false;
    }

    for (let i = 0; i < Config.SkipLogging.length; i += 1) {
      if (Config.SkipLogging[i] === unit.classid || Config.SkipLogging[i] === unit.code) {
        return false;
      }
    }

    const name = unit.fname.split("\n").reverse().join(" ").replace(/ÿc[0-9!"+<:;.*]|\/|\\/g, "").trim();
    let desc = this.getItemDesc(unit);
    const color = unit.getColor();

    let lastArea;

    if (action.match("kept", "i")) {
      lastArea = DataFile.getStats().lastArea;

      if (lastArea) {
        desc += ("\n\\xffc0Area: " + lastArea);
      }
    }

    let code;

    if (unit.getFlag(0x10)) {
      switch (unit.quality) {
      case 5: // Set
        switch (unit.classid) {
        case 27: // Angelic Sabre
          code = "inv9sbu";

          break;
        case 74: // Arctic Short War Bow
          code = "invswbu";

          break;
        case 308: // Berserker's Helm
          code = "invhlmu";

          break;
        case 330: // Civerb's Large Shield
          code = "invlrgu";

          break;
        case 31: // Cleglaw's Long Sword
        case 227: // Szabi's Cryptic Sword
          code = "invlsdu";

          break;
        case 329: // Cleglaw's Small Shield
          code = "invsmlu";

          break;
        case 328: // Hsaru's Buckler
          code = "invbucu";

          break;
        case 306: // Infernal Cap or Sander's Cap
          code = "invcapu";

          break;
        case 30: // Isenhart's Broad Sword
          code = "invbsdu";

          break;
        case 309: // Isenhart's Full Helm
          code = "invfhlu";

          break;
        case 333: // Isenhart's Gothic Shield
          code = "invgtsu";

          break;
        case 326: // Milabrega's Ancient Armor
        case 442: // Immortal King's Sacred Armor
          code = "invaaru";

          break;
        case 331: // Milabrega's Kite Shield
          code = "invkitu";

          break;
        case 332: // Sigon's Tower Shield
          code = "invtowu";

          break;
        case 325: // Tancred's Full Plate Mail
          code = "invfulu";

          break;
        case 3: // Tancred's Military Pick
          code = "invmpiu";

          break;
        case 113: // Aldur's Jagged Star
          code = "invmstu";

          break;
        case 234: // Bul-Kathos' Colossus Blade
          code = "invgsdu";

          break;
        case 372: // Griswold's Ornate Plate
          code = "invxaru";

          break;
        case 366: // Heaven's Cuirass
        case 215: // Heaven's Reinforced Mace
        case 449: // Heaven's Ward
        case 426: // Heaven's Spired Helm
          code = "inv" + unit.code + "s";

          break;
        case 357: // Hwanin's Grand Crown
          code = "invxrnu";

          break;
        case 195: // Natalya's Scissors Suwayyah
          code = "invskru";

          break;
        case 395: // Natalya's Grim Helm
        case 465: // Trang-Oul's bone visage
          code = "invbhmu";

          break;
        case 261: // Naj's Elder Staff
          code = "invcstu";

          break;
        case 375: // Orphan's Round Shield
          code = "invxmlu";

          break;
        case 12: // Sander's Bone Wand
          code = "invbwnu";

          break;
        }

        break;
      case 7: // Unique
        for (let i = 0; i < 401; i += 1) {
          if (unit.code === getBaseStat(17, i, 4).trim()
            && unit.fname.split("\n").reverse()[0].indexOf(getLocaleString(getBaseStat(17, i, 2))) > -1
          ) {
            code = getBaseStat(17, i, "invfile");

            break;
          }
        }

        break;
      }
    }

    if (!code) {
      if (["ci2", "ci3"].indexOf(unit.code) > -1) { // Tiara/Diadem
        code = unit.code;
      } else {
        code = getBaseStat(0, unit.classid, "normcode") || unit.code;
      }

      code = code.replace(" ", "");

      if ([10, 12, 58, 82, 83, 84].indexOf(unit.itemType) > -1) {
        code += (unit.gfx + 1);
      }
    }

    const sock = unit.getItem();

    if (sock) {
      do {
        if (sock.itemType === 58) {
          desc += "\n\n";
          desc += this.getItemDesc(sock);
        }
      } while (sock.getNext());
    }

    if (keptLine) {
      desc += ("\n\\xffc0Line: " + keptLine);
    }

    desc += "$" + (unit.getFlag(0x400000) ? ":eth" : "");

    const itemObj = {
      title: action + " " + name,
      description: desc,
      image: code,
      textColor: unit.quality,
      itemColor: color,
      header: "",
      sockets: this.getItemSockets(unit)
    };

    D2Bot.printToItemLog(itemObj);

    return true;
  },

  /**
   * Checks whether an item class ID is excluded by the mule logger.
   * @param {number} id - Item class ID.
   * @returns {boolean} Whether the item should be skipped.
   */
  skipItem: function (id) {
    switch (id) {
    //case 549: // Horadric Cube
    case 0: // Hand Axe
    case 10: // Wand
    case 14: // Club
    case 25: // Shortsword
    case 47: // Javelin
    case 63: // Shortstaff
    case 175: // Katar
    case 328: // Buckler
    case 513: // Stamina Potion
    case 514: // Antidote Potion
    case 515: // Rejuvenation Potion
    case 516: // Full Rejuvenation Potion
    case 517: // Thawing Potion
    case 518: // Tome of Town Portal
    case 519: // Tome of Identify
    case 529: // Scroll of Town Portal
    case 530: // Scroll of Identify
    case 543: // Key
    case 587: // Minor Healing Potion
    case 588: // Light Healing Potion
    case 589: // Healing Potion
    case 590: // Great Healing Potion
    case 591: // Super Healing Potion
    case 592: // Minor Mana Potion
    case 593: // Light Mana Potion
    case 594: // Mana Potion
    case 595: // Greater Mana Potion
    case 596: // Super Mana Potion
      return true;
    }

    return false;
  },

  /**
   * Changes the player into werewolf or werebear form.
   * @param {string | number} mode - Form name or mode number (1 for wolf, 2 for bear).
   * @returns {boolean} Whether the requested form was reached.
   * @throws {Error} If the requested form is invalid.
   */
  shapeShift: function (mode) {
    let state;
    let skill;

    switch (mode.toString().toLowerCase()) {
    case "0":
      return false;
    case "1":
    case "werewolf":
      state = 139;
      skill = 223;

      break;
    case "2":
    case "werebear":
      state = 140;
      skill = 228;

      break;
    default:
      throw new Error("shapeShift: Invalid parameter");
    }

    if (me.getState(state)) {
      return true;
    }

    for (let i = 0; i < 3; i += 1) {
      Skill.cast(skill, 0);

      const tick = getTickCount();

      while (getTickCount() - tick < 2000) {
        if (me.getState(state)) {
          delay(250);

          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Changes the player back to human form.
   * @returns {boolean} Whether the player is in human form.
   */
  unShift: function () {
    if (me.getState(139) || me.getState(140)) {
      for (let i = 0; i < 3; i += 1) {
        Skill.cast(me.getState(139) ? 223 : 228);

        const tick = getTickCount();

        while (getTickCount() - tick < 2000) {
          if (!me.getState(139) && !me.getState(140)) {
            delay(250);

            return true;
          }

          delay(10);
        }
      }

    } else {
      return true;
    }

    return false;
  },

  /**
   * Clears an item from the cursor by moving it to inventory or stash, or dropping it.
   * @returns {boolean} Whether the cursor is clear.
   */
  cursorCheck: function () {
    if (me.itemoncursor) {
      const item = getUnit(100);

      if (item) {
        if (Storage.Inventory.CanFit(item) && Storage.Inventory.MoveTo(item)) {
          return true;
        }

        if (Storage.Stash.CanFit(item) && Storage.Stash.MoveTo(item)) {
          return true;
        }

        Misc.itemLogger("Dropped", item, "cursorCheck");

        if (item.drop()) {
          Pickit.pickItems();
          return true;
        }
      }

      return false;
    }

    return true;
  },

  /**
   * Checks whether the player should return to town for supplies or keys.
   * @returns {boolean} Whether a town check was broadcast.
   */
  townCheck: function () {
    // Can't tp from Uber-Tristram or when dead
    if (me.area === 136 || me.dead) {
      return false;
    }

    let check;
    let needHP = true;
    let needMP = true;

    if (Config.TownCheck && !me.inTown) {
      try {
        if (me.gold > 1000) {
          for (let i = 0; i < 4; i += 1) {
            if (Config.BeltColumn[i] === "hp" && Config.MinColumn[i] > 0) {
              const hpPot = me.getItem(-1, 2); // belt item

              if (hpPot) {
                do {
                  if (hpPot.code.indexOf("hp") > -1) {
                    needHP = false;

                    break;
                  }
                } while (hpPot.getNext());
              }

              if (needHP) {
                print("We need ÿc1Healing potions");
                me.overhead("We need ÿc1Healing potions");
                check = true;
              }
            }

            if (Config.BeltColumn[i] === "mp" && Config.MinColumn[i] > 0) {
              const mpPot = me.getItem(-1, 2); // belt item

              if (mpPot) {
                do {
                  if (mpPot.code.indexOf("mp") > -1) {
                    needMP = false;

                    break;
                  }
                } while (mpPot.getNext());
              }

              if (needMP) {
                print("We need ÿc3Mana potions");
                me.overhead("We need ÿc3Mana potions");
                check = true;
              }
            }
          }
        }

        if (Config.OpenChests && Town.needKeys()) {
          check = true;
        }

      } catch (e) {
        print("Error while Misc.townCheck(): " + e);
        check = false;
      }
    }

    if (check) {
      scriptBroadcast("townCheck");
      delay(500);

      return true;
    }

    return false;
  },

  /**
   * Logs the items carried by a named player.
   * @param {string} name - Player name.
   * @returns {boolean} Whether the player was found and inspected.
   */
  spy: function (name) {
    if (!isIncluded("oog.js")) {
      include("oog.js");
    }

    if (!isIncluded("common/prototypes.js")) {
      include("common/prototypes.js");
    }

    const unit = getUnit(-1, name);

    if (!unit) {
      print("player not found");
      return false;
    }

    const item = unit.getItem();

    if (item) {
      do {
        this.logItem(unit.name, item);
      } while (item.getNext());
    }

    return true;
  },

  // hopefully multi-thread and multi-profile friendly txt func
  /*
  fileAction: function (path, mode, msg) {
    let file;
    let contents = "";
    
    MainLoop:
    for (let i = 0; i < 30; i += 1) {
      try {
        file = File.open(path, mode);
        
        switch (mode) {
        case 0: // read
          contents = file.readLine();

          break MainLoop;
        case 1: // write
        case 2: // append
          file.write(msg);
          
          break MainLoop;
        }

      } catch (e) {
        print("Error in Misc.fileAction(): " + e);
      } finally {
        if (file) {
          file.close();
        }
      }
      
      delay(100);
    }
    
    return mode === 0 ? contents : true;
  }, */

  /**
   * Reads, writes, or appends text to a file, retrying on failure.
   * @param {string} path - File path.
   * @param {number} mode - Operation: 0 to read, 1 to write, or 2 to append.
   * @param {string} [msg] - Text to write or append.
   * @returns {string | boolean} File contents for reads; true for write and append operations.
   */
  fileAction: function (path, mode, msg) {
    let contents = "";

    MainLoop:
    for (let i = 0; i < 30; i += 1) {
      try {
        switch (mode) {
        case 0: // read
          contents = FileTools.readText(path);

          break MainLoop;
        case 1: // write
          FileTools.writeText(path, msg);

          break MainLoop;
        case 2: // append
          FileTools.appendText(path, msg);

          break MainLoop;
        }
      } catch (e) {
        print("Error in MainLoop while Misc.fileAction(): " + e);
      }

      delay(100);
    }

    return mode === 0 ? contents : true;
  },

  errorConsolePrint: true,
  screenshotErrors: false,

  /**
   * Reports a script error to the console and script error log.
   * @param {Error | string} error - Error object or error message.
   * @param {string} script - Script where the error occurred.
   * @returns {void}
   */
  errorReport: function (error, script) {
    const date = new Date();
    const dateString = "[" + new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0, -5).replace(/-/g, "/").replace("T", " ") + "]";

    let msg, oogmsg, filemsg;
    let source, stackLog = "";

    if (typeof error === "string") {
      msg = error;
      oogmsg = error.replace(/ÿc[0-9!"+<:;.*]/gi, "");
      filemsg = dateString + " <" + me.profile + "> " + error.replace(/ÿc[0-9!"+<:;.*]/gi, "") + "\n";
    } else {
      source = error.fileName.substring(error.fileName.lastIndexOf("\\") + 1, error.fileName.length);
      msg = "ÿc1Error in ÿc0" + script + " ÿc1(" + source + " line ÿc1" + error.lineNumber + "): ÿc1" + error.message;
      oogmsg = " Error in " + script + " (" + source + " #" + error.lineNumber + ") " + error.message + " (Area: " + me.area + ", Ping:" + me.ping + ", Game: " + me.gamename + ")";
      filemsg = dateString + " <" + me.profile + "> " + msg.replace(/ÿc[0-9!"+<:;.*]/gi, "") + "\n";

      if (error.hasOwnProperty("stack")) {
        let stack = error.stack;

        if (stack) {
          stack = stack.split("\n");

          if (stack && typeof stack === "object") {
            stack.reverse();
          }

          for (let i = 0; i < stack.length; i += 1) {
            if (stack[i]) {
              stackLog += stack[i].substr(0, stack[i].indexOf("@") + 1) + stack[i].substr(stack[i].lastIndexOf("\\") + 1, stack[i].length - 1);

              if (i < stack.length - 1) {
                stackLog += ", ";
              }
            }
          }
        }
      }

      if (stackLog) {
        filemsg += "Stack: " + stackLog + "\n";
      }
    }

    if (this.errorConsolePrint) {
      D2Bot.printToConsole(oogmsg, 10);
    }

    showConsole();
    print(msg);
    this.fileAction("logs/ScriptErrorLog.txt", 2, filemsg);

    if (this.screenshotErrors) {
      takeScreenshot();
      delay(500);
    }
  },

  /**
   * Writes a debug message when debugging is enabled.
   * @param {string} msg - Message to log.
   * @returns {void}
   */
  debugLog: function (msg) {
    if (!Config.Debug) {
      return;
    }

    debugLog(me.profile + ": " + msg);
  },

  /**
   * Selects a matching NPC dialog menu entry.
   * @param {number} id - Locale string ID for the menu entry.
   * @returns {boolean} Whether a matching menu entry was selected.
   */
  useMenu: function (id) {
    //print("useMenu " + getLocaleString(id));

    switch (id) {
    case 0x1507: // Resurrect (non-English dialog)
    case 0x0D44: // Trade (crash dialog)
      const npc = getInteractedNPC();

      if (npc) {
        npc.useMenu(id);
        delay(750);

        return true;
      }

      break;
    }

    const lines = getDialogLines();

    if (!lines) {
      return false;
    }

    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].selectable && lines[i].text.indexOf(getLocaleString(id)) > -1) {
        getDialogLines()[i].handler();
        delay(750);

        return true;
      }
    }

    return false;
  },

  /**
   * Recursively clones arrays, dates, and plain objects.
   * @template T
   * @param {T} obj - Value to clone.
   * @returns {T} Cloned value.
   * @throws {Error} If the value has an unsupported object type.
   */
  clone: function (obj) {
    // Handle the 3 simple types, and null or undefined
    if (null === obj || "object" !== typeof obj) {
      return obj;
    }

    let copy;

    // Handle Date
    if (obj instanceof Date) {
      copy = new Date();
      copy.setTime(obj.getTime());

      return copy;
    }

    // Handle Array
    if (obj instanceof Array) {
      copy = [];

      for (let i = 0; i < obj.length; i += 1) {
        copy[i] = this.clone(obj[i]);
      }

      return copy;
    }

    // Handle Object
    if (obj instanceof Object) {
      copy = {};

      // eslint-disable-next-line prefer-const
      for (let attr in obj) {
        if (obj.hasOwnProperty(attr)) {
          copy[attr] = this.clone(obj[attr]);
        }
      }

      return copy;
    }

    throw new Error("Unable to copy obj! Its type isn't supported.");
  },

  /**
   * Copies an object's own enumerable properties into a new object.
   * @template T
   * @param {T} from - Object to copy.
   * @returns {T} Shallow copy with recursively cloned values.
   */
  copy: function (from) {
    const obj = {};

    // eslint-disable-next-line prefer-const
    for (let i in from) {
      if (from.hasOwnProperty(i)) {
        obj[i] = this.clone(from[i]);
      }
    }

    return obj;
  },

  /**
   * Repeatedly evaluates a condition until it returns a truthy value or times out.
   * @template T
   * @param {function(): T} check - Condition to evaluate.
   * @param {number} [timeout=6000] - Maximum wait in milliseconds.
   * @param {number} [sleep=40] - Delay between checks in milliseconds.
   * @returns {T | false}
   */
  poll: function (check, timeout = 6000, sleep = 40) {
    const start = getTickCount();
    let ret;

    while (getTickCount() - start <= timeout) {
      if ((ret = check())) {
        return ret;
      }

      delay(sleep);
    }

    return false;
  },

  /**
   * Gets the currently set UI flags, excluding the requested flags.
   * @param {number | number[]} [excluded=[]] - UI flag or flags to omit.
   * @returns {number[] | null} Set UI flag IDs, or null when none are set or the game is not ready.
   */
  getUIFlags: function (excluded = []) {
    if (!me.gameReady) {
      return null;
    }

    const MAX_FLAG = 37;
    const flags = [];

    if (typeof excluded !== "object" || excluded.length === undefined) {
      excluded = [excluded]; // not an array-like object, make it an array
    }

    for (let c = 1; c <= MAX_FLAG; c += 1) { // anything over 37 crashes
      if (c !== 0x23 && excluded.indexOf(c) === -1 && getUIFlag(c)) { // 0x23 is always set in-game
        flags.push(c);
      }
    }

    return flags.length ? flags : null;
  }
};

var Sort = {
  /**
   * Compares units by their distance from the player.
   * @param {Unit} a - First unit.
   * @param {Unit} b - Second unit.
   * @returns {number} Distance comparison for an array sort.
   */
  units: function (a, b) {
    return Math.round(getDistance(me.x, me.y, a.x, a.y)) - Math.round(getDistance(me.x, me.y, b.x, b.y));
  },

  /**
   * Compares preset units by their distance from the player.
   * @param {PresetUnit} a - First preset unit.
   * @param {PresetUnit} b - Second preset unit.
   * @returns {number} Distance comparison for an array sort.
   */
  presetUnits: function (a, b) {
    return getDistance(me, a.roomx * 5 + a.x, a.roomy * 5 + a.y) - getDistance(me, b.roomx * 5 + b.x, b.roomy * 5 + b.y);
  },

  /**
   * Compares coordinate pairs by their distance from the player.
   * @param {number[]} a - First [x, y] coordinate pair.
   * @param {number[]} b - Second [x, y] coordinate pair.
   * @returns {number} Distance comparison for an array sort.
   */
  points: function (a, b) {
    return getDistance(me, a[0], a[1]) - getDistance(me, b[0], b[1]);
  },

  /**
   * Compares two numbers in ascending order.
   * @param {number} a - First number.
   * @param {number} b - Second number.
   * @returns {number} Numeric comparison for an array sort.
   */
  numbers: function (a, b) {
    return a - b;
  }
};

var Experience = {
  totalExp: [0, 0, 500, 1500, 3750, 7875, 14175, 22680, 32886, 44396, 57715, 72144, 90180, 112725, 140906, 176132, 220165, 275207, 344008, 430010, 537513, 671891, 839864, 1049830, 1312287, 1640359, 2050449, 2563061, 3203826, 3902260, 4663553, 5493363, 6397855, 7383752, 8458379, 9629723, 10906488, 12298162, 13815086, 15468534, 17270791, 19235252, 21376515, 23710491, 26254525, 29027522, 32050088, 35344686, 38935798, 42850109, 47116709, 51767302, 56836449, 62361819, 68384473, 74949165, 82104680, 89904191, 98405658, 107672256, 117772849, 128782495, 140783010, 153863570, 168121381, 183662396, 200602101, 219066380, 239192444, 261129853, 285041630, 311105466, 339515048, 370481492, 404234916, 441026148, 481128591, 524840254, 572485967, 624419793, 681027665, 742730244, 809986056, 883294891, 963201521, 1050299747, 1145236814, 1248718217, 1361512946, 1484459201, 1618470619, 1764543065, 1923762030, 2097310703, 2286478756, 2492671933, 2717422497, 2962400612, 3229426756, 3520485254, 0, 0],
  nextExp: [0, 500, 1000, 2250, 4125, 6300, 8505, 10206, 11510, 13319, 14429, 18036, 22545, 28181, 35226, 44033, 55042, 68801, 86002, 107503, 134378, 167973, 209966, 262457, 328072, 410090, 512612, 640765, 698434, 761293, 829810, 904492, 985897, 1074627, 1171344, 1276765, 1391674, 1516924, 1653448, 1802257, 1964461, 2141263, 2333976, 2544034, 2772997, 3022566, 3294598, 3591112, 3914311, 4266600, 4650593, 5069147, 5525370, 6022654, 6564692, 7155515, 7799511, 8501467, 9266598, 10100593, 11009646, 12000515, 13080560, 14257811, 15541015, 16939705, 18464279, 20126064, 21937409, 23911777, 26063836, 28409582, 30966444, 33753424, 36791232, 40102443, 43711663, 47645713, 51933826, 56607872, 61702579, 67255812, 73308835, 79906630, 87098226, 94937067, 103481403, 112794729, 122946255, 134011418, 146072446, 159218965, 173548673, 189168053, 206193177, 224750564, 244978115, 267026144, 291058498, 0, 0],
  expCurve: [13, 16, 110, 159, 207, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 225, 174, 92, 38, 5],
  expPenalty: [1024, 976, 928, 880, 832, 784, 736, 688, 640, 592, 544, 496, 448, 400, 352, 304, 256, 192, 144, 108, 81, 61, 46, 35, 26, 20, 15, 11, 8, 6, 5],
  monsterExp: [
    [1, 1, 1], [30, 78, 117], [40, 104, 156], [50, 131, 197], [60, 156, 234], [70, 182, 273], [80, 207, 311], [90, 234, 351], [100, 260, 390], [110, 285, 428], [120, 312, 468],
    [130, 338, 507], [140, 363, 545], [154, 401, 602], [169, 440, 660], [186, 482, 723], [205, 533, 800], [225, 584, 876], [248, 644, 966], [273, 708, 1062], [300, 779, 1169],
    [330, 857, 1286], [363, 942, 1413], [399, 1035, 1553], [439, 1139, 1709], [470, 1220, 1830], [503, 1305, 1958], [538, 1397, 2096], [576, 1494, 2241], [616, 1598, 2397],
    [659, 1709, 2564], [706, 1832, 2748], [755, 1958, 2937], [808, 2097, 3146], [864, 2241, 3362], [925, 2399, 3599], [990, 2568, 3852], [1059, 2745, 4118], [1133, 2939, 4409],
    [1212, 3144, 4716], [1297, 3365, 5048], [1388, 3600, 5400], [1485, 3852, 5778], [1589, 4121, 6182], [1693, 4409, 6614], [1797, 4718, 7077], [1901, 5051, 7577],
    [2005, 5402, 8103], [2109, 5783, 8675], [2213, 6186, 9279], [2317, 6618, 9927], [2421, 7080, 10620], [2525, 7506, 11259], [2629, 7956, 11934], [2733, 8435, 12653],
    [2837, 8942, 13413], [2941, 9477, 14216], [3045, 10044, 15066], [3149, 10647, 15971], [3253, 11286, 16929], [3357, 11964, 17946], [3461, 12680, 19020],
    [3565, 13442, 20163], [3669, 14249, 21374], [3773, 15104, 22656], [3877, 16010, 24015], [3981, 16916, 25374], [4085, 17822, 26733], [4189, 18728, 28092],
    [4293, 19634, 29451], [4397, 20540, 30810], [4501, 21446, 32169], [4605, 22352, 33528], [4709, 23258, 34887], [4813, 24164, 36246], [4917, 25070, 37605],
    [5021, 25976, 38964], [5125, 26882, 40323], [5229, 27788, 41682], [5333, 28694, 43041], [5437, 29600, 44400], [5541, 30506, 45759], [5645, 31412, 47118],
    [5749, 32318, 48477], [5853, 33224, 49836], [5957, 34130, 51195], [6061, 35036, 52554], [6165, 35942, 53913], [6269, 36848, 55272], [6373, 37754, 56631],
    [6477, 38660, 57990], [6581, 39566, 59349], [6685, 40472, 60708], [6789, 41378, 62067], [6893, 42284, 63426], [6997, 43190, 64785], [7101, 44096, 66144],
    [7205, 45002, 67503], [7309, 45908, 68862], [7413, 46814, 70221], [7517, 47720, 71580], [7621, 48626, 72939], [7725, 49532, 74298], [7829, 50438, 75657],
    [7933, 51344, 77016], [8037, 52250, 78375], [8141, 53156, 79734], [8245, 54062, 81093], [8349, 54968, 82452], [8453, 55874, 83811], [160000, 160000, 160000]
  ],

  /**
   * Gets the player's percentage progress through the current level.
   * @returns {string | number} Progress percentage formatted to two decimal places, or 0 at level 99.
   */
  progress: function () {
    const level = me.getStat(12);

    if (level === undefined || level === 99) {
      return 0;
    }

    const total = this.totalExp[level] != null ? this.totalExp[level] : 0;
    const next = this.nextExp[level] != null ? this.nextExp[level] : 1;

    return (((me.getStat(13) - total) / next) * 100).toFixed(2);
  },

  /**
   * Gets the experience gained during the current run.
   * @returns {number} Experience gained since the saved run start.
   */
  gain: function () {
    return (me.getStat(13) - DataFile.getStats().experience);
  },

  /**
   * Gets the percentage of the current level's experience gained this run.
   * @returns {string | number} Experience gain percentage.
   */
  gainPercent: function () {
    return me.getStat(12) === 99 ? 0 : (this.gain() * 100 / this.nextExp[me.getStat(12)]).toFixed(6);
  },

  /**
   * Estimates the number of runs remaining until the next level.
   * @returns {number} Estimated runs remaining.
   */
  runsToLevel: function () {
    return Math.round(((100 - this.progress()) / 100) * this.nextExp[me.getStat(12)] / this.gain());
  },

  /**
   * Estimates total runs to complete the current level, ignoring current progress.
   * @returns {number} Estimated total runs.
   */
  totalRunsToLevel: function () {
    return Math.round(this.nextExp[me.getStat(12)] / this.gain());
  },

  /**
   * Estimates the time remaining until the next level based on the current run rate.
   * @returns {string} Estimated time in days, hours, and minutes.
   */
  timeToLevel: function () {
    const tTLrawSeconds = (Math.floor((getTickCount() - me.gamestarttime) / 1000)).toString();
    const tTLrawtimeToLevel = this.runsToLevel() * tTLrawSeconds;
    const tTLDays = Math.floor(tTLrawtimeToLevel / 86400);
    const tTLHours = Math.floor((tTLrawtimeToLevel % 86400) / 3600);
    const tTLMinutes = Math.floor(((tTLrawtimeToLevel % 86400) % 3600) / 60);
    const tTLSeconds = ((tTLrawtimeToLevel % 86400) % 3600) % 60;

    //return tDays + "d " + tTLHours + "h " + tTLMinutes + "m " + tTLSeconds + "s";
    //return tTLDays + "d " + tTLHours + "h " + tTLMinutes + "m";
    return (tTLDays ? tTLDays + " d " : "") + (tTLHours ? tTLHours + " h " : "") + (tTLMinutes ? tTLMinutes + " m" : "");
  },

  /**
   * Formats the elapsed game time.
   * @returns {string} Game time formatted as " (MM:SS)".
   */
  getGameTime: function () {
    let rawMinutes = Math.floor((getTickCount() - me.gamestarttime) / 60000).toString();
    let rawSeconds = (Math.floor((getTickCount() - me.gamestarttime) / 1000) % 60).toString();

    rawMinutes <= 9 && (rawMinutes = "0" + rawMinutes);
    rawSeconds <= 9 && (rawSeconds = "0" + rawSeconds);

    //return rawMinutes + "m " + rawSeconds + "s";
    return " (" + rawMinutes + ":" + rawSeconds + ")";
  },

  /**
   * Sends experience and leveling progress to the manager.
   * @returns {void}
   */
  log: function () {
    const gain = this.gain();
    const progress = this.progress();
    const runsToLevel = this.runsToLevel();
    const totalRunsToLevel = this.totalRunsToLevel();
    const getGameTime = this.getGameTime();
    const timeToLevel = this.timeToLevel();

    //string = "[Game: " + me.gamename + (me.gamepassword ? "//" + me.gamepassword : "") + getGameTime + "] [Level: " + me.getStat(12) + " (" + progress + "%)] [XP: " + gain + "] [Games ETA: " + runsToLevel + "] [Time ETA: " + timeToLevel + "]";
    const string = "[Game: " + me.gamename + " " + getGameTime + "] [Level: " + me.getStat(12) + " (" + progress + "%)] [XP: " + gain + "] [Games ETA: " + runsToLevel + "]";

    if (gain) {
      D2Bot.printToConsole(string, 4);

      if (me.getStat(12) > DataFile.getStats().level) {
        D2Bot.printToConsole("Congrats! You gained a level. Current level:" + me.getStat(12), 5);
      }
    }
  }
};

var Packet = {
  /**
   * Opens an NPC interaction menu using packets.
   * @param {Unit} unit - NPC unit.
   * @returns {boolean} Whether the NPC menu opened.
   * @throws {Error} If the unit is not an NPC.
   */
  openMenu: function (unit) {
    if (unit.type !== 1) {
      throw new Error("openMenu: Must be used on NPCs.");
    }

    if (getUIFlag(0x08)) {
      return true;
    }

    for (let i = 0; i < 5; i += 1) {
      if (getDistance(me, unit) > 4) {
        Pather.moveToUnit(unit);
      }

      sendPacket(1, 0x13, 4, 1, 4, unit.gid);
      const tick = getTickCount();

      while (getTickCount() - tick < 5000) {
        if (getUIFlag(0x08)) {
          delay(Math.max(500, me.ping * 2));

          return true;
        }

        if (getInteractedNPC() && getTickCount() - tick > 1000) {
          me.cancel();
        }

        delay(100);
      }

      sendPacket(1, 0x2f, 4, 1, 4, unit.gid);
      delay(me.ping > 0 ? me.ping * 2 : 50);

      sendPacket(1, 0x30, 4, 1, 4, unit.gid);
      delay(me.ping > 0 ? me.ping * 2 : 50);

      this.flash(me.gid);
    }

    return false;
  },

  /**
   * Opens an NPC trade or gambling screen using packets.
   * @param {Unit} unit - NPC unit.
   * @param {string} [mode] - Trade mode; "Gamble" opens the gambling screen.
   * @returns {boolean} Whether the requested screen opened.
   * @throws {Error} If the unit is not an NPC.
   */
  startTrade: function (unit, mode) {
    if (unit.type !== 1) {
      throw new Error("Unit.startTrade: Must be used on NPCs.");
    }

    if (getUIFlag(0x0C)) {
      return true;
    }

    const gamble = mode === "Gamble";

    if (this.openMenu(unit)) {
      for (let i = 0; i < 10; i += 1) {
        delay(200);

        if (i % 2 === 0) {
          sendPacket(1, 0x38, 4, gamble ? 2 : 1, 4, unit.gid, 4, 0);
        }

        if (unit.itemcount > 0) {
          delay(200);

          return true;
        }
      }
    }

    return false;
  },

  /**
   * Buys an item from the currently interacted-with NPC using packets.
   * @param {ItemUnit} unit - Shop item to buy.
   * @param {boolean} [shiftBuy=false] - Whether to buy multiple items.
   * @param {boolean} [gamble=false] - Whether this is a gambling purchase.
   * @returns {boolean} Whether the purchase was detected.
   * @throws {Error} If no NPC menu is open.
   */
  buyItem: function (unit, shiftBuy, gamble) {
    const oldGold = me.getStat(14) + me.getStat(15);
    const itemCount = me.itemcount;

    const npc = getInteractedNPC();

    if (!npc) {
      throw new Error("buyItem: No NPC menu open.");
    }

    // Can we afford the item?
    if (me.getStat(14) + me.getStat(15) < unit.getItemCost(0)) {
      return false;
    }

    for (let i = 0; i < 3; i += 1) {
      sendPacket(1, 0x32, 4, npc.gid, 4, unit.gid, 4, shiftBuy ? 0x80000000 : gamble ? 0x2 : 0x0, 4, 0);

      const tick = getTickCount();

      while (getTickCount() - tick < Math.max(2000, me.ping * 2 + 500)) {
        if (shiftBuy && me.getStat(14) + me.getStat(15) < oldGold) {
          return true;
        }

        if (itemCount !== me.itemcount) {
          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Sells an item to the currently interacted-with NPC using packets.
   * @param {ItemUnit} unit - Item to sell.
   * @returns {boolean} Whether the sale was detected.
   * @throws {Error} If the unit is not an item.
   */
  sellItem: function (unit) {
    if (unit.type !== 4) { // Check if it's an item we want to buy
      throw new Error("Unit.sell: Must be used on items.");
    }

    const itemCount = me.itemcount;
    const npc = getInteractedNPC();

    if (!npc) {
      return false;
    }

    for (let i = 0; i < 5; i += 1) {
      sendPacket(1, 0x33, 4, npc.gid, 4, unit.gid, 4, 0, 4, 0);

      const tick = getTickCount();

      while (getTickCount() - tick < 2000) {
        if (me.itemcount !== itemCount) {
          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Identifies an item using an Identify Tome.
   * @param {ItemUnit} unit - Item to identify.
   * @param {ItemUnit} tome - Identify Tome used for the operation.
   * @returns {boolean} Whether the item was identified.
   */
  identifyItem: function (unit, tome) {
    if (!unit || unit.getFlag(0x10)) {
      return false;
    }

    let tick;

    CursorLoop:
    for (let i = 0; i < 3; i += 1) {
      sendPacket(1, 0x27, 4, unit.gid, 4, tome.gid);

      tick = getTickCount();

      while (getTickCount() - tick < 2000) {
        if (getCursorType() === 6) {
          break CursorLoop;
        }

        delay(10);
      }
    }

    if (getCursorType() !== 6) {
      return false;
    }

    for (let i = 0; i < 3; i += 1) {
      if (getCursorType() === 6) {
        sendPacket(1, 0x27, 4, unit.gid, 4, tome.gid);
      }

      tick = getTickCount();

      while (getTickCount() - tick < 2000) {
        if (unit.getFlag(0x10)) {
          delay(50);

          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Picks up an item onto the cursor using packets.
   * @param {ItemUnit} item - Item to move to the cursor.
   * @returns {boolean} Whether the item reached the cursor.
   */
  itemToCursor: function (item) {
    if (me.itemoncursor) { // Something already on cursor
      if (getUnit(100).gid === item.gid) { // Return true if the item is already on cursor
        return true;
      }

      this.dropItem(getUnit(100)); // If another item is on cursor, drop it
    }

    for (let i = 0; i < 15; i += 1) {
      if (item.mode === 1) { // equipped
        sendPacket(1, 0x1c, 2, item.bodylocation);
      } else {
        sendPacket(1, 0x19, 4, item.gid);
      }

      const tick = getTickCount();

      while (getTickCount() - tick < Math.max(500, me.ping * 2 + 200)) {
        if (me.itemoncursor) {
          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Drops an item from the cursor using packets.
   * @param {ItemUnit} item - Item to drop.
   * @returns {boolean} Whether the item was dropped.
   */
  dropItem: function (item) {
    if (!this.itemToCursor(item)) {
      return false;
    }

    for (let i = 0; i < 15; i += 1) {
      sendPacket(1, 0x17, 4, item.gid);

      const tick = getTickCount();

      while (getTickCount() - tick < Math.max(500, me.ping * 2 + 200)) {
        if (!me.itemoncursor) {
          return true;
        }

        delay(10);
      }
    }

    return false;
  },

  /**
   * Sends a packet to cast a skill at map coordinates.
   * @param {number} hand - Hand selection.
   * @param {number} wX - Target x-coordinate.
   * @param {number} wY - Target y-coordinate.
   * @returns {void}
   */
  castSkill: function (hand, wX, wY) {
    hand = (hand === 0) ? 0x0c : 0x05;
    sendPacket(1, hand, 2, wX, 2, wY);
  },

  /**
   * Sends a packet to cast a skill on a unit.
   * @param {number} hand - Hand selection.
   * @param {Unit} who - Target unit.
   * @returns {void}
   */
  unitCast: function (hand, who) {
    hand = (hand === 0) ? 0x11 : 0x0a;
    sendPacket(1, hand, 4, who.type, 4, who.gid);
  },

  /**
   * Reserved packet-based NPC movement helper; currently sends no packet.
   * @param {Unit} npc - NPC unit.
   * @param {number} dwX - Destination x-coordinate.
   * @param {number} dwY - Destination y-coordinate.
   * @returns {void}
   */
  moveNPC: function (npc, dwX, dwY) { // commented the patched packet
    //sendPacket(1, 0x59, 4, npc.type, 4, npc.gid, 4, dwX, 4, dwY);
  },

  /**
   * Attempts to move the player toward coordinates using tele-walk packets.
   * @param {number} x - Destination x-coordinate.
   * @param {number} y - Destination y-coordinate.
   * @param {number} [maxDist=5] - Distance at which the destination counts as reached.
   * @returns {boolean} Whether the player reached the destination range.
   */
  teleWalk: function (x, y, maxDist) {
    if (maxDist === undefined) {
      maxDist = 5;
    }

    if (!this.telewalkTick) {
      this.telewalkTick = 0;
    }

    if (getDistance(me, x, y) > 10 && getTickCount() - this.telewalkTick > 3000 && Attack.validSpot(x, y)) {
      for (let i = 0; i < 5; i += 1) {
        sendPacket(1, 0x5f, 2, x + rand(-1, 1), 2, y + rand(-1, 1));
        delay(me.ping > 0 ? me.ping : 50);

        sendPacket(1, 0x4b, 4, me.type, 4, me.gid);
        delay(me.ping > 0 ? me.ping : 50);

        if (getDistance(me, x, y) < maxDist) {
          delay(200);

          return true;
        }
      }

      this.telewalkTick = getTickCount();
    }

    return false;
  },

  /**
   * Sends a flash packet for a unit.
   * @param {number} gid - Unit GID.
   * @param {number} [wait=300+2*me.ping] - Delay after sending, in milliseconds.
   * @returns {void}
   */
  flash: function (gid, wait = 300 + 2 * me.ping) {
    sendPacket(1, 0x4b, 4, 0, 4, gid);

    if (wait > 0) {
      delay(wait);
    }
  },

  /**
   * Sends a stat update packet when the value is positive.
   * @param {number} stat - Stat ID.
   * @param {number} value - Stat value.
   * @returns {void}
   */
  changeStat: function (stat, value) {
    if (value > 0) {
      getPacket(1, 0x1d, 1, stat, 1, value);
    }
  },

  /**
   * Registers a game-packet listener filtered by one or more packet IDs.
   * @param {number | number[]} packetType - Packet ID or IDs to listen for.
   * @param {function(number[]): *} cb - Callback invoked with matching packet bytes.
   * @returns {function | null} The callback when registered, or null for invalid input.
   */
  addListener: function (packetType, cb) { // specialized wrapper for addEventListener
    if (typeof packetType === "number") {
      packetType = [packetType];
    }

    if (typeof packetType === "object" && packetType.length) {
      addEventListener(
        "gamepacket",
        /**
         * Filters packet events and invokes the registered callback for matching IDs.
         * @param {number[]} packet - Received packet bytes.
         * @returns {*} Callback result, or false when the packet does not match.
         */
        function (packet) {
          return packetType.indexOf(packet[0]) > -1 ? cb(packet) : false;
        }
      );

      return cb;
    }

    return null;
  },

  /**
   * Removes a game-packet listener.
   * @param {function} cb - Listener callback to remove.
   * @returns {void}
   */
  removeListener: function (cb) {
    removeEventListener("gamepacket", cb);
  },
};

/**
 * Creates a packet builder for composing and sending game packets.
 * @constructor
 * @example
 * new PacketBuilder().byte(0x15).byte(0).dword(me.gid).word(x).word(y).byte(1).get(); // "reassign player"
 * new PacketBuilder().byte(0x3).word(x).word(y).send(); // "player move"
 */
function PacketBuilder () {
  // eslint-disable-next-line no-redeclare
  /* globals DataView ArrayBuffer */
  if (this.__proto__.constructor !== PacketBuilder) {
    throw new Error("Misc.PacketBuilder must be called with 'new' operator!");
  }

  const self = this;
  const queue = [];
  let count = 0;

  /**
   * Creates a typed-field appender for the packet builder.
   * @param {string} type - DataView setter suffix, such as "Uint16" or "String".
   * @param {number} [size] - Field width in bytes.
   * @returns {function(...(number | string)): PacketBuilder} Field appender.
   */
  const enqueue = function (type, size) {
    /**
     * Appends values of this field type to the packet.
     * @param {...(number | string)} args - Values to append.
     * @returns {PacketBuilder} This builder, for chaining.
     */
    return function (...args) {
      args.forEach(
        /**
         * Converts and queues one packet field value.
         * @param {number | string} arg - Field value.
         * @returns {void}
         */
        function (arg) {
          if (type === "String") {
            arg = stringToEUC(arg);
            size = arg.length + 1;
          }

          queue.push({
            type: type,
            size: size,
            data: arg
          });

          count += size;
        }
      );

      return self;
    };
  };

  this.float = enqueue("Float32", 4);
  this.dword = enqueue("Uint32", 4);
  this.word = enqueue("Uint16", 2);
  this.byte = enqueue("Uint8", 1);
  this.string = enqueue("String");

  /**
   * Builds the queued fields into a DataView.
   * @returns {DataView} Encoded packet data.
   */
  this.buildDataView = function () {
    const dv = new DataView(new ArrayBuffer(count));

    let i = 0;

    queue.forEach(
      /**
       * Writes one queued field to the packet DataView.
       * @param {{type: string, size: number, data: number | string}} field - Queued field.
       * @returns {void}
       */
      function (field) {
        if (field.type === "String") {
          for (let k = 0; k < field.data.length; k += 1) {
            dv.setUint8(i++, field.data.charCodeAt(k), true);
          }

          i += field.size - field.data.length; // fix index for field.size !== field.data.length

        } else {
          dv["set" + field.type](i, field.data, true);
          i += field.size;
        }
      }
    );

    return dv;
  };

  /**
   * Sends the built packet.
   * @returns {PacketBuilder} This builder, for chaining.
   */
  this.send = function () {
    sendPacket(this.buildDataView().buffer);
    return this;
  };

  /**
   * Passes the built packet to the packet hook.
   * @returns {PacketBuilder} This builder, for chaining.
   */
  this.spoof = function () {
    getPacket(this.buildDataView().buffer);
    return this;
  };

  this.get = this.spoof; // same thing but spoof has clearer intent than get
};

/**
 * Singleton controller for relaying chat between profiles.
 */
var LocalChat = new function () {
  const LOCAL_CHAT_ID = 0xD2BAAAA;
  const proxy = say;
  let toggle;

  /**
   * Relays a local chat message to other profiles.
   * @param {string} msg - Chat message.
   * @returns {void}
   */
  const relay = function (msg) {
    D2Bot.shoutGlobal(JSON.stringify({
      msg: msg,
      realm: me.realm,
      charname: me.charname,
      gamename: me.gamename
    }), LOCAL_CHAT_ID);
  };

  /**
   * Forwards typed chat input to the local-chat relay.
   * @param {string} speaker - Chat speaker.
   * @param {string} msg - Chat message.
   * @returns {boolean} True to consume the input event.
   */
  const onChatInput = function (speaker, msg) {
    relay(msg);
    return true;
  };

  /**
   * Receives and displays a relayed local-chat message.
   * @param {number} mode - Copy-data message mode.
   * @param {string} msg - Serialized message payload.
   * @returns {void}
   */
  const onChatRecv = function (mode, msg) {
    if (mode !== LOCAL_CHAT_ID) {
      return;
    }

    msg = JSON.parse(msg);

    if (me.gamename === msg.gamename && me.realm === msg.realm) {
      new PacketBuilder()
        .byte(38)
        .byte(1, me.locale)
        .word(2, 0, 0)
        .byte(90)
        .string(msg.charname, msg.msg)
        .get();
    }
  };

  /**
   * Cycles local-chat mode when the configured hotkey is pressed.
   * @param {number} key - Key code.
   * @returns {void}
   */
  const onKeyEvent = function (key) {
    if (toggle === key) {
      this.init(true);
    }
  };

  /**
   * Enables local chat and cycles through its configured modes.
   * @param {boolean} [cycle=false] - Whether to advance to the next mode.
   * @returns {void}
   */
  this.init = function (cycle = false) {
    if (!Config.LocalChat.Enabled) {
      return;
    }

    Config.LocalChat.Mode = (Config.LocalChat.Mode + cycle) % 3;
    print("ÿc2LocalChat enabled. Mode: " + Config.LocalChat.Mode);

    switch (Config.LocalChat.Mode) {
    case 2:
      removeEventListener("chatinputblocker", onChatInput);
      addEventListener("chatinputblocker", onChatInput);
    case 1:
      removeEventListener("copydata", onChatRecv);
      addEventListener("copydata", onChatRecv);

      /**
       * Routes chat through the local relay unless forced to use the original sender.
       * @param {string} msg - Chat message.
       * @param {boolean} [force=false] - Whether to send through the original chat function.
       * @returns {*} Result from the selected chat handler.
       */
      say = function (msg, force = false) {
        return force ? proxy(msg) : relay(msg);
      };

      break;
    case 0:
      removeEventListener("chatinputblocker", onChatInput);
      removeEventListener("copydata", onChatRecv);

      say = proxy;
      
      break;
    }

    if (Config.LocalChat.Toggle) {
      toggle = typeof Config.LocalChat.Toggle === "string"
        ? Config.LocalChat.Toggle.charCodeAt(0)
        : Config.LocalChat.Toggle;

      Config.LocalChat.Toggle = false;

      addEventListener("keyup", onKeyEvent);
    }
  };
};

var Messaging = {
  /**
   * Sends a message to a running script.
   * @param {string} name - Script name.
   * @param {*} msg - Message payload.
   * @returns {boolean} Whether the message was sent.
   */
  sendToScript: function (name, msg) {
    const script = getScript(name);

    if (script && script.running) {
      script.send(msg);

      return true;
    }

    return false;
  },

  /**
   * Sends a message to another profile and optionally waits for its response.
   * @param {string} profileName - Recipient profile name.
   * @param {number} mode - Copy-data message mode.
   * @param {*} message - Message payload.
   * @param {boolean} [getResponse=false] - Whether to wait for a matching response.
   * @returns {object | boolean} Response object, or a boolean indicating send success.
   */
  sendToProfile: function (profileName, mode, message, getResponse) {
    let response;

    /**
     * Captures a matching response from the requested profile.
     * @param {number} mode2 - Received copy-data message mode.
     * @param {string} msg - Serialized response payload.
     * @returns {boolean} Whether the event was handled.
     */
    function copyDataEvent (mode2, msg) {
      if (mode2 === mode) {
        let obj;

        try {
          obj = JSON.parse(msg);
        } catch (e) {
          print("Error in copyDataEvent() while Misc.sendToProfile(): " + e);
          return false;
        }

        if (obj.hasOwnProperty("sender") && obj.sender === profileName) {
          response = Misc.copy(obj);
        }

        return true;
      }

      return false;
    }

    if (getResponse) {
      addEventListener("copydata", copyDataEvent);
    }

    if (!sendCopyData(null, profileName, mode, JSON.stringify({ message: message, sender: me.profile }))) {
      //print("sendToProfile: failed to get response from " + profileName);
      if (getResponse) {
        removeEventListener("copydata", copyDataEvent);
      }

      return false;
    }

    if (getResponse) {
      delay(200);
      removeEventListener("copydata", copyDataEvent);

      if (!!response) {
        return response;
      }

      return false;
    }

    return true;
  }
};

var Events = {
  /**
   * Filters game packets that should be blocked.
   * @param {number[]} bytes - Packet bytes.
   * @returns {boolean} Whether the packet should be blocked.
   */
  gamePacket: function (bytes) {
    switch (bytes[0]) {
    // Block movement after using TP/WP/Exit
    case 0x0D: // Player Stop
      // This can mess up death screen so disable for characters that are allowed to die
      if (Config.LifeChicken > 0) {
        return true;
      }

      break;
      // Block poison skills that might crash the client
    case 0x4C: // Cast skill on target
    case 0x4D: // Cast skill on coords
      const temp = Number("0x" + bytes[7].toString(16) + bytes[6].toString(16));

      // Match Poison Javelin, Plague Javelin or Poison Nova
      if (temp && [15, 25, 92].indexOf(temp) > -1) {
        return true;
      }

      break;
    }

    return false;
  }
};

/**
 * Checks whether auto-equip is enabled and a mercenary item has a positive tier.
 * @param {ItemUnit} item - Item to check.
 * @returns {boolean} Whether the item has a mercenary tier.
 */
Item.hasMercTier = function (item) {
  return Config.AutoEquip && NTIP.GetMercTier(item) > 0 && !me.classic;
};

/**
 * Checks whether a mercenary can equip an identified item in a body slot.
 * @param {ItemUnit} item - Item to check.
 * @param {number} bodyLoc - Mercenary equipment slot.
 * @returns {boolean} Whether the item meets mercenary requirements.
 */
Item.canEquipMerc = function (item, bodyLoc) {
  if (item.type !== 4 || me.classic) { // Not an item
    return false;
  }

  const merc = me.getMerc();

  if (!merc) { // dont have merc or he is dead
    return false;
  }

  if (!item.getFlag(0x10)) { // Unid item
    return false;
  }

  const curr = this.getEquippedItemMerc(bodyLoc);

  // Higher requirements
  if (item.getStat(92) > merc.getStat(12)
    || item.dexreq > merc.getStat(2) - curr.dex
    || item.strreq > merc.getStat(0) - curr.str
  ) {
    return false;
  }

  return true;
};

/**
 * Equips an item on the mercenary and handles the displaced item.
 * @param {ItemUnit} item - Item to equip.
 * @param {number} bodyLoc - Mercenary equipment slot.
 * @returns {boolean} Whether the item was equipped.
 */
Item.equipMerc = function (item, bodyLoc) {
  if (!this.canEquipMerc(item, bodyLoc)) {
    return false;
  }

  // Already equipped in the right slot
  if (item.mode === 1 && item.bodylocation === bodyLoc) {
    return true;
  }

  if (item.location === 7) {
    if (!Town.openStash()) {
      return false;
    }
  }

  for (let i = 0; i < 3; i += 1) {
    if (item.toCursor()) {
      clickItem(4, bodyLoc);
      delay(me.ping * 2 + 500);

      if (item.bodylocation === bodyLoc) {
        if (getCursorType() === 3) {
          //Misc.click(0, 0, me);

          let cursorItem = getUnit(100);

          if (cursorItem) {
            if (NTIP.CheckItem(cursorItem, NTIP_CheckListNoTier, true).result == 1) {
              if (Storage.Inventory.CanFit(cursorItem)) {
                Storage.Inventory.MoveTo(cursorItem);
              }
            }

            cursorItem = getUnit(100);

            if (cursorItem) {
              Packet.dropItem(cursorItem);
            }
          }
        }

        return true;
      }
    }
  }

  return false;
};

/**
 * Gets a summary of the item currently equipped on the mercenary.
 * @param {number} bodyLoc - Mercenary equipment slot.
 * @returns {{bodylocation: number, name: string, classid: number, tier: number, str: number, dex: number}}
 *   Equipped item data, or sentinel values when the slot is empty.
 */
Item.getEquippedItemMerc = function (bodyLoc) {
  const merc = me.getMerc();

  if (merc) {
    const item = merc.getItem();

    if (item) {
      do {
        if (item.bodylocation === bodyLoc && item.location === 1) {
          return {
            bodylocation: item.bodylocation,
            name: item.name,
            classid: item.classid,
            tier: NTIP.GetMercTier(item),
            str: item.getStatEx(0),
            dex: item.getStatEx(2)
          };
        }
      } while (item.getNext());
    }
  }

  // Don't have anything equipped in there
  return {
    classid: -1,
    tier: -1,
    name: "none",
    str: 0,
    dex: 0
  };
};

/**
 * Gets the mercenary equipment slots compatible with an item's type and mercenary class.
 * @param {ItemUnit} item - Item to check.
 * @returns {number[] | false} Compatible body slots, or false if unsupported.
 */
Item.getBodyLocMerc = function (item) {
  const merc = me.getMerc();
  let bodyLoc = false;

  switch (item.itemType) {
  case 3: // Armor
    bodyLoc = 3;

    break;
  case 37: // Helm
  case 75: // Circlet
    bodyLoc = 1;

    break;
  case 27:
    if (merc.classid == 271) bodyLoc = 4;

    break;
  case 33: //
  case 34: //
    if (merc.classid == 338) bodyLoc = 4;

    break;
  default:
    return false;
  }

  if (typeof bodyLoc === "number") {
    bodyLoc = [bodyLoc];
  }

  return bodyLoc;
};

/**
 * Checks whether a mercenary item can be kept based on its tier and requirements.
 * @param {ItemUnit} item - Item to check.
 * @param {number} lvlReq - Required level.
 * @param {number} tier - Item's mercenary tier.
 * @returns {boolean} Whether the item passes the tier check.
 */
Item.autoEquipCheckMercTier = function (item, lvlReq, tier) {
  if (!Config.AutoEquip) {
    return true;
  }

  if (Config.AutoEquip && !me.getMerc()) {
    return false;
  }

  const merc = me.getMerc();

  if (!merc) { // don't have merc or he is dead
    return false;
  }

  const bodyLoc = this.getBodyLocMerc(item);

  if (tier > 0 && bodyLoc) {
    for (let i = 0; i < bodyLoc.length; i += 1) {

      // Low tier items shouldn't be kept if they can't be equipped
      const curr = this.getEquippedItemMerc(bodyLoc[i]);
      const oldTier = curr.tier;

      // check requirements
      if (!(
        lvlReq > merc.getStat(12)
        || item.dexreq > merc.getStat(2) - curr.dex
        || item.strreq > merc.getStat(0) - curr.str
      )) {
        if (tier > oldTier) {
          return true;
        }
      }
    }
  }

  return false;
};

/**
 * Checks whether a mercenary item should be kept for auto-equip.
 * @param {ItemUnit} item - Item to check.
 * @param {number} [tier] - Mercenary item tier; calculated when omitted.
 * @returns {boolean} Whether the item passes the auto-equip check.
 */
Item.autoEquipCheckMerc = function (item, tier) {
  if (!Config.AutoEquip) {
    return true;
  }

  if (Config.AutoEquip && !me.getMerc()) {
    return false;
  }

  if (tier === undefined) {
    tier = NTIP.GetMercTier(item);
  }

  const bodyLoc = this.getBodyLocMerc(item);

  if (tier > 0 && bodyLoc) {
    for (let i = 0; i < bodyLoc.length; i += 1) {
      // Low tier items shouldn't be kept if they can't be equipped
      const oldTier = this.getEquippedItemMerc(bodyLoc[i]).tier;

      if (tier > oldTier && (this.canEquipMerc(item, bodyLoc[i]) || !item.getFlag(0x10))) {
        return true;
      }
    }
  }

  return false;
};

/**
 * Equips eligible items on the mercenary and logs successful equipment changes.
 * @returns {boolean} Whether the auto-equip pass completed.
 */
Item.autoEquipMerc = function () {
  if (!Config.AutoEquip || !me.getMerc()) {
    return true;
  }

  const items = me.findItems(-1, 0);

  if (!items) {
    return false;
  }

  /**
   * Sorts candidates so equippable, higher-tier mercenary items are considered first.
   * @param {ItemUnit} a - First item.
   * @param {ItemUnit} b - Second item.
   * @returns {number} Sort order.
   */
  function sortEq (a, b) {
    if (Item.canEquipMerc(a) && Item.canEquipMerc(b)) {
      return NTIP.GetMercTier(b) - NTIP.GetMercTier(a);
    }

    if (Item.canEquipMerc(a)) {
      return -1;
    }

    if (Item.canEquipMerc(b)) {
      return 1;
    }

    return 0;
  }

  me.cancel();

  // Remove items without tier
  for (let i = 0; i < items.length; i += 1) {
    if (NTIP.GetMercTier(items[i]) === 0) {
      items.splice(i, 1);

      i -= 1;
    }
  }

  while (items.length > 0) {
    items.sort(sortEq);

    const tier = NTIP.GetMercTier(items[0]);
    const bodyLoc = this.getBodyLocMerc(items[0]);

    if (tier > 0 && bodyLoc) {
      for (let j = 0; j < bodyLoc.length; j += 1) {
        const equippedTier = this.getEquippedItemMerc(bodyLoc[j]).tier;

        if ([3, 7].indexOf(items[0].location) > -1 && tier > equippedTier) {
          if (!items[0].getFlag(0x10)) { // unid
            const tome = me.findItem(519, 0, 3);
            const scroll = me.findItem(530, 0, 3);

            if ((tome && tome.getStat(70) > 0) || scroll) {
              if (items[0].location === 7) {
                Town.openStash();
              }

              Town.identifyItem(items[0], scroll ? scroll : tome);
            }
          }

          const gid = items[0].gid;
          //const classid = items[0].classid;
          const equippedItem = me.getItem(-1, -1, gid);

          print(
            "[ÿc7AutoEquipÿc0] Merc equip " + Pickit.itemColor(items[0]) + items[0].name.trim() + " ÿc0(tier: " + tier + ")"
            + " | Remove " + Pickit.itemColor(equippedItem) + equippedItem.name.trim() + " ÿc0(tier: " + equippedTier + ")"
          );

          if (this.equipMerc(items[0], bodyLoc[j])) {
            Misc.logItem("Merc Equipped", equippedItem, "Merc Tier: " + tier);
          }

          Misc.cursorCheck();

          break;
        }
      }
    }

    items.shift();
  }

  return true;
};

/**
 * Attempts to remove all items from the mercenary.
 * @returns {boolean} Whether the mercenary still has an item after removal attempts.
 */
Item.removeItemsMerc = function () {
  const merc = me.getMerc();

  if (!merc) {
    return true;
  }

  const items = merc.getItems();

  if (items) {
    //items.forEach(function(i) {
    for (let i = 0; i < items.length; i += 1) {
      clickItem(4, items[i].bodylocation);
      //clickItem(4, i.bodylocation);
      delay(me.ping * 2 + 500);

      const cursorItem = getUnit(100);

      if (cursorItem) {
        if (Storage.Inventory.CanFit(cursorItem)) {
          Storage.Inventory.MoveTo(cursorItem);
        } else {
          Packet.dropItem(cursorItem);
        }
      }
    }
  }

  return !!merc.getItem();
};
