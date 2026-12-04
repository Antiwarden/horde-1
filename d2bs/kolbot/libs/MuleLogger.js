/**
 * @filename  MuleLogger.js
 * @author    kolton
 * @desc      Log items and perm configurable accounts/characters
 */

var MuleLogger = {
  /**
   * @desc Setup for logging characters or whole accounts.
   * 
   * @notes
   * - Available Realms: `"useast"`, `"uswest"`, `"europe"` or `"asia"`
   * - To log a full account, put `["all"]`.
   * - Individual entries are separated with a comma.
   * 
   * @example
   * "account1/password1/realm": ["charname1", "charname2 etc"],
   * "account2/password2/realm": ["charnameX", "charnameY etc"],
   * "account3/password3/realm": ["all"]
   */
  LogAccounts: {
    "": [""]
  },

  LogGame: ["", ""], // ["gamename", "password"]
  LogNames: true, // Put account/character name on the picture
  LogItemLevel: true, // Add item level to the picture
  LogEquipped: false, // include equipped items
  LogMerc: false, // include items merc has equipped (if alive)
  SaveScreenShot: false, // Save pictures in jpg format (saved in 'Images' folder)
  IngameTime: rand(180, 210), // (180, 210) to avoid RD, increase it to (7230, 7290) for mule perming

  // don't edit
  getItemDesc: function (unit, logIlvl) {
    var i, desc, index,
      stringColor = "";

    if (logIlvl === undefined) {
      logIlvl = this.LogItemLevel;
    }

    //desc = unit.description.split("\n");

    if (!!unit.description) {
      desc = unit.description.split("\n");
    } else {
      return "unknown";
    }

    // Lines are normally in reverse. Add color tags if needed and reverse order.
    for (i = 0; i < desc.length; i += 1) {
      if (desc[i].indexOf(getLocaleString(3331)) > -1) { // Remove sell value
        desc.splice(i, 1);

        i -= 1;
      } else {
        // Add color info
        if (!desc[i].match(/^(y|ÿ)c/)) {
          desc[i] = stringColor + desc[i];
        }

        // Find and store new color info
        index = desc[i].lastIndexOf("ÿc");

        if (index > -1) {
          stringColor = desc[i].substring(index, index + "ÿ".length + 2);
        }
      }

      desc[i] = desc[i].replace(/(y|ÿ)c([0-9!"+<:;.*])/g, "\\xffc$2").replace("ÿ", "\\xff", "g");
    }

    if (logIlvl && desc[desc.length - 1]) {
      desc[desc.length - 1] = desc[desc.length - 1].trim() + " (" + unit.ilvl + ")";
    }

    desc = desc.reverse().join("\\n");

    var tier = NTIP.GetTier(unit);
    var mercTier = NTIP.GetMercTier(unit);

    if (tier > 0) {
      desc += "\n\n";
      desc += "\\xffc0Tier : " + tier;
    }

    if (mercTier > 0) {
      if (tier <= 0) {
        desc += "\n";
      }
      desc += "\n";
      desc += "\\xffc0Merc Tier : " + mercTier;
    }

    return desc;
  },

  inGameCheck: function () {
    var tick;

    if (getScript("D2BotMuleLog.dbj") && this.LogGame[0] && me.gamename.match(this.LogGame[0], "i")) {
      print("ÿc4MuleLoggerÿc0: Logging items on " + me.account + " - " + me.name + ".");
      D2Bot.printToConsole("MuleLogger: Logging items on " + me.account + " - " + me.name + ".", 7);
      this.logChar();

      tick = getTickCount() + rand(1500, 1750) * 1000; // trigger anti-idle every ~30 minutes

      while ((getTickCount() - me.gamestarttime) < this.IngameTime * 1000) {
        me.overhead("ÿc2Log items done. ÿc4Stay in " + "ÿc4game more:ÿc0 " + Math.floor(this.IngameTime - (getTickCount() - me.gamestarttime) / 1000) + " sec");

        delay(1000);

        if ((getTickCount() - tick) > 0) {
          sendPacket(1, 0x40); // quest status refresh, working as anti-idle
          tick += rand(1500, 1750) * 1000;
        }
      }

      quit();

      return true;
    }

    return false;
  },

  load: function (hash) {
    var filename = "data/secure/" + hash + ".txt";

    if (!FileTools.exists(filename)) {
      throw new Error("File " + filename + " does not exist!");
    }

    return FileTools.readText(filename);
  },

  save: function (hash, data) {
    var filename = "data/secure/" + hash + ".txt";
    FileTools.writeText(filename, data);
  },

  // Log kept item stats in the manager.
  logItem: function (unit, logIlvl) {
    if (!isIncluded("common/misc.js")) {
      include("common/misc.js");
    }

    if (logIlvl === undefined) {
      logIlvl = this.LogItemLevel;
    }

    var i, code, desc, sock,
      header = "",
      color = -1,
      name = unit.itemType + "_"
        + unit.fname.split("\n")
          .reverse()
          .join(" ")
          .replace(/(y|ÿ)c[0-9!"+<:;.*]|\/|\\/g, "")
          .trim();

    desc = this.getItemDesc(unit, logIlvl) + "$"
      + unit.gid + ":"
      + unit.classid + ":"
      + unit.location + ":"
      + unit.x + ":"
      + unit.y + (unit.getFlag(0x400000) ? ":eth" : "");

    color = unit.getColor();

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
      case 372: // Grizwold's Ornate Plate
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
      case 465: // Trang-Oul's Bone Visage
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
      for (i = 0; i < 401; i += 1) {
        if (unit.code === getBaseStat(17, i, 4).trim()
          && unit.fname.split("\n").reverse()[0].indexOf(getLocaleString(getBaseStat(17, i, 2))) > -1
        ) {
          code = getBaseStat(17, i, "invfile");

          break;
        }
      }

      break;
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

    sock = unit.getItems();

    if (sock) {
      for (i = 0; i < sock.length; i += 1) {
        if (sock[i].itemType === 58) {
          desc += "\n\n";
          desc += this.getItemDesc(sock[i]);
        }
      }
    }

    return {
      itemColor: color,
      image: code,
      title: name,
      description: desc,
      header: header,
      sockets: Misc.getItemSockets(unit)
    };
  },

  logChar: function (logIlvl, logName, saveImg) {
    while (!me.gameReady) {
      delay(100);
    }

    if (logIlvl === undefined) {
      logIlvl = this.LogItemLevel;
    }

    if (logName === undefined) {
      logName = this.LogNames;
    }

    if (saveImg === undefined) {
      saveImg = this.SaveScreenShot;
    }

    var i, folder, string, parsedItem,
      items = me.getItems(),
      realm = me.realm || "Single Player",
      merc,
      finalString = "";

    if (!FileTools.exists("mules/" + realm)) {
      folder = dopen("mules");

      folder.create(realm);
    }

    if (!FileTools.exists("mules/" + realm + "/" + me.account)) {
      folder = dopen("mules/" + realm);

      folder.create(me.account);
    }

    if (!items || !items.length) {
      return;
    }

    function itemSort (a, b) {
      if (b.mode !== a.mode) {
        return b.mode > a.mode ? 1 : 0;
      }

      if (b.itemType === a.itemType) {
        var titleA = a.fname.split("\n").reverse().join(" ").replace(/(y|ÿ)c[0-9!"+<:;.*]|\/|\\/g, "").trim();
        var titleB = b.fname.split("\n").reverse().join(" ").replace(/(y|ÿ)c[0-9!"+<:;.*]|\/|\\/g, "").trim();

        if (titleA < titleB) {
          return -1;
        }

        return titleA > titleB ? 1 : 0;
      }
      
      return b.itemType - a.itemType;
    }

    items.sort(itemSort);

    for (i = 0; i < items.length; i += 1) {
      if ((this.LogEquipped || items[i].mode === 0) && (items[i].quality !== 2 || !Misc.skipItem(items[i].classid))) {
        parsedItem = this.logItem(items[i], logIlvl);

        // Log names to saved image
        if (logName) {
          parsedItem.header = (me.account || "Single Player") + " / " + me.name;
        }

        if (saveImg) {
          D2Bot.saveItem(parsedItem);
        }

        // Always put name on Char Viewer items
        if (!parsedItem.header) {
          parsedItem.header = (me.account || "Single Player") + " / " + me.name;
        }

        // Remove itemtype_ prefix from the name
        parsedItem.title = parsedItem.title.substr(parsedItem.title.indexOf("_") + 1);

        if (items[i].mode === 1) {
          parsedItem.title += " (equipped - tier : " + NTIP.GetTier(items[i]) + ")";
        }

        string = JSON.stringify(parsedItem);
        finalString += (string + "\n");
      }
    }

    if (this.LogMerc) {
      for (i = 0; i < 3; i += 1) {
        merc = me.getMerc();

        if (merc) {
          break;
        }

        delay(50);
      }

      if (merc) {
        items = merc.getItems();

        for (i = 0; i < items.length; i += 1) {
          parsedItem = this.logItem(items[i]);
          parsedItem.title += " (merc - tier : " + NTIP.GetMercTier(items[i]) + ")";
          string = JSON.stringify(parsedItem);
          finalString += (string + "\n");

          if (this.SaveScreenShot) {
            D2Bot.saveItem(parsedItem);
          }
        }
      }
    }

    // hcl = hardcore class ladder
    // sen = softcore expan nonladder
    FileTools.writeText("mules/" + realm + "/" + me.account + "/" + me.name + "." + ( me.playertype ? "h" : "s" ) + (me.gametype ? "e" : "c" ) + ( me.ladder > 0 ? "l" : "n" ) + ".txt", finalString);
    print("Item logging done.");
  }
};
