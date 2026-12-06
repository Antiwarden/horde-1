/**
 * @filename  OverlayThread.js
 * @author    Adpist
 * @desc      Horde overlay system
 * @credits   Adpist, Noah
 */

var HordeHooks = {
  text: {
    hooks: [],
    enabled: true,

    check: function () {
      if (!this.enabled) {
        this.flush();

        return;
      }

      if (HordeSettings.Overlay.banner) {
        if (!this.getHook("banner")) {
          this.add("banner");
        }
      }

      if (HordeSettings.Overlay.playtime) {
        if (!this.getHook("oogtime")) {
          this.add("oogtime");
        } else {
          this.getHook("oogtime").hook.text = "OOG: " + Playtime.getOutOfGameTime();
        }

        if (!this.getHook("ingametime")) {
          this.add("ingametime");
        } else {
          this.getHook("ingametime").hook.text = "IG: " + Playtime.getInGameTime();
        }

        if (!this.getHook("totaltime")) {
          this.add("totaltime");
        } else {
          this.getHook("totaltime").hook.text = "TOTAL: " + Playtime.getTotalTime();
        }

        if (me.gameReady && me.ingame) {
          let RealFireRes = 0;
          let RealColdRes = 0;
          let RealLightRes = 0;
          let RealPoisRes = 0;

          const FireRes = me.getStat(39);
          const ColdRes = me.getStat(43);
          const LightRes = me.getStat(41);
          const PoisRes = me.getStat(45);

          const MaxFireRes = me.getStat(40);
          const MaxColdRes = me.getStat(44);
          const MaxLightRes = me.getStat(42);
          const MaxPoisRes = me.getStat(46);

          switch (me.diff) {
          case 0: // Normal Difficulty
            (FireRes > 75
              ? (MaxFireRes > 20 ? (RealFireRes = 95) : (RealFireRes = 75 + MaxFireRes))
              : (RealFireRes = FireRes));
            (ColdRes > 75
              ? (MaxColdRes > 20 ? (RealColdRes = 95) : (RealColdRes = 75 + MaxColdRes))
              : (RealColdRes = ColdRes));
            (LightRes > 75
              ? (MaxLightRes > 20 ? (RealLightRes = 95) : (RealLightRes = 75 + MaxLightRes))
              : (RealLightRes = LightRes));
            (PoisRes > 75
              ? (MaxPoisRes > 20 ? (RealPoisRes = 95) : (RealPoisRes = 75 + MaxPoisRes))
              : (RealPoisRes = PoisRes));

            break;
          case 1: // NM DIfficulty
            const FireResNM = FireRes - 40;
            const ColdResNM = ColdRes - 40;
            const LightResNM = LightRes - 40;
            const PoisResNM = PoisRes - 40;

            (FireResNM > 75
              ? (MaxFireRes > 20 ? (RealFireRes = 95) : (RealFireRes = 75 + MaxFireRes))
              : (RealFireRes = FireResNM));
            (ColdResNM > 75
              ? (MaxColdRes > 20 ? (RealColdRes = 95) : (RealColdRes = 75 + MaxColdRes))
              : (RealColdRes = ColdResNM));
            (LightResNM > 75
              ? (MaxLightRes > 20 ? (RealLightRes = 95) : (RealLightRes = 75 + MaxLightRes))
              : (RealLightRes = LightResNM));
            (PoisResNM > 75
              ? (MaxPoisRes > 20 ? (RealPoisRes = 95) : (RealPoisRes = 75 + MaxPoisRes))
              : (RealPoisRes = PoisResNM));
            
            break;
          case 2: // Hell Difficulty
            const FireResH = FireRes - 100;
            const ColdResH = ColdRes - 100;
            const LightResH = LightRes - 100;
            const PoisResH = PoisRes - 100;

            (FireResH > 75
              ? (MaxFireRes > 20 ? (RealFireRes = 95) : (RealFireRes = 75 + MaxFireRes))
              : (RealFireRes = FireResH));
            (ColdResH > 75
              ? (MaxColdRes > 20 ? (RealColdRes = 95) : (RealColdRes = 75 + MaxColdRes))
              : (RealColdRes = ColdResH));
            (LightResH > 75
              ? (MaxLightRes > 20 ? (RealLightRes = 95) : (RealLightRes = 75 + MaxLightRes))
              : (RealLightRes = LightResH));
            (PoisResH > 75
              ? (MaxPoisRes > 20 ? (RealPoisRes = 95) : (RealPoisRes = 75 + MaxPoisRes))
              : (RealPoisRes = PoisResH));

            break;
          }

          if (!this.getHook("stats")) {
            this.add("stats");
          } else {
            this.getHook("stats").hook.text = "RES: ÿc1" + RealFireRes + " ÿc3" + RealColdRes + " ÿc9" + RealLightRes + " ÿc2" + RealPoisRes; // Show Resis
          }
        }
      }
    },

    add: function (name) {
      switch (name) {
      case "banner":
        this.hooks.push({
          name: "banner",
          hook: new Text("D2GM::HORDE", 400, 15, 1/*color*/, 1/*font*/, 2/*align*/)
        });

        break;
      case "oogtime":
        this.hooks.push({
          name: "oogtime",
          hook: new Text("OOG: " + Playtime.getOutOfGameTime(), 10, 100, 0/*color*/, 1/*font*/, 0/*align*/)
        });

        break;
      case "ingametime":
        this.hooks.push({
          name: "ingametime",
          hook: new Text("IG: " + Playtime.getInGameTime(), 10, 116, 0/*color*/, 1/*font*/, 0/*align*/)
        });

        break;
      case "totaltime":
        this.hooks.push({
          name: "totaltime",
          hook: new Text("TOTAL: " + Playtime.getTotalTime(), 10, 132, 0/*color*/, 1/*font*/, 0/*align*/)
        });

        break;
      case "stats":
        const RealFireRes = 0;
        const RealColdRes = 0;
        const RealLightRes = 0;
        const RealPoisRes = 0;

        this.hooks.push({
          name: "stats",
          hook: new Text("RES: ÿc1" + RealFireRes + " ÿc3" + RealColdRes + " ÿc9" + RealLightRes + " ÿc2" + RealPoisRes, 10, 148, 0/*color*/, 1/*font*/, 0/*align*/)
        });

        break;
      }

    },

    getHook: function (name) {
      for (let i = 0; i < this.hooks.length; i += 1) {
        if (this.hooks[i].name === name) {
          return this.hooks[i];
        }
      }

      return false;
    },

    flush: function () {
      if (getUIFlag(0x0D)) {
        return;
      }

      while (this.hooks.length) {
        this.hooks.shift().hook.remove();
      }
    }
  },

  update: function () {
    /*
    while (!me.gameReady) {
      delay(100);
    } */

    this.text.check();
  },

  flush: function () {
    this.text.flush();
    return true;
  }
};

function main () {
  include("json2.js");
  include("OOG.js");
  include("common/party.js");
  include("common/attack.js");
  include("common/pather.js");
  include("common/misc.js");
  include("common/Prototypes.js");
  include("horde/tools/Playtime.js");
  include("horde/settings/Settings.js");
  //print("load overlay helper");
  //load("libs/horde/tools/overlayhelper.js");
  //print("Horde Overlay Thread Loaded.");

  //addEventListener("keyup", this.keyEvent);
  addEventListener("scriptmsg", function (msg) {
    if (typeof msg !== "string") {
      msg = JSON.stringify(msg);
    }

    const args = msg.split(" ");

    if (args[0] === "playtime") {
      Playtime.onReceivePlaytime(args[1]);
    }
  });

  //const hideFlags = [0x09, 0x0C, 0x0D, 0x01, 0x02, 0x0F, 0x18, 0x19, 0x1A, 0x21];

  while (true) {
    //this.revealArea(me.area);

    //if (getUIFlag(0x0A)) {
    HordeHooks.update();
    //} else {
    //  HordeHooks.flush();
    //}

    delay(200);

    /*
    for (let i = 0; i < hideFlags.length; i += 1) {
      if(me.gameReady) {
        while (getUIFlag(hideFlags[i])) {
          HordeHooks.flush();
          delay(100);
        }
      }
    } */
  }
}
