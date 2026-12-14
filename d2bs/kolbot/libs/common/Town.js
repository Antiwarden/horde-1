/* eslint-disable @stylistic/max-len */
/**
 * @filename  Town.js
 * @author    kolton
 * @desc      Do town chores like buying, selling and gambling
 * @credits   adpist (auto merc integration)
 */

var NPC = {
  Akara: getLocaleString(2892).toLowerCase(),
  Gheed: getLocaleString(2891).toLowerCase(),
  Charsi: getLocaleString(2894).toLowerCase(),
  Kashya: getLocaleString(2893).toLowerCase(),
  Warriv: getLocaleString(2895).toLowerCase(),

  Fara: getLocaleString(3025).toLowerCase(),
  Drognan: getLocaleString(3023).toLowerCase(),
  Elzix: getLocaleString(3030).toLowerCase(),
  Greiz: getLocaleString(3031).toLowerCase(),
  Lysander: getLocaleString(3026).toLowerCase(),
  Jerhyn: getLocaleString(3027).toLowerCase(),
  Meshif: getLocaleString(3032).toLowerCase(),
  Atma: getLocaleString(3024).toLowerCase(),

  Ormus: getLocaleString(1011).toLowerCase(),
  Alkor: getLocaleString(1010).toLowerCase(),
  Hratli: getLocaleString(1009).toLowerCase(),
  Asheara: getLocaleString(1008).toLowerCase(),

  Jamella: getLocaleString(1016).toLowerCase(),
  Halbu: getLocaleString(1017).toLowerCase(),
  Tyrael: getLocaleString(1013).toLowerCase(),

  Malah: getLocaleString(22478).toLowerCase(),
  Anya: getLocaleString(22477).toLowerCase(),
  Larzuk: getLocaleString(22476).toLowerCase(),
  Qual_Kehk: getLocaleString(22480).toLowerCase(),
  Nihlathak: getLocaleString(22483).toLowerCase(),

  Cain: getLocaleString(2890).toLowerCase()
};

var Town = {
  telekinesis: true,
  sellTimer: getTickCount(), // shop speedup test

  tasks: [
    { Heal: NPC.Akara, Shop: NPC.Akara, Gamble: NPC.Gheed, Repair: NPC.Charsi, Merc: NPC.Kashya, Key: NPC.Akara, CainID: NPC.Cain },
    { Heal: NPC.Fara, Shop: NPC.Drognan, Gamble: NPC.Elzix, Repair: NPC.Fara, Merc: NPC.Greiz, Key: NPC.Lysander, CainID: NPC.Cain },
    { Heal: NPC.Ormus, Shop: NPC.Ormus, Gamble: NPC.Alkor, Repair: NPC.Hratli, Merc: NPC.Asheara, Key: NPC.Hratli, CainID: NPC.Cain },
    { Heal: NPC.Jamella, Shop: NPC.Jamella, Gamble: NPC.Jamella, Repair: NPC.Halbu, Merc: NPC.Tyrael, Key: NPC.Jamella, CainID: NPC.Cain },
    { Heal: NPC.Malah, Shop: NPC.Malah, Gamble: NPC.Anya, Repair: NPC.Larzuk, Merc: NPC.Qual_Kehk, Key: NPC.Malah, CainID: NPC.Cain }
  ],

  ignoredItemTypes: [ // Items that won't be stashed
    5, // Arrows
    6, // Bolts
    18, // Book (Tome)
    22, // Scroll
    38, // Missile Potion
    41, // Key
    76, // Healing Potion
    77, // Mana Potion
    78, // Rejuvenation Potion
    79, // Stamina Potion
    80, // Antidote Potion
    81 // Thawing Potion
  ],

  /**
   * Performs the configured town chores, including healing, shopping, repairs, and storage.
   * @param {boolean} [repair=false] - Whether to force a repair check.
   * @returns {boolean} Whether the chores sequence completed.
   */
  doChores: function (repair = false) {
    print("[ÿc2Start doChoresÿc0] ::");
    const start = getTickCount();

    if (!me.inTown) {
      this.goToTown();
    }

    Attack.weaponSwitch(Attack.getPrimarySlot());

    this.heal();
    this.identify();
    this.shopItems();
    this.fillTome(518);

    if (Config.FieldID) {
      this.fillTome(519);
    }

    this.buyPotions();
    this.clearInventory();

    Item.autoEquip();
    Item.autoEquipMerc();

    this.buyKeys();
    this.repair(repair);
    this.gamble();

    this.reviveMerc();

    Cubing.doCubing();
    Runewords.makeRunewords();

    Item.autoEquip();
    Item.autoEquipMerc();

    this.stash(true);

    if (Config.SortInventory) {
      this.sortInventory();
    }

    this.clearScrolls();

    /** @see d2bs\kolbot\sdk\uiflag.txt */
    const cancelFlags = [
      0x01, // Inventory Tab open
      0x02, // Character Stat Tab open
      0x04, // Quick sell
      0x08, // NPC Menu open
      0x14, // Waypoint Menu open
      0x16, // Party Tab open
      0x0c, // Shop open at NPC
      0x0f, // Quest Tab open
      0x19, // Stash Tab open
      0x1a // Cube Tab open
    ];

    for (let i = 0; i < cancelFlags.length; i += 1) {
      if (getUIFlag(cancelFlags[i])) {
        delay(500);
        me.cancel();

        break;
      }
    }

    me.cancel();

    print("[ÿc1End doChoresÿc0] ::  ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
    return true;
  },

  /**
   * Handles quest-item interactions that must be completed in town.
   * @returns {void}
   */
  checkQuestItems: function () {
    // Golden Bird stuff
    if (me.getItem(546)) {
      this.goToTown(3);
      this.move(NPC.Meshif);

      const meshif = getUnit(1, NPC.Meshif);

      if (meshif) {
        meshif.openMenu();
        me.cancel();
      }
    }

    if (me.getItem(547)) {
      this.goToTown(3);
      this.move(NPC.Alkor);

      const alkor = getUnit(1, NPC.Alkor);

      if (alkor) {
        for (let i = 0; i < 2; i += 1) {
          alkor.openMenu();
          me.cancel();
        }
      }
    }

    if (me.getItem(545)) {
      const item = me.getItem(545);

      if (item.location > 3) {
        this.openStash();
      }

      item.interact();
    }
  },

  /**
   * Checks whether an item is a quest item or otherwise must not be sold.
   * Selling certain unsellable items can cause timeouts and game crashes.
   * @param {ItemUnit} item - Item to check.
   * @returns {boolean} Whether the item must be kept.
   */
  isQuestItem: function (item) {
    if (!item) return false;

    const unsellables = [
      524, // Scroll of Inifuss
      525, // Key to Cairn Stones
      88, // Wirt's Leg
      89, // Horadric Malus
      552, // Book of Skill
      549, // Horadric Cube
      92, // Staff of Kings
      521, // Viper Amulet
      91, // Horadric Staff
      545, // Potion of Life
      546, // A Jade Figurine
      86, // The Gidbinn
      547, // The Golden Bird
      548, // Lam Esen's Tome
      553, // Khalim's Eye
      554, // Khalim's Heart
      555, // Khalim's Brain
      173, // Khalim's Flail
      174, // Khalim's Will
      551, // Mephisto's Soulstone
      90, // Hellforge Hammer
      644, // Malah's Potion
      646, // Scroll of Resistance
      647, // Key of Terror
      648, // Key of Hate
      649, // Key of Destruction
      653, // Token of Absolution
      654, // Twisted Essence of Suffering
      655, // Charged Essence of Hatred
      656, // Burning Essence of Terror
      650, // Diablo's Horn
      651, // Baal's Eye
      652, // Mephisto's Brain
      657, // Festering Essence of Destruction
      658, // Standard of Heroes
    ];

    if (unsellables.indexOf(item.classid) > -1) return true;

    // in case user forgot to add torch to pickit
    if (item.classid === 527) return true;

    return false;
  },

  /**
   * Opens the NPC and service required for a town task.
   * @param {string} task - Task key from the current act's NPC mapping.
   * @param {string} reason - Reason label used for diagnostics.
   * @returns {Unit | false} The interacted NPC, or false if it could not be opened.
   */
  initNPC: function (task, reason) {
    print("[ÿc2initNPCÿc0] " + reason);

    let npc = getInteractedNPC();

    if (npc && npc.name.toLowerCase() !== this.tasks[me.act - 1][task]) {
      me.cancel();

      npc = null;
    }

    // Jamella gamble fix
    if (task === "Gamble" && npc && npc.name.toLowerCase() === NPC.Jamella) {
      me.cancel();

      npc = null;
    }

    if (!npc) {
      npc = getUnit(1, this.tasks[me.act - 1][task]);

      if (!npc) {
        this.move(this.tasks[me.act - 1][task]);

        npc = getUnit(1, this.tasks[me.act - 1][task]);
      }
    }

    if (!npc || npc.area !== me.area || (!getUIFlag(0x08) && !npc.openMenu())) {
      return false;
    }

    switch (task) {
    case "Shop":
    case "Repair":
    case "Gamble":
      if (!getUIFlag(0x0C) && !npc.startTrade(task)) {
        print("[ÿc9Warningÿc0] :: [ÿc:Town.jsÿc0] Failed to complete " + reason + " at " + npc.name);
        return false;
      }

      break;
    case "Key":
      if (!getUIFlag(0x0C) && !npc.startTrade(me.act === 3 ? "Repair" : "Shop")) {
        print("[ÿc9Warningÿc0] :: [ÿc:Town.jsÿc0] Failed to complete " + reason + " at " + npc.name);
        return false;
      }

      break;
    case "CainID":
      Misc.useMenu(0x0FB4);
      me.cancel();

      break;
    }

    return npc;
  },

  /**
   * Visits the current act's healer when healing is needed.
   * @returns {boolean} Whether healing was unnecessary or the healer was reached.
   */
  heal: function () {
    if (!this.needHealing()) {
      return true;
    }

    if (!this.initNPC("Heal", "heal")) {
      return false;
    }

    return true;
  },

  /**
   * Checks the configured health, mana, and status-effect thresholds.
   * @returns {boolean} Whether the player needs healing.
   */
  needHealing: function () {
    if (me.hp * 100 / me.hpmax <= Config.HealHP || me.mp * 100 / me.mpmax <= Config.HealMP) {
      return true;
    }

    // Status effects
    if (Config.HealStatus && (me.getState(2) || me.getState(9) || me.getState(61))) {
      return true;
    }

    return false;
  },

  /**
   * Buys belt potions and configured health or mana buffers.
   * @returns {boolean} Whether the potion-buying routine completed.
   */
  buyPotions: function () {
    // Ain't got money fo' dat shyt
    if (me.gold < 1000) return false;

    let needPots = false;
    let needBuffer = true;
    const buffer = { hp: 0, mp: 0 };

    const beltSize = Storage.BeltSize();
    let col = this.checkColumns(beltSize);
    let pot;

    // HP/MP Buffer
    if (Config.HPBuffer > 0 || Config.MPBuffer > 0) {
      pot = me.getItem(-1, 0);

      if (pot) {
        do {
          if (pot.location === 3) {
            switch (pot.itemType) {
            case 76:
              buffer.hp += 1;

              break;
            case 77:
              buffer.mp += 1;

              break;
            }
          }
        } while (pot.getNext());
      }
    }

    // Check if we need to buy potions based on Config.MinColumn
    for (let i = 0; i < 4; i += 1) {
      if (["hp", "mp"].indexOf(Config.BeltColumn[i]) > -1 && col[i] > (beltSize - Math.min(Config.MinColumn[i], beltSize))) {
        needPots = true;
      }
    }

    // Check if we need any potions for buffers
    if (buffer.mp < Config.MPBuffer || buffer.hp < Config.HPBuffer) {
      for (let i = 0; i < 4; i += 1) {
        // We can't buy potions because they would go into belt instead
        if (col[i] >= beltSize && (!needPots || Config.BeltColumn[i] === "rv")) {
          needBuffer = false;

          break;
        }
      }
    }

    // We have enough potions in inventory
    if (buffer.mp >= Config.MPBuffer && buffer.hp >= Config.HPBuffer) {
      needBuffer = false;
    }

    // No columns to fill
    if (!needPots && !needBuffer) {
      return true;
    }

    // Buy greater potions in act 4
    if (me.diff === 0 && Pather.accessToAct(4) && me.act < 4) {
      this.goToTown(4);
    }

    const npc = this.initNPC("Shop", "buyPotions");

    if (!npc) {
      return false;
    }

    for (let i = 0; i < 4; i += 1) {
      if (col[i] > 0) {
        //let useShift = this.shiftCheck(col, beltSize);
        pot = this.getPotion(npc, Config.BeltColumn[i]);

        if (pot) {
          //print("ÿc2column ÿc0" + i + "ÿc2 needs ÿc0" + col[i] + " ÿc2potions");

          // Shift+buy will trigger if there's no empty columns or if only the current column is empty
          /*
          if (useShift) {
            pot.buy(true);
          } else { */
          for (let j = 0; j < col[i]; j += 1) {
            pot.buy(false);
          }
          //}
        }
      }

      col = this.checkColumns(beltSize); // Re-initialize columns (needed because 1 shift-buy can fill multiple columns)
    }

    // re-check
    if (needBuffer && buffer.hp < Config.HPBuffer) {
      for (let i = 0; i < Config.HPBuffer - buffer.hp; i += 1) {
        pot = this.getPotion(npc, "hp");

        if (Storage.Inventory.CanFit(pot)) {
          pot.buy(false);
        }
      }
    }

    if (needBuffer && buffer.mp < Config.MPBuffer) {
      for (let i = 0; i < Config.MPBuffer - buffer.mp; i += 1) {
        pot = this.getPotion(npc, "mp");

        if (Storage.Inventory.CanFit(pot)) {
          pot.buy(false);
        }
      }
    }

    return true;
  },

  /**
   * Checks whether shift-buying can fill the configured potion columns safely.
   * @param {number[]} col - Current number of empty slots in each belt column.
   * @param {0 | 1 | 2 | 3 | 4} beltSize - Number of rows in the belt.
   * @returns {boolean} Whether a shift-buy will not fill a column with the wrong potion type.
   */
  shiftCheck: function (col, beltSize) {
    for (let i = 0; i < col.length; i += 1) {
      let fillType;

      // Set type based on non-empty column
      if (!fillType && col[i] > 0 && col[i] < beltSize) {
        fillType = Config.BeltColumn[i];
      }

      if (col[i] >= beltSize) {
        switch (Config.BeltColumn[i]) {
        case "hp":
          // Set type based on empty column
          if (!fillType) fillType = "hp";

          // Can't shift+buy if we need to get differnt potion types
          if (fillType !== "hp") return false;

          break;
        case "mp":
          if (!fillType) {
            fillType = "mp";
          }

          if (fillType !== "mp") {
            return false;
          }

          break;
        case "rv": // Empty rejuv column = can't shift-buy
          return false;
        }
      }
    }

    return true;
  },

  /**
   * Counts empty slots in each belt column.
   * @param {0 | 1 | 2 | 3 | 4} beltSize - Number of rows in the belt.
   * @returns {[number, number, number, number]} Empty slots for the four columns.
   */
  checkColumns: function (beltSize) {
    const col = [beltSize, beltSize, beltSize, beltSize];
    const pot = me.getItem(-1, 2); // Mode 2 = in belt

    // No potions
    if (!pot) {
      return col;
    }

    do {
      col[pot.x % 4] -= 1;
    } while (pot.getNext());

    return col;
  },

  /**
   * Gets the highest available health or mana potion from an NPC.
   * @param {Unit} npc - NPC whose inventory to search.
   * @param {"hp" | "mp"} type - Potion category.
   * @param {1 | 2 | 3 | 4 | 5} [highestPot=5] - Highest potion tier to check.
   * @returns {ItemUnit | false} Matching potion, or false if unavailable.
   */
  getPotion: function (npc, type, highestPot = 5) {
    if (!type) {
      return false;
    }

    if (type !== "hp" && type !== "mp") {
      return false;
    }

    for (let i = highestPot; i > 0; i -= 1) {
      const pot = npc.getItem(type + i);

      if (pot) {
        return pot;
      }
    }

    return false;
  },

  /**
   * Buys scrolls to fill the specified tome, purchasing a Town Portal Tome if needed.
   * @param {number} code - Tome class ID: 518 for Town Portal or 519 for Identify.
   * @returns {boolean} Whether the tome is full or the scroll purchase succeeded.
   */
  fillTome: function (code) {
    if (me.gold < 200) {
      return false;
    }

    if (this.checkScrolls(code) >= 13) {
      return true;
    }

    const npc = this.initNPC("Shop", "fillTome");

    if (!npc) {
      return false;
    }

    delay(500);

    if (code === 518 && !me.findItem(518, 0, 3)) {
      const tome = npc.getItem(518);

      if (tome && Storage.Inventory.CanFit(tome)) {
        try {
          tome.buy();
        } catch (e1) {
          print(e1);

          // Couldn't buy the tome, don't spam the scrolls
          return false;
        }
      } else {
        return false;
      }
    }

    const scroll = npc.getItem(code === 518 ? 529 : 530);

    if (!scroll) {
      return false;
    }

    try {
      scroll.buy(true);
    } catch (e2) {
      print(e2.message);

      return false;
    }

    return true;
  },

  /**
   * Gets the remaining scroll charges in a tome, with special handling for missing tomes.
   * @param {number | string} id - Tome class ID or item code.
   * @returns {number} Remaining charges, or a sentinel count for a missing tome.
   */
  checkScrolls: function (id) {
    const tome = me.findItem(id, 0, 3);

    if (!tome) {
      switch (id) {
      case 519:
      case "ibk":
        return 20; // Ignore missing ID tome
      case 518:
      case "tbk":
        return 0; // Force TP tome check
      }
    }

    return tome.getStat(70);
  },

  /**
   * Identifies and processes inventory items, optionally preserving items otherwise discarded.
   * @param {boolean} [keepItems=false] - Whether to keep items that would otherwise be sold or discarded.
   * @returns {boolean} Whether inventory identification completed.
   */
  identify: function (keepItems) {
    if (keepItems === undefined) {
      keepItems = false;
    }

    this.cainID(keepItems);

    const list = Storage.Inventory.Compare(Config.Inventory);

    if (!list) {
      return false;
    }

    let i;

    // Avoid unnecessary NPC visits
    for (i = 0; i < list.length; i += 1) {
      // Only unid items or sellable junk (low level) should trigger a NPC visit
      if ((!list[i].getFlag(0x10) || Config.LowGold > 0)
        && ([-1, 4].indexOf(Pickit.checkItem(list[i]).result) > -1
          || (!list[i].getFlag(0x10) && (Item.hasTier(list[i]) || Item.hasMercTier(list[i]))))
      ) {
        break;
      }
    }

    if (i === list.length) {
      return false;
    }

    const npc = this.initNPC("Shop", "identify");

    if (!npc) {
      return false;
    }

    const tome = me.findItem(519, 0, 3);

    if (tome && tome.getStat(70) < list.length) {
      this.fillTome(519);
    }

    let tpTomePos = {}; // What's the point of this?

    MainLoop:
    while (list.length > 0) {
      const item = list.shift();

      if (!item.getFlag(0x10) && item.location === 3 && this.ignoredItemTypes.indexOf(item.itemType) === -1) {
        let result = Pickit.checkItem(item);

        // Force ID for unid items matching autoEquip criteria
        if (result.result === 1 && !item.getFlag(0x10) && (Item.hasTier(item) || Item.hasMercTier(item))) {
          result.result = -1;
        }

        switch (result.result) {
        // Items for gold, will sell magics, etc. w/o id, but at low levels
        // magics are often not worth iding.
        case 4:
          if (!this.isQuestItem(item)) {
            print("[ÿc8clearInventoryÿc0] Selling " + Pickit.itemColor(item) + item.name.trim());
            Misc.itemLogger("Sold", item);
            item.sell();
          } else {
            print("[ÿc9Townÿc0] Skip selling quest item: " + item.name.trim());
          }

          break;
        case -1:
          if (tome) {
            this.identifyItem(item, tome);
          } else {
            let scroll = npc.getItem(530);

            if (scroll) {
              if (!Storage.Inventory.CanFit(scroll)) {
                const tpTome = me.findItem(518, 0, 3);

                if (tpTome) {
                  tpTomePos = { x: tpTome.x, y: tpTome.y };
                  tpTome.sell();
                  delay(500);
                }
              }

              delay(500);

              if (Storage.Inventory.CanFit(scroll)) {
                scroll.buy();
              }
            }

            scroll = me.findItem(530, 0, 3);

            if (!scroll) {
              break MainLoop;
            }

            this.identifyItem(item, scroll);
          }

          result = Pickit.checkItem(item);

          /*
          if (!Item.autoEquipCheck(item)) {
            result.result = 0;
          } */

          switch (result.result) {
          case 1:
            // Couldn't ID autoEquip item. Don't log it.
            if (result.result === 1 && Config.AutoEquip && !item.getFlag(0x10) && Item.autoEquipCheck(item)) {
              break;
            }
            
            Misc.itemLogger("Kept", item);
            Misc.logItem("Kept", item, result.line);

            break;
          case -1: // Unidentified
            break;
          case 2: // Cubing
            Misc.itemLogger("Kept", item, "Cubing-Town");
            Cubing.update();

            break;
          case 3: // Runeword (doesn't trigger normally)
            break;
          case 5: // Crafting System
            Misc.itemLogger("Kept", item, "CraftSys-Town");
            CraftingSystem.update(item);

            break;
          default:
            if (!keepItems) {
              if (!this.isQuestItem(item)) {
                print("[ÿc8clearInventoryÿc0] Selling " + Pickit.itemColor(item) + item.name.trim());
                Misc.itemLogger("Sold", item);
                item.sell();
              } else {
                print("[ÿc9Townÿc0] Skip selling quest item: " + Pickit.itemColor(item) + item.name.trim());
              }

              const timer = getTickCount() - this.sellTimer; // Shop speedup test

              if (timer > 0 && timer < 500) {
                delay(timer);
              }
            }

            break;
          }

          break;
        }
      }
    }

    this.fillTome(518); // Check for TP tome in case it got sold for ID scrolls

    return true;
  },

  /**
   * Uses Cain to identify items when enabled and when its eligibility thresholds are met.
   * @param {boolean} [keepItems=false] - Whether to preserve items that Pickit rejects.
   * @returns {boolean} Whether Cain identification was performed or was not needed.
   */
  cainID: function (keepItems) {
    if (!Config.CainID.Enable) {
      return false;
    }

    if (keepItems === undefined) {
      keepItems = false;
    }

    // Check if we're already in a shop. It would be pointless to go to Cain if so.
    const npc = getInteractedNPC();

    if (npc && npc.name.toLowerCase() === this.tasks[me.act - 1].Shop) {
      return false;
    }

    // Check if we may use Cain - minimum gold
    if (me.gold < Config.CainID.MinGold) {
      print("[ÿc:Town.jsÿc0] Can't use Cain - not enough gold.");

      return false;
    }

    me.cancel();
    this.stash(false);

    const unids = this.getUnids();

    if (unids) {
      // Check if we may use Cain - number of unid items
      if (unids.length < Config.CainID.MinUnids) {
        print("[ÿc:Town.jsÿc0] Can't use Cain - not enough unid items.");
        return false;
      }

      // Check if we may use Cain - kept unid items
      for (let i = 0; i < unids.length; i += 1) {
        if (Pickit.checkItem(unids[i]).result > 0) {
          print("[ÿc:Town.jsÿc0] Can't use Cain - can't id a valid item.");
          return false;
        }
      }

      const cain = this.initNPC("CainID", "cainID");

      if (!cain) {
        return false;
      }

      for (let i = 0; i < unids.length; i += 1) {
        const result = Pickit.checkItem(unids[i]);

        /*
        if (!Item.autoEquipCheck(unids[i])) {
          result = 0;
        } */

        switch (result.result) {
        case 0:
          if (!keepItems) {
            Misc.itemLogger("Dropped", unids[i], "cainID");
            unids[i].drop();
          }

          break;
        case 1:
          Misc.itemLogger("Kept", unids[i]);
          Misc.logItem("Kept", unids[i], result.line);

          break;
        default:
          break;
        }
      }
    }

    return true;
  },

  /**
   * Identifies eligible items in the field using an Identify Tome.
   * @returns {boolean} Whether the field-identification pass completed.
   */
  fieldID: function () { // not exactly a town function but whateva
    const list = this.getUnids();

    if (!list) {
      return false;
    }

    const tome = me.findItem(519, 0, 3);

    if (!tome || tome.getStat(70) < list.length) {
      return false;
    }

    while (list.length > 0) {
      const item = list.shift();
      let result = Pickit.checkItem(item);

      // Force ID for unid items matching autoEquip criteria
      if (result.result === 1 && !item.getFlag(0x10) && Item.hasTier(item)) {
        result.result = -1;
      }

      if (result.result === -1) { // unid item that should be identified
        this.identifyItem(item, tome);
        delay(me.ping > 0 ? me.ping : 50);

        result = Pickit.checkItem(item);

        /*
        if (!Item.autoEquipCheck(item)) {
          result.result = 0;
        } */

        switch (result.result) {
        case 0:
          Misc.itemLogger("Dropped", item, "fieldID");

          if (Config.DroppedItemsAnnounce.Enable
            && Config.DroppedItemsAnnounce.Quality.indexOf(item.quality) > -1
          ) {
            say("Dropped: [" + Pickit.itemQualityToName(item.quality).charAt(0).toUpperCase() + Pickit.itemQualityToName(item.quality).slice(1) + "] " + item.fname.split("\n").reverse().join(" ").replace(/ÿc[0-9!"+<;.*]/, "").trim());

            if (Config.DroppedItemsAnnounce.LogToOOG
              && Config.DroppedItemsAnnounce.OOGQuality.indexOf(item.quality) > -1
            ) {
              Misc.logItem("Field Dropped", item, result.line);
            }
          }

          item.drop();

          break;
        case 1:
          Misc.itemLogger("Field Kept", item);
          Misc.logItem("Field Kept", item, result.line);

          break;
        default:
          break;
        }
      }
    }

    delay(200);
    me.cancel();

    return true;
  },

  /**
   * Gets unidentified items from the player's inventory.
   * @returns {ItemUnit[] | false} Copies of unidentified inventory items, or false if none exist.
   */
  getUnids: function () {
    const item = me.getItem(-1, 0);

    if (!item) {
      return false;
    }

    const list = [];

    do {
      if (item.location === 3 && !item.getFlag(0x10)) {
        list.push(copyUnit(item));
      }
    } while (item.getNext());

    if (!list.length) {
      return false;
    }

    return list;
  },

  /**
   * Identifies an item using an Identify Tome or scroll.
   * @param {ItemUnit} unit - Item to identify.
   * @param {ItemUnit} tome - Identify Tome or scroll to use.
   * @returns {boolean} Whether the item was identified.
   */
  identifyItem: function (unit, tome) {
    if (Config.PacketShopping) {
      return Packet.identifyItem(unit, tome);
    }

    if (!unit || unit.getFlag(0x10)) {
      return false;
    }

    this.sellTimer = getTickCount(); // Shop speedup test

    let tick;

    CursorLoop:
    for (let i = 0; i < 3; i += 1) {
      clickItem(1, tome);

      tick = getTickCount();

      while (getTickCount() - tick < 500) {
        if (getCursorType() === 6) {
          break CursorLoop;
        }

        delay(10);
      }
    }

    if (getCursorType() !== 6) {
      return false;
    }

    delay(270);

    for (let i = 0; i < 3; i += 1) {
      if (getCursorType() === 6) {
        clickItem(0, unit);
      }

      tick = getTickCount();

      while (getTickCount() - tick < 500) {
        if (unit.getFlag(0x10)) {
          delay(50);

          return true;
        }

        delay(10);
      }

      delay(300);
    }

    return false;
  },

  /**
   * Buys shop items that match Pickit rules when mini-shop mode is enabled.
   * @returns {boolean} Whether the shop scan completed.
   */
  shopItems: function () {
    if (!Config.MiniShopBot) {
      return true;
    }

    // Don't shop bot if Low Gold is enabled and we don't have enough gold
    if (Config.LowGold > 0 && me.getStat(14) + me.getStat(15) <= Config.LowGold) {
      return true;
    }

    const npc = getInteractedNPC();

    if (!npc || !npc.itemcount) {
      return false;
    }

    const item = npc.getItem();

    if (!item) {
      return false;
    }

    const items = [];

    print("ÿc7MiniShopBotÿc0: Scanning " + npc.itemcount + " items.");

    do {
      if (this.ignoredItemTypes.indexOf(item.itemType) === -1) {
        items.push(copyUnit(item));
      }
    } while (item.getNext());

    for (let i = 0; i < items.length; i += 1) {
      const result = Pickit.checkItem(items[i]);

      if (result.result === 1 /*&& Item.autoEquipCheck(items[i])*/) {
        try {
          const gold = me.getStat(14) + me.getStat(15);

          if (Storage.Inventory.CanFit(items[i])
            && gold >= items[i].getItemCost(0)
            && (Config.LowGold <= 0 || gold >= items[i].getItemCost(0) + Config.LowGold)
          ) {
            Misc.itemLogger("Shopped", items[i]);
            Misc.logItem("Shopped", items[i], result.line);
            items[i].buy();
          }

        } catch (e) {
          print("[ÿc9Errorÿc0] Error while Town.shopItems(): " + e);
        }
      }

      if (Config.LowGold > 0 && me.getStat(14) + me.getStat(15) <= Config.LowGold) {
        break;
      }

      delay(2);
    }

    return true;
  },

  gambleIds: [],

  /**
   * Gambles for configured item types and processes the resulting items.
   * @returns {boolean} Whether gambling completed.
   */
  gamble: function () {
    if (!this.needGamble() || Config.GambleItems.length === 0) {
      return true;
    }

    if (this.gambleIds.length === 0) {
      // change text to classid
      for (let i = 0; i < Config.GambleItems.length; i += 1) {
        if (isNaN(Config.GambleItems[i])) {
          if (NTIPAliasClassID.hasOwnProperty(Config.GambleItems[i].replace(/\s+/g, "").toLowerCase())) {
            this.gambleIds.push(NTIPAliasClassID[Config.GambleItems[i].replace(/\s+/g, "").toLowerCase()]);
          } else {
            Misc.errorReport("ÿc1Invalid gamble entry:ÿc0 " + Config.GambleItems[i]);
          }
        } else {
          this.gambleIds.push(Config.GambleItems[i]);
        }
      }
    }

    if (this.gambleIds.length === 0) {
      return true;
    }

    // Avoid Alkor
    if (me.act === 3) {
      this.goToTown(2);
    }

    const npc = this.initNPC("Gamble", "gamble");

    if (!npc) {
      return false;
    }

    let items = me.findItems(-1, 0, 3);
    const list = [];

    while (items && items.length > 0) {
      list.push(items.shift().gid);
    }

    while (me.gold >= Config.GambleGoldStop) {
      if (!getInteractedNPC()) {
        npc.startTrade("Gamble");
      }

      const item = npc.getItem();
      items = [];

      if (item) {
        do {
          if (this.gambleIds.indexOf(item.classid) > -1) {
            items.push(copyUnit(item));
          }
        } while (item.getNext());

        for (let i = 0; i < items.length; i += 1) {
          if (!Storage.Inventory.CanFit(items[i])) {
            return false;
          }

          me.overhead("Buy: " + items[i].name);
          items[i].buy(false, true);

          const newItem = this.getGambledItem(list);

          if (newItem) {
            const result = Pickit.checkItem(newItem);

            /*
            if (!Item.autoEquipCheck(newItem)) {
              result = 0;
            } */

            switch (result.result) {
            case 1:
              Misc.itemLogger("Gambled", newItem);
              Misc.logItem("Gambled", newItem, result.line);
              list.push(newItem.gid);

              break;
            case 2:
              list.push(newItem.gid);
              Cubing.update();

              break;
            case 5: // Crafting System
              CraftingSystem.update(newItem);

              break;
            default:
              if (!this.isQuestItem(newItem)) {
                print("[ÿc8clearInventoryÿc0] Selling " + Pickit.itemColor(newItem) + newItem.name.trim());
                Misc.itemLogger("Sold", newItem, "Gambling");
                me.overhead("Sell: " + newItem.name);
                newItem.sell();
              } else {
                print("[ÿc9Townÿc0] Skip selling quest item: " + Pickit.itemColor(newItem) + newItem.name.trim());
              }

              if (!Config.PacketShopping) {
                delay(500);
              }

              break;
            }
          }
        }
      }

      me.cancel();
    }

    return true;
  },

  /**
   * Checks whether gambling is enabled and the starting gold threshold is met.
   * @returns {boolean} Whether gambling should run.
   */
  needGamble: function () {
    return Config.Gamble && me.gold >= Config.GambleGoldStart;
  },

  /**
   * Gets the first newly gambled item found in the player's inventory.
   * @param {number[]} [list=[]] - GIDs of items already processed.
   * @returns {ItemUnit | false} Newly found item, or false if none is present.
   */
  getGambledItem: function (list = []) {
    const items = me.findItems(-1, 0, 3);

    // eslint-disable-next-line prefer-const
    for (let item of items) {
      if (list.indexOf(item.gid) === -1) {
        for (let j = 0; j < 3; j += 1) {
          if (item.getFlag(0x10)) {
            break;
          }

          delay(100);
        }

        return item;
      }
    }

    return false;
  },

  /**
   * Buys keys from the appropriate act vendor when keys are wanted.
   * @returns {boolean} Whether the key-buying routine completed.
   */
  buyKeys: function () {
    if (!this.wantKeys()) {
      return true;
    }

    // Avoid Hratli
    if (me.act === 3) {
      this.goToTown(Pather.accessToAct(4) ? 4 : 2);
    }

    const npc = this.initNPC("Key", "buyKeys");

    if (!npc) {
      return false;
    }

    const key = npc.getItem("key");

    if (!key) {
      return false;
    }

    try {
      key.buy(true);
    } catch (e) {
      print("[ÿc9Errorÿc0] Error while Town.buyKeys(): " + e);
      return false;
    }

    return true;
  },

  /**
   * Counts available key charges, or returns the full threshold when keys are unnecessary.
   * @returns {number} Key count or 12 when chest opening does not require more keys.
   */
  checkKeys: function () {
    if (!Config.OpenChests
      || me.classid === 6 // Assassin
      || me.gold < 540
      || (!me.getItem("key") && !Storage.Inventory.CanFit({ sizex: 1, sizey: 1, gid: 13378008 }))
    ) {
      return 12;
    }

    let count = 0;
    const key = me.findItems(543, 0, 3);

    if (key) {
      for (let i = 0; i < key.length; i += 1) {
        count += key[i].getStat(70);
      }
    }

    return count;
  },

  /**
   * Checks whether the key count is at or below zero.
   * @returns {boolean} Whether keys are needed.
   */
  needKeys: function () {
    return this.checkKeys() <= 0;
  },

  /**
   * Checks whether the key count is at or below the refill threshold.
   * @returns {boolean} Whether the player should buy keys.
   */
  wantKeys: function () {
    return this.checkKeys() <= 6;
  },

  /**
   * Checks whether a rune is needed as an ingredient for configured cube repairs.
   * @param {ItemUnit} item - Rune to check.
   * @returns {boolean} Whether more of this rune is required.
   */
  repairIngredientCheck: function (item) {
    if (!Config.CubeRepair) {
      return false;
    }

    let needRal = 0;
    let needOrt = 0;

    const items = this.getItemsForRepair(Config.RepairPercent, false);

    if (items && items.length) {
      while (items.length > 0) {
        switch (items.shift().itemType) {
        case 2:
        case 3:
        case 15:
        case 16:
        case 19:
        case 69:
        case 70:
        case 71:
        case 72:
        case 75:
          needRal += 1;

          break;
        default:
          needOrt += 1;

          break;
        }
      }
    }

    switch (item.classid) {
    case 617:
      if (needRal && (!me.findItems(617) || me.findItems(617) < needRal)) {
        return true;
      }

      break;
    case 618:
      if (needOrt && (!me.findItems(618) || me.findItems(618) < needOrt)) {
        return true;
      }

      break;
    }

    return false;
  },

  /**
   * Repairs eligible equipped items with cube recipes.
   * @returns {boolean} Whether cube repair was attempted successfully.
   */
  cubeRepair: function () {
    if (!Config.CubeRepair || !me.getItem(549)) {
      return false;
    }

    const items = this.getItemsForRepair(Config.RepairPercent, false);

    items.sort(
      /**
       * Sorts items by their current durability percentage.
       * @param {ItemUnit} a - First item.
       * @param {ItemUnit} b - Second item.
       * @returns {number} Durability-percentage comparison for sorting.
       */
      function (a, b) {
        return a.getStat(72) * 100 / a.getStat(73) - b.getStat(72) * 100 / b.getStat(73);
      }
    );

    while (items.length > 0) {
      this.cubeRepairItem(items.shift());
    }

    return true;
  },

  /**
   * Repairs one equipped item with the matching cube recipe and re-equips it.
   * @param {ItemUnit} item - Equipped item to repair.
   * @returns {boolean} Whether the item was repaired and re-equipped.
   */
  cubeRepairItem: function (item) {
    const bodyLoc = item.bodylocation;

    if (item.mode !== 1) {
      return false;
    }

    let rune;

    switch (item.itemType) {
    case 2:
    case 3:
    case 15:
    case 16:
    case 19:
    case 69:
    case 70:
    case 71:
    case 72:
    case 75:
      rune = me.getItem(617); // Ral rune

      break;
    default:
      rune = me.getItem(618); // Ort rune

      break;
    }

    if (rune && Town.openStash() && Cubing.openCube() && Cubing.emptyCube()) {
      let cubeItems;

      for (let i = 0; i < 100; i += 1) {
        if (!me.itemoncursor) {
          if (Storage.Cube.MoveTo(item) && Storage.Cube.MoveTo(rune)) {
            transmute();
            delay(1000 + me.ping);
          }

          cubeItems = me.findItems(-1, -1, 6); // Get cube contents

          if (cubeItems.length === 1) { // We expect only one item in cube
            cubeItems[0].toCursor();
          }
        }

        if (me.itemoncursor) {
          for (let j = 0; j < 3; j += 1) {
            clickItem(0, bodyLoc);
            delay(me.ping * 2 + 500);

            if (cubeItems[0].bodylocation === bodyLoc) {
              print("[ÿc:Town.jsÿc0] " + cubeItems[0].fname.split("\n").reverse().join(" ").replace(/ÿc[0-9!"+<;.*]/, "").trim() + " successfully repaired and equipped.");
              D2Bot.printToConsole(cubeItems[0].fname.split("\n").reverse().join(" ").replace(/ÿc[0-9!"+<;.*]/, "").trim() + " successfully repaired and equipped.", 5);

              return true;
            }
          }
        }

        delay(200);
      }

      Misc.errorReport("Failed to put repaired item back on.");
      D2Bot.stop();
    }

    return false;
  },

  /**
   * Repairs equipment and replaces depleted quivers when needed.
   * @param {boolean} [force=false] - Whether to repair even when no repair is otherwise needed.
   * @returns {boolean} Whether the repair routine completed.
   */
  repair: function (force = false) {
    if (this.cubeRepair()) {
      return true;
    }

    const repairAction = this.needRepair();

    if (force && repairAction.indexOf("repair") === -1) {
      repairAction.push("repair");
    }

    if (!repairAction || !repairAction.length) {
      return true;
    }

    let npc;

    // eslint-disable-next-line prefer-const
    for (let action of repairAction) {
      switch (action) {
      case "repair":
        me.act === 3 && this.goToTown(Pather.accessToAct(4) ? 4 : 2);
        npc = this.initNPC("Repair", "repair");

        if (!npc) {
          return false;
        }

        me.repair();

        break;
      case "buyQuiver":
        const bowCheck = Attack.usingBow();

        if (bowCheck) {
          let quiver = bowCheck === "bow" ? "aqv" : "cqv";
          const myQuiver = me.getItem(quiver, 1);

          !!myQuiver && myQuiver.drop();

          npc = this.initNPC("Repair", "repair");

          if (!npc) {
            return false;
          }

          quiver = npc.getItem(quiver);

          !!quiver && quiver.buy();
        }

        break;
      }
    }

    return true;
  },

  /**
   * Determines which repair actions are needed for equipment and quivers.
   * @returns {string[]} Required actions: "repair" and/or "buyQuiver".
   */
  needRepair: function () {
    const repairAction = [];

    // Arrow/Bolt check
    const bowCheck = Attack.usingBow();
    let quiver;

    if (bowCheck) {
      switch (bowCheck) {
      case "bow":
        quiver = me.getItem("aqv", 1); // Equipped arrow quiver

        break;
      case "crossbow":
        quiver = me.getItem("cqv", 1); // Equipped bolt quiver

        break;
      }

      if (!quiver) { // Out of arrows/bolts
        repairAction.push("buyQuiver");
      } else {
        const quantity = quiver.getStat(70);

        if (typeof quantity === "number"
          && quantity * 100 / getBaseStat("items", quiver.classid, "maxstack") <= Config.RepairPercent
        ) {
          repairAction.push("buyQuiver");
        }
      }
    }

    const canAfford = me.gold >= me.getRepairCost();

    // Repair durability/quantity/charges
    if (canAfford) {
      if (this.getItemsForRepair(Config.RepairPercent, true).length > 0) {
        repairAction.push("repair");
      }
      // amazon and barb always check needRepair() with every doAttack() call
    } else if (me.inTown && this.getItemsForRepair(Config.RepairPercent, true).length > 0) {
      print("[ÿc:Town.jsÿc0] Can't afford repairs.");
    }

    return repairAction;
  },

  /**
   * Gets equipped items that need durability, quantity, or charge restoration.
   * @param {number} repairPercent - Threshold percentage at or below which repair is needed.
   * @param {boolean} chargedItems - Whether to include charged-skill items.
   * @returns {ItemUnit[]} Copies of items that need repair.
   */
  getItemsForRepair: function (repairPercent, chargedItems) {
    const itemList = [];
    const item = me.getItem(-1, 1);

    if (item) {
      do {
        if (!item.getFlag(0x400000)) { // Cannot repair ethereal items
          if (!item.getStat(152)) { // Cannot repair indestructible items
            switch (item.itemType) {
            // Quantity check
            case 42: // Throwing knives
            case 43: // Throwing axes
            case 44: // Javelins
            case 87: // Amazon javelins
              const quantity = item.getStat(70);

              // Stat 254 = increased stack size
              if (typeof quantity === "number"
                && quantity * 100 / (getBaseStat("items", item.classid, "maxstack") + item.getStat(254)) <= repairPercent
              ) {
                itemList.push(copyUnit(item));
              }

              break;
              // Durability check
            default:
              const durability = item.getStat(72);

              if (typeof durability === "number" && durability * 100 / item.getStat(73) <= repairPercent) {
                itemList.push(copyUnit(item));
              }

              break;
            }
          }

          if (chargedItems) {
            // Charged item check
            const charge = item.getStat(-2)[204];

            if (typeof (charge) === "object") {
              if (charge instanceof Array) {
                for (let i = 0; i < charge.length; i += 1) {
                  if (charge[i] !== undefined
                    && charge[i].hasOwnProperty("charges")
                    && charge[i].charges * 100 / charge[i].maxcharges <= repairPercent
                  ) {
                    itemList.push(copyUnit(item));
                  }
                }

              } else if (charge.charges * 100 / charge.maxcharges <= repairPercent) {
                itemList.push(copyUnit(item));
              }
            }
          }
        }
      } while (item.getNext());
    }

    return itemList;
  },

  /**
   * Revives the mercenary when configured and eligible.
   * @returns {boolean} Whether the mercenary was revived or did not need revival.
   */
  reviveMerc: function () {
    if (!this.needMerc()) {
      return true;
    }

    const preArea = me.area;

    // Avoid Aheara
    if (me.act === 3) {
      this.goToTown(Pather.accessToAct(4) ? 4 : 2);
    }

    const npc = Town.initNPC("Merc", "reviveMerc");

    if (!npc) {
      return false;
    }

    MainLoop:
    for (let i = 0; i < 3; i += 1) {
      const dialog = getDialogLines();

      for (let lines = 0; lines < dialog.length; lines += 1) {
        if (dialog[lines].text.match(":", "gi")) {
          dialog[lines].handler();
          delay(Math.max(750, me.ping * 2));
        }

        // "You do not have enough gold for that."
        if (dialog[lines].text.match(getLocaleString(3362), "gi")) {
          return false;
        }
      }

      const tick = getTickCount();

      while (getTickCount() - tick < 2000) {
        if (!!me.getMerc()) {
          delay(Math.max(750, me.ping * 2));

          break MainLoop;
        }

        delay(200);
      }
    }

    Attack.checkInfinity();

    if (!!me.getMerc()) {
      if (Config.MercWatch) { // Cast BO on merc so he doesn't just die again
        print("MercWatch precast");
        Pather.useWaypoint("random");
        Precast.doPrecast(preArea);
        Pather.useWaypoint(preArea);
      }

      return true;
    }

    return false;
  },

  /**
   * Checks whether the configured mercenary is dead and can be revived.
   * @returns {boolean} Whether revival is needed.
   */
  needMerc: function () {
    if (me.gametype === 0 || !Config.UseMerc || me.gold < me.mercrevivecost) { // gametype 0 = classic
      return false;
    }

    // me.getMerc() might return null if called right after taking a portal,
    // that's why there's retry attempts
    for (let i = 0; i < 3; i += 1) {
      const merc = me.getMerc();

      if (merc && merc.mode !== 0 && merc.mode !== 12) {
        return false;
      }

      delay(100);
    }

    // In case we never had a merc
    // and Config.UseMerc is still set to true for some odd reason
    if (!me.mercrevivecost) {
      return false;
    }

    return true;
  },

  /**
   * Checks whether an item is eligible to be stashed.
   * @param {ItemUnit} item - Item to check.
   * @returns {boolean} Whether the item can fit and is not excluded.
   */
  canStash: function (item) {
    const ignoredClassids = [91, 174]; // Some quest items that have to be in inventory or equipped

    if (this.ignoredItemTypes.indexOf(item.itemType) > -1
      || ignoredClassids.indexOf(item.classid) > -1
      || !Storage.Stash.CanFit(item)
    ) {
      return false;
    }

    return true;
  },

  /**
   * Moves eligible inventory items and optionally gold into the stash.
   * @param {boolean} [stashGold=true] - Whether to deposit gold when the configured threshold is met.
   * @returns {boolean} Whether the stash routine completed.
   */
  stash: function (stashGold) {
    if (stashGold === undefined) {
      stashGold = true;
    }

    if (!this.needStash()) {
      return true;
    }

    me.cancel();

    const items = Storage.Inventory.Compare(Config.Inventory);

    if (items) {
      if (Config.SortStash) {
        this.sortStash(); // sort existing items before trying to stash new items
      }

      for (let i = 0; i < items.length; i += 1) {
        if (this.canStash(items[i])) {
          const result = (
            NTIP.CheckItem(items[i], NTIP_CheckListNoTier, true).result > 0
            && NTIP.CheckItem(items[i], NTIP_CheckListNoTier, true).result < 4
          ) || Cubing.keepItem(items[i])
            || Runewords.keepItem(items[i])
            || CraftingSystem.keepItem(items[i]);

          // Don't stash low tier autoequip items.
          /*
          if (Config.AutoEquip && Pickit.checkItem(items[i]).result === 1) {
            const tier = NTIP.GetTier(items[i]);
            
            if (tier > 0 && tier < 100) {
              result = false;
            }
          } */

          if (result) {
            Misc.itemLogger("Stashed", items[i]);
            Storage.Stash.MoveTo(items[i]);
          }
        }
      }
    }

    // Stash gold
    if (stashGold) {
      if (me.getStat(14) >= Config.StashGold && me.getStat(15) < 25e5 && this.openStash()) {
        gold(me.getStat(14), 3);
        delay(1000); // allow UI to initialize

        me.cancel();
      }
    }

    return true;
  },

  /**
   * Checks whether inventory items or gold should be moved to the stash.
   * @returns {boolean} Whether stashing is needed.
   */
  needStash: function () {
    if (Config.StashGold && me.getStat(14) >= Config.StashGold && me.getStat(15) < 25e5) {
      return true;
    }

    const items = Storage.Inventory.Compare(Config.Inventory);

    for (let i = 0; i < items.length; i += 1) {
      if (Storage.Stash.CanFit(items[i])) {
        return true;
      }
    }

    return false;
  },

  /**
   * Opens the stash interface in the current act.
   * @returns {boolean} Whether the stash interface opened.
   */
  openStash: function () {
    if (getUIFlag(0x1a) && !Cubing.closeCube()) {
      return false;
    }

    if (getUIFlag(0x19)) {
      return true;
    }

    for (let i = 0; i < 5; i += 1) {
      me.cancel();

      if (this.move("stash")) {
        const stash = getUnit(2, 267);

        if (stash) {
          Misc.click(0, 0, stash);
          //stash.interact();

          const tick = getTickCount();

          while (getTickCount() - tick < 5000) {
            if (getUIFlag(0x19)) {
              delay(100 + me.ping * 2); // allow UI to initialize

              return true;
            }

            delay(100);
          }
        }
      }

      Packet.flash(me.gid);
    }

    return false;
  },

  /**
   * Finds and retrieves the player's corpse, if one is present.
   * @returns {boolean} Whether corpse recovery completed or no corpse was present.
   */
  getCorpse: function () {
    const tick = getTickCount();

    let corpse;

    // No equipped items - high chance of dying in last game, force retries
    if (!me.getItem(-1, 1)) {
      for (let i = 0; i < 5; i += 1) {
        corpse = getUnit(0, me.name, 17);

        if (corpse) {
          break;
        }

        delay(500);
      }
    } else {
      corpse = getUnit(0, me.name, 17);
    }

    if (!corpse) {
      return true;
    }

    const corpseList = [];

    do {
      if (corpse.dead && corpse.name === me.name && (getDistance(me.x, me.y, corpse.x, corpse.y) <= 20 || me.inTown)) {
        corpseList.push(copyUnit(corpse));
      }
    } while (corpse.getNext());

    while (corpseList.length > 0) {
      if (me.dead) {
        return false;
      }

      const gid = corpseList[0].gid;

      Pather.moveToUnit(corpseList[0]);
      Misc.click(0, 0, corpseList[0]);
      delay(500);

      if (getTickCount() - tick > 3000) {
        const coord = CollMap.getRandCoordinate(me.x, -1, 1, me.y, -1, 1, 4);
        Pather.moveTo(coord.x, coord.y);
      }

      if (getTickCount() - tick > 30000) {
        D2Bot.printToConsole("Failed to get corpse, stopping.", 9); // 9 = sdk.colors.D2Bot.Red
        D2Bot.stop();
      }

      !getUnit(0, -1, -1, gid) && corpseList.shift();
    }

    me.gametype === 0 && this.checkShard(); // 0 = classic character

    return true;
  },

  /**
   * Ensures the classic character's Stone of Jordan shard remains equipped appropriately.
   * @returns {boolean} Whether the check completed.
   */
  checkShard: function () {
    const check = { left: false, right: false };

    let item = me.getItem("bld", 0);
    let shard;

    if (item) {
      do {
        if (item.location === 3 && item.quality === 7) {
          shard = copyUnit(item);

          break;
        }
      } while (item.getNext());
    }

    if (!shard) {
      return true;
    }

    item = me.getItem(-1, 1);

    if (item) {
      do {
        if (item.bodylocation === 4) {
          check.right = true;
        }

        if (item.bodylocation === 5) {
          check.left = true;
        }
      } while (item.getNext());
    }

    if (!check.right) {
      shard.toCursor();

      while (me.itemoncursor) {
        clickItem(0, 4);
        delay(500);
      }

    } else if (!check.left) {
      shard.toCursor();

      while (me.itemoncursor) {
        clickItem(0, 5);
        delay(500);
      }
    }

    return true;
  },

  /**
   * Removes belt potions that do not match their configured column types.
   * @returns {boolean} Whether belt cleanup completed.
   */
  clearBelt: function () {
    while (!me.gameReady) {
      delay(100);
    }

    const item = me.getItem(-1, 2);

    if (item) {
      const clearList = [];

      do {
        switch (item.itemType) {
        case 76: // Healing
          if (Config.BeltColumn[item.x % 4] !== "hp") {
            clearList.push(copyUnit(item));
          }

          break;
        case 77: // Mana
          if (Config.BeltColumn[item.x % 4] !== "mp") {
            clearList.push(copyUnit(item));
          }

          break;
        case 78: // Rejuvenation
          if (Config.BeltColumn[item.x % 4] !== "rv") {
            clearList.push(copyUnit(item));
          }

          break;
        }
      } while (item.getNext());

      while (clearList.length > 0) {
        clearList.shift().interact();
        delay(200);
      }
    }

    return true;
  },

  /**
   * Sells or drops loose scrolls from the inventory.
   * @returns {boolean} Whether scroll cleanup completed.
   */
  clearScrolls: function () {
    const items = me.getItems();

    for (let i = 0; !!items && i < items.length; i += 1) {
      if (items[i].location === 3 && items[i].mode === 0 && items[i].itemType === 22) {
        if (getUIFlag(0xC) || (Config.PacketShopping && getInteractedNPC() && getInteractedNPC().itemcount > 0)) { // Might as well sell the item if already in shop
          if (!this.isQuestItem(items[i])) {
            print("[ÿc8clearInventoryÿc0] Selling " + Pickit.itemColor(items[i]) + items[i].name.trim());
            Misc.itemLogger("Sold", items[i]);
            items[i].sell();
          } else {
            print("[ÿc9Townÿc0] Skip selling quest item: " + Pickit.itemColor(items[i]) + items[i].name.trim());
          }

        } else {
          Misc.itemLogger("Dropped", items[i], "clearScrolls");
          items[i].drop();
        }
      }
    }

    return true;
  },

  /**
   * Returns eligible potions to the belt and sells or drops unwanted inventory items.
   * @param {boolean} [forceSell=false] - Whether to open a shop to sell eligible junk.
   * @returns {boolean} Whether inventory cleanup completed.
   */
  clearInventory: function (forceSell) {
    if (forceSell === undefined) {
      forceSell = false;
    }

    this.checkQuestItems(); // only golden bird quest for now

    // Return potions to belt
    let items = [];
    let item = me.getItem(-1, 0);

    if (item) {
      do {
        if (item.location === 3 && [76, 77, 78].indexOf(item.itemType) > -1) {
          items.push(copyUnit(item));
        }
      } while (item.getNext());

      const beltSize = Storage.BeltSize();
      let col = this.checkColumns(beltSize);

      // Sort from HP to RV
      items.sort(
        /**
         * Sorts potions by item type for consistent belt placement.
         * @param {ItemUnit} a - First potion.
         * @param {ItemUnit} b - Second potion.
         * @returns {number} Item-type comparison for sorting.
         */
        function (a, b) {
          return a.itemType - b.itemType;
        }
      );

      while (items.length) {
        item = items.shift();

        for (let i = 0; i < 4; i += 1) {
          if (item.code.indexOf(Config.BeltColumn[i]) > -1 && col[i] > 0) {
            if (col[i] === beltSize) { // Pick up the potion and put it in belt if the column is empty
              if (item.toCursor()) {
                clickItem(0, i, 0, 2);
              }
            } else {
              clickItem(2, item.x, item.y, item.location); // Shift-click potion
            }

            delay(me.ping + 200);

            col = this.checkColumns(beltSize);
          }
        }
      }
    }

    // Cleanup remaining potions
    item = me.getItem(-1, 0);

    if (item) {
      items = [
        [], // array for hp
        [] // array for mp
      ];

      do {
        if (item.itemType === 76) {
          items[0].push(copyUnit(item));
        }

        if (item.itemType === 77) {
          items[1].push(copyUnit(item));
        }
      } while (item.getNext());

      // Cleanup healing potions
      while (items[0].length > Config.HPBuffer) {
        items[0].shift().interact();
        delay(200 + me.ping);
      }

      // Cleanup mana potions
      while (items[1].length > Config.MPBuffer) {
        items[1].shift().interact();
        delay(200 + me.ping);
      }
    }

    // Any leftover items from a failed ID (crashed game, disconnect etc.)
    items = Storage.Inventory.Compare(Config.Inventory);

    for (let i = 0; !!items && i < items.length; i += 1) {
      if ([18, 41, 76, 77, 78].indexOf(items[i].itemType) === -1 // Don't drop tomes, keys or potions
        // Keep some quest items  
        && items[i].classid !== 524 // Scroll of Inifuss
        && items[i].classid !== 525 // Key to Cairn Stones
        && items[i].classid !== 549 // Horadric Cube
        && items[i].classid !== 92 // Staff of Kings
        && items[i].classid !== 521 // Viper Amulet
        && items[i].classid !== 91 // Horadric Staff
        && items[i].classid !== 552 // Book of Skill
        && items[i].classid !== 545 // Potion of Life
        && items[i].classid !== 546 // A Jade Figurine
        && items[i].classid !== 547 // The Golden Bird
        && items[i].classid !== 548 // Lam Esen's Tome
        && items[i].classid !== 553 // Khalim's Eye
        && items[i].classid !== 554 // Khalim's Heart
        && items[i].classid !== 555 // Khalim's Brain
        && items[i].classid !== 173 // Khalim's Flail
        && items[i].classid !== 174 // Khalim's Will
        && items[i].classid !== 644 // Malah's Potion
        && items[i].classid !== 646 // Scroll of Resistance
        && (items[i].code !== 529 || !!me.findItem(518, 0, 3)) // Don't throw scrolls if no tome is found (obsolete code?)
        && (items[i].code !== 530 || !!me.findItem(519, 0, 3)) // Don't throw scrolls if no tome is found (obsolete code?)
        && !Cubing.keepItem(items[i]) // Don't throw cubing ingredients
        && !Runewords.keepItem(items[i]) // Don't throw runeword ingredients
        && !CraftingSystem.keepItem(items[i]) // Don't throw crafting system ingredients
      ) {
        const result = Pickit.checkItem(items[i]).result;

        // Drop old gear without dura
        /*
        if (result === 1) {
          var tier = NTIP.GetTierEx(items[i], "Tier", NTIP_CheckList, false);
          var mercTier = NTIP.GetTierEx(items[i], "MercTier", NTIP_CheckList, false);
          
          if ((tier > 0 && !Item.autoEquipCheck(items[i], tier)) || (mercTier > 0 && !Item.autoEquipCheckMerc(items[i], mercTier))) {
            var durability = item.getStat(72);
            var maxDura = item.getStat(73);
        
            if (typeof durability === "number" && durability <= 0) {
              result = 0;
            }
          }
        } */

        switch (result) {
        case 0: // Drop item
          if ((getUIFlag(0x0C) || getUIFlag(0x08))
            && (items[i].getItemCost(1) <= 1 || items[i].itemType === 39) // Quest items and such
          ) {
            me.cancel();
            delay(200);
          }

          if (forceSell) {
            this.initNPC("Shop", "clearInventory");
          }

          // Might as well sell the item if already in shop
          if (getUIFlag(0xC)
            || (Config.PacketShopping && getInteractedNPC() && getInteractedNPC().itemcount > 0)
          ) {
            if (!this.isQuestItem(items[i])) {
              print("[ÿc8clearInventoryÿc0] Selling " + Pickit.itemColor(items[i]) + items[i].name.trim());
              Misc.itemLogger("Sold", items[i]);
              items[i].sell();
            } else {
              print("[ÿc9Townÿc0] Skip selling quest item: " + Pickit.itemColor(items[i]) + items[i].name.trim());
            }

          } else {
            print("[ÿc8clearInventoryÿc0] Dropped " + Pickit.itemColor(items[i]) + items[i].name.trim());
            Misc.itemLogger("Dropped", items[i], "clearInventory");
            items[i].drop();
          }

          break;
        case 4: // Sell item
          try {
            if (!this.isQuestItem(items[i])) {
              print("[ÿc8clearInventoryÿc0] Selling " + Pickit.itemColor(items[i]) + items[i].name.trim() + " ÿc0(lowGold)");
              this.initNPC("Shop", "clearInventory");
              Misc.itemLogger("Sold", items[i]);
              items[i].sell();
            } else {
              print("[ÿc9Townÿc0] Skip selling quest item: " + Pickit.itemColor(items[i]) + items[i].name.trim());
            }

          } catch (e) {
            print("[ÿc9Errorÿc0] Error while Town.clearInventory(): " + e);
          }

          break;
        }
      }
    }

    return true;
  },

  /**
   * Sorts items in the inventory using the configured ordering rules.
   * @returns {boolean} Whether inventory sorting completed.
   */
  sortInventory: function () {
    Storage.Inventory.SortItems(Config.ItemsSortedFromLeft, Config.ItemsSortedFromRight);
    return true;
  },

  /**
   * Sorts items in the stash.
   * @returns {boolean} Whether stash sorting completed.
   */
  sortStash: function () {
    Storage.Stash.SortItems();
    return true;
  },

  act: [{}, {}, {}, {}, {}],

  /**
   * Initializes coordinates for services and interaction spots in the current act.
   * @returns {boolean} Whether initialization completed.
   */
  initialize: function () {
    //print("Initialize town " + me.act);

    switch (me.act) {
    case 1:
      const wp = getPresetUnit(1, 2, 119);
      const fireUnit = getPresetUnit(1, 2, 39);

      if (!fireUnit) {
        return false;
      }

      const fire = [fireUnit.roomx * 5 + fireUnit.x, fireUnit.roomy * 5 + fireUnit.y];

      this.act[0].spot = {};
      this.act[0].spot.stash = [fire[0] - 7, fire[1] - 12];
      this.act[0].spot[NPC.Warriv] = [fire[0] - 5, fire[1] - 2];
      this.act[0].spot[NPC.Cain] = [fire[0] + 6, fire[1] - 5];
      this.act[0].spot[NPC.Kashya] = [fire[0] + 14, fire[1] - 4];
      this.act[0].spot[NPC.Akara] = [fire[0] + 56, fire[1] - 30];
      this.act[0].spot[NPC.Charsi] = [fire[0] - 39, fire[1] - 25];
      this.act[0].spot[NPC.Gheed] = [fire[0] - 34, fire[1] + 36];
      this.act[0].spot.portalspot = [fire[0] + 10, fire[1] + 18];
      this.act[0].spot.waypoint = [wp.roomx * 5 + wp.x, wp.roomy * 5 + wp.y];
      this.act[0].initialized = true;

      break;
    case 2:
      this.act[1].spot = {};
      this.act[1].spot[NPC.Fara] = [5124, 5082];
      this.act[1].spot[NPC.Cain] = [5124, 5082];
      this.act[1].spot[NPC.Lysander] = [5118, 5104];
      this.act[1].spot[NPC.Greiz] = [5033, 5053];
      this.act[1].spot[NPC.Elzix] = [5032, 5102];
      this.act[1].spot.palace = [5088, 5153];
      this.act[1].spot.sewers = [5221, 5181];
      this.act[1].spot[NPC.Meshif] = [5205, 5058];
      this.act[1].spot[NPC.Drognan] = [5097, 5035];
      this.act[1].spot[NPC.Atma] = [5137, 5060];
      this.act[1].spot[NPC.Warriv] = [5152, 5201];
      this.act[1].spot.portalspot = [5168, 5060];
      this.act[1].spot.stash = [5124, 5076];
      this.act[1].spot.waypoint = [5070, 5083];
      this.act[1].initialized = true;

      break;
    case 3:
      this.act[2].spot = {};
      this.act[2].spot[NPC.Meshif] = [5118, 5168];
      this.act[2].spot[NPC.Hratli] = [5223, 5048, 5127, 5172];
      this.act[2].spot[NPC.Ormus] = [5129, 5093];
      this.act[2].spot[NPC.Asheara] = [5043, 5093];
      this.act[2].spot[NPC.Alkor] = [5083, 5016];
      this.act[2].spot[NPC.Cain] = [5148, 5066];
      this.act[2].spot.stash = [5144, 5059];
      this.act[2].spot.portalspot = [5150, 5063];
      this.act[2].spot.waypoint = [5158, 5050];
      this.act[2].initialized = true;

      break;
    case 4:
      this.act[3].spot = {};
      this.act[3].spot[NPC.Cain] = [5027, 5027];
      this.act[3].spot[NPC.Halbu] = [5089, 5031];
      this.act[3].spot[NPC.Tyrael] = [5027, 5027];
      this.act[3].spot[NPC.Jamella] = [5088, 5054];
      this.act[3].spot.stash = [5022, 5040];
      this.act[3].spot.portalspot = [5045, 5042];
      this.act[3].spot.waypoint = [5043, 5018];
      this.act[3].initialized = true;

      break;
    case 5:
      this.act[4].spot = {};
      this.act[4].spot.portalspot = [5098, 5019];
      this.act[4].spot.stash = [5129, 5061];
      this.act[4].spot[NPC.Larzuk] = [5141, 5045];
      this.act[4].spot[NPC.Malah] = [5078, 5029];
      this.act[4].spot[NPC.Cain] = [5119, 5061];
      this.act[4].spot[NPC.Qual_Kehk] = [5066, 5083];
      this.act[4].spot[NPC.Anya] = [5112, 5120];
      this.act[4].spot.portal = [5118, 5120];
      this.act[4].spot.waypoint = [5113, 5068];
      this.act[4].spot[NPC.Nihlathak] = [5071, 5111];
      this.act[4].initialized = true;

      break;
    }

    return true;
  },

  /**
   * Moves to a named town service or location, retrying the movement when needed.
   * @param {string} spot - NPC name or configured town spot key.
   * @returns {boolean} Whether the destination was reached.
   */
  move: function (spot) {
    if (!me.inTown) {
      this.goToTown();
    }

    if (!this.act[me.act - 1].initialized) {
      this.initialize();
    }

    // Act 5 wp -> portalspot override - ActMap.cpp crash
    if (me.act === 5 && spot === "portalspot" && getDistance(me.x, me.y, 5113, 5068) <= 8) {
      const path = [5113, 5068, 5108, 5051, 5106, 5046, 5104, 5041, 5102, 5027, 5098, 5018];

      for (let i = 0; i < path.length; i += 2) {
        Pather.walkTo(path[i], path[i + 1]);
      }

      return true;
    }

    for (let i = 0; i < 3; i += 1) {
      if (this.moveToSpot(spot)) {
        return true;
      }

      Packet.flash(me.gid);
    }

    return false;
  },

  /**
   * Moves to and verifies a configured town location.
   * @param {string} spot - NPC name or configured town spot key.
   * @returns {boolean} Whether the destination was reached.
   */
  moveToSpot: function (spot) {
    if (!this.act[me.act - 1].hasOwnProperty("spot") || !this.act[me.act - 1].spot.hasOwnProperty(spot)) {
      return false;
    }

    const longRange = (spot === "waypoint");

    let townSpot;

    if (typeof (this.act[me.act - 1].spot[spot]) === "object") {
      townSpot = this.act[me.act - 1].spot[spot];
    } else {
      return false;
    }

    if (longRange) {
      const path = getPath(me.area, townSpot[0], townSpot[1], me.x, me.y, 1, 8);

      if (path && path[1]) {
        townSpot = [path[1].x, path[1].y];
      }
    }

    for (let i = 0; i < townSpot.length; i += 2) {
      //print("moveToSpot: " + spot + " from " + me.x + ", " + me.y);

      if (getDistance(me, townSpot[i], townSpot[i + 1]) > 2) {
        Pather.moveTo(townSpot[i], townSpot[i + 1], 3, false, true);
      }

      switch (spot) {
      case "stash":
        if (!!getUnit(2, 267)) {
          return true;
        }

        break;
      case "palace":
        if (!!getUnit(1, NPC.Jerhyn)) {
          return true;
        }

        break;
      case "portalspot":
      case "sewers":
        if (getDistance(me, townSpot[i], townSpot[i + 1]) < 10) {
          return true;
        }

        break;
      case "waypoint":
        if (!!getUnit(2, "waypoint")) {
          return true;
        }

        break;
      default:
        if (!!getUnit(1, spot)) {
          return true;
        }

        break;
      }
    }

    return false;
  },

  /**
   * Enters town and optionally travels to another act by waypoint.
   * @param {number} [act] - Destination act, from 1 through 5.
   * @param {boolean} [wpmenu] - Waypoint-menu option passed to the waypoint helper.
   * @returns {boolean} Whether the requested town was reached.
   * @throws {Error} If portal travel, act selection, or waypoint travel fails.
   */
  goToTown: function (act, wpmenu) {
    if (!me.inTown) {
      if (!Pather.makePortal()) {
        let i;

        for (i = 0; i < 8; i += 1) {
          delay(1000);

          if (Pather.usePortal(null, null)) {
            break;
          }
        }

        if (i > 7) {
          throw new Error("Town.goToTown: Failed to make TP");
        }
      }

      if (!me.inTown) {
        if (!Pather.usePortal(null, me.name)) throw new Error("Town.goToTown: Failed to take TP");
      }
    }

    if (act === undefined) {
      return true;
    }

    if (act < 1 || act > 5) {
      throw new Error("Town.goToTown: Invalid act");
    }

    const towns = [1, 40, 75, 103, 109];

    if (act !== me.act) {
      try {
        Pather.useWaypoint(towns[act - 1], wpmenu);
      } catch (WPError) {
        throw new Error("Town.goToTown: Failed use WP");
      }
    }

    return true;
  },

  /**
   * Initiates town chores and returns to the original area and act.
   * @param {boolean} [repair=false] - Whether to force repairs during the visit.
   * @returns {boolean} Whether the town visit and return trip completed.
   */
  visitTown: function (repair = false) {
    if (me.inTown) {
      this.doChores();
      this.move("stash");

      return true;
    }

    const preArea = me.area;
    const preAct = me.act;

    // Not an essential function -> handle thrown errors
    try {
      this.goToTown();
    } catch (e) {
      print("[ÿc9Errorÿc0] Error while Town.visitTown(): " + e);
      return false;
    }

    this.doChores(repair);

    me.act !== preAct && this.goToTown(preAct);
    this.move("portalspot");

    // This is an essential function
    if (!Pather.usePortal(null, me.name)) {
      try {
        Pather.usePortal(preArea, me.name);
      } catch (e) {
        throw new Error("Town.visitTown: Failed to go back from town");
      }
    }

    Config.PublicMode && Pather.makePortal();

    return true;
  }
};
