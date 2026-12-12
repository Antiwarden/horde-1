/**
 * @filename  TownChicken.js
 * @author    kolton
 * @desc      handle town chicken
 */

js_strict(true);

// system libs
include("json2.js");
include("NTItemParser.dbl");
include("OOG.js");
include("Gambling.js");
include("CraftingSystem.js");
include("common/Attack.js");
include("common/Cubing.js");
include("common/Config.js");
include("common/CollMap.js");
include("common/Loader.js");
include("common/Misc.js");
include("common/Pickit.js");
include("common/Pather.js");
include("common/Precast.js");
include("common/Prototypes.js");
include("common/Runewords.js");
include("common/Storage.js");
include("common/Town.js");

function main () {
  let townCheck = false;

  this.togglePause = function () {
    const scripts = [
      "default.dbj",
      "tools/antihostile.js",
      "tools/rushthread.js",
      "tools/CloneKilla.js"
    ];

    for (let i = 0; i < scripts.length; i += 1) {
      const script = getScript(scripts[i]);

      if (script) {
        if (script.running) {
          if (i === 0) { // default.dbj
            print("ÿc1Pausing.");
          }

          script.pause();
        } else {
          if (i === 0) { // default.dbj
            if (!getScript("tools/clonekilla.js")) { // resume only if clonekilla isn't running
              print("ÿc2Resuming.");
              script.resume();
            }
          } else {
            script.resume();
          }
        }
      }
    }

    return true;
  };

  addEventListener("scriptmsg", function (msg) {
    if (msg === "townCheck") {
      if (me.area === 136) {
        print("Can't tp from uber trist.");
      } else {
        townCheck = true;
      }
    }
  });

  // Init config and attacks
  D2Bot.init();
  Config.init();
  Pickit.init();
  Attack.init();
  Storage.Init();
  CraftingSystem.buildLists();
  Runewords.init();
  Cubing.init();

  while (true) {
    // can't tp from uber-tristram
    if (!me.inTown && me.area !== 136) {
      const townHpVisit = Config.TownHP > 0 && me.hp < Math.floor(me.hpmax * Config.TownHP / 100);
      const townMpVisit = Config.TownMP > 0 && me.hp < Math.floor(me.mpmax * Config.TownMP / 100);

      if (townCheck || townHpVisit || townMpVisit) {
        this.togglePause();

        while (!me.gameReady) {
          delay(100);
        }

        try {
          townHpVisit && me.overhead("ÿc1TownHP ÿc0triggered");
          townMpVisit && me.overhead("ÿc3TownMP ÿc0triggered");
          Town.visitTown();
        } catch (e) {
          Misc.errorReport(e, "TownChicken.js");
          scriptBroadcast("quit");

          return;
        } finally {
          this.togglePause();

          townCheck = false;
        }
      }
    }

    delay(50);
  }
}
