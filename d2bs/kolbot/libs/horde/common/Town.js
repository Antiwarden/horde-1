/**
 * @filename  Town.js
 * @author    Adpist
 * @desc      Town functionnalities
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

var HordeTown = {
  needUpdateLowestAct: false,
  lastTownWpPosition: { x: 0, y: 0 },

  goToTownWp: function () {
    if (!me.inTown) {
      Role.backToTown();
    }

    if (this.lastTownWpPosition.x !== me.x || this.lastTownWpPosition.y !== me.y) {
      if (me.act === 5) {
        Town.move("stash");
      }

      Town.move("waypoint");
      Pather.moveTo(me.x + rand(-5, 5), me.y + rand(-5, 5)); // Move off of waypoint so others can reach it.

      delay(me.ping * 2 + 50);
      this.lastTownWpPosition.x = me.x;
      this.lastTownWpPosition.y = me.y;
    }
  },

  clearStash: function () {
    const item = me.getItem(-1, 0);

    do {
      if (item.location == 7) {
        const checkResult = NTIP.CheckItem(item, NTIP_CheckListNoTier, true);
        const result = (checkResult.result > 0 && checkResult.result < 4)
          || Cubing.keepItem(item)
          || Runewords.keepItem(item)
          || CraftingSystem.keepItem(item)
          || HordeStorage.questItems.indexOf(item.classid) !== -1;

        print("Item check result: " + JSON.stringify(checkResult));
        print(Pickit.itemColor(item) + item.name.trim() + " result " + result);
      }
    } while (item.getNext());
  },

  lightChores: function () {
    print("[ÿc2Start doChoresÿc0] ::");
    const start = getTickCount();

    if (!me.inTown) {
      Role.backToTown();
    }

    Quest.checkAndUseConsumable();
    HordeStorage.stashQuestItems();

    Town.heal();
    Town.fillTome(518);

    if (Config.FieldID) {
      Town.fillTome(519);
    }

    Town.buyPotions();
    Town.buyKeys();

    if (me.gametype !== 0) {
      Town.reviveMerc();
    }

    this.goToTownWp();

    if (!Party.waitSynchro("light_chores_done")) {
      HordeDebug.logCriticalError("light chores", "light_chores_done synchro failed");
      print("[ÿc1End doChoresÿc0] ::  - Duration: " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
      quit();
    }

    print("[ÿc1End doChoresÿc0] ::  - Duration: " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
  },

  doChores: function (repair = false) {
    print("[ÿc2Start doChoresÿc0] ::");
    const start = getTickCount();

    if (!me.inTown) {
      Role.backToTown();
    }

    TeamData.save();

    Attack.weaponSwitch(Attack.getPrimarySlot());

    if (Sharing.isGearSharingEnabled()) {
      this.doSharingChores(repair);
    } else {
      this.doNoSharingChores(repair);
    }

    if (Config.SortInventory) {
      Town.sortInventory();
    }

    if (me.gametype !== 0) {
      Role.mercCheck();
    }

    const cancelFlags = [0x01, 0x02, 0x04, 0x08, 0x14, 0x16, 0x0c, 0x0f, 0x19, 0x1a];

    for (let i = 0; i < cancelFlags.length; i += 1) {
      if (getUIFlag(cancelFlags[i])) {
        delay(500);
        me.cancel();

        break;
      }
    }

    me.cancel();

    Town.goToTown(Party.lowestAct);
    this.goToTownWp();

    if (HordeSettings.logChar) {
      MuleLogger.logChar();
    }

    if (!Party.waitSynchro("chores_done")) {
      HordeDebug.logCriticalError("town chores", "chores_done synchro failed");
      print("[ÿc1End doChoresÿc0] ::  - Duration: " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
      quit();
    }


    print("[ÿc1End doChoresÿc0] ::  - Duration: " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
    return true;
  },

  doSharingChores: function (repair = false) {
    print("[ÿc2Start doChoresÿc0] ::");
    const start = getTickCount();

    // Restore status, id items & craft
    Quest.checkAndUseConsumable();
    HordeStorage.stashQuestItems();

    Town.heal();
    Town.identify(Sharing.isGearSharingEnabled());
    Town.buyPotions();
    Town.buyKeys();
    Town.fillTome(518);
    Town.repair(repair);

    if (me.gametype !== 0) {
      Town.reviveMerc();
    }

    Cubing.doCubing();
    Runewords.makeRunewords();
    //this.clearStash();

    this.goToTownWp();

    if (!Party.waitSynchro("begin_gearing")) {
      HordeDebug.logCriticalError("town chores", "begin_gearing synchro failed");
      print("[ÿc1End doChoresÿc0] ::  - Duration: " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
      quit();
    }

    // Share gear & try auto equip
    const gearTick = getTickCount();

    Sharing.shareGear();
    Pickit.pickItems();
    Item.autoEquip();

    if (me.gametype !== 0) {
      Item.autoEquipMerc();
    }

    // Update highest town
    if (this.needUpdateLowestAct) {
      const lowestActTick = getTickCount();

      Quest.goToHighestTown();
      Party.updateLowestAct();

      this.goToTownWp();

      this.needUpdateLowestAct = false;
    }

    // Sell Inventory
    Town.clearInventory(true);
    HordeStorage.removeUnwearableItems();
    HordeStorage.organize();

    // Share gold if needed
    Sharing.shareGold();

    this.goToTownWp();

    // Go back to highest town & shop
    Quest.goToHighestTown();
    Town.shopItems();
    Town.fillTome(518);

    if (Config.FieldID) {
      Town.fillTome(519);
    }

    Town.buyPotions();
    Town.buyKeys();
    Town.repair(repair);
    Town.gamble(); // need to update this to check against other players pickits
    Town.stash(true);
    Town.clearScrolls();

    print("[ÿc1End doChoresÿc0] ::  - Duration: " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
  },

  doNoSharingChores: function (repair = false) {
    print("[ÿc2Start doChoresÿc0] ::");
    const start = getTickCount();

    // Restore status, id items & craft
    Quest.checkAndUseConsumable();
    HordeStorage.stashQuestItems();

    Town.heal();
    Town.identify(Sharing.isGearSharingEnabled());
    Town.buyPotions();
    Town.buyKeys();
    Town.repair(repair);
    Item.autoEquip();

    if (me.gametype !== 0) {
      Item.autoEquipMerc();
    }

    // Sell Inventory
    Town.clearInventory(true);
    HordeStorage.removeUnwearableItems();

    Town.shopItems();
    Town.fillTome(518);
    Config.FieldID && Town.fillTome(519);
    Town.gamble(); // Need to update this to check against other players pickits
    Town.stash(true);
    HordeStorage.organize();
    Town.clearScrolls();
    me.gametype !== 0 && Town.reviveMerc();
    Cubing.doCubing();
    Runewords.makeRunewords();
    //this.clearStash();
    Item.autoEquip();
    me.gametype !== 0 && Item.autoEquipMerc();

    // Update highest town
    if (this.needUpdateLowestAct) {
      const lowestActTick = getTickCount();

      Quest.goToHighestTown();
      Party.updateLowestAct();

      this.goToTownWp();

      this.needUpdateLowestAct = false;
    }

    Sharing.shareGold(); // share gold if needed
    Town.buyPotions();
    Town.buyKeys();
    Town.repair(repair);
    Town.fillTome(518);

    this.goToTownWp();
    Quest.goToHighestTown(); // go back to highest town & shop

    print("[ÿc1End doChoresÿc0] ::  - Duration: " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
  },
};
