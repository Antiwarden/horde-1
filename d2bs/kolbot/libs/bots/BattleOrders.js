/**
 * @filename  BattleOrders.js
 * @author    kolton
 * @desc      Give or receive Battle Orders buff
 */

function BattleOrders () {
  this.giveBO = function (list) {
    const failTimer = 60;
    const tick = getTickCount();

    for (let i = 0; i < list.length; i += 1) {
      const unit = getUnit(0, list[i]);

      if (unit) {
        while (!unit.getState(32) && copyUnit(unit).x) {
          if (getTickCount() - tick >= failTimer * 1000) {
            showConsole();
            print("ÿc1BO timeout fail.");
            quit();
          }

          Precast.doPrecast(true);
          delay(1000);
        }
      }
    }

    return true;
  };

  Town.doChores();

  try {
    Pather.useWaypoint(35, true); // Catacombs, Level 2
  } catch (e) {
    showConsole();
    print("ÿc1Failed to take waypoint: " + e);
    quit();
  }

  Pather.moveTo(me.x + 6, me.y + 6);

  const tick = getTickCount();
  const failTimer = 60;

  MainLoop:
  while (true) {
    switch (Config.BattleOrders.Mode) {
    case 0: // Give BO
      for (let i = 0; i < Config.BattleOrders.Getters.length; i += 1) {
        // wait for getters to show up
        while (!Misc.inMyParty(Config.BattleOrders.Getters[i]) || !getUnit(0, Config.BattleOrders.Getters[i])) {
          if (getTickCount() - tick >= failTimer * 1000) {
            showConsole();
            print("ÿc1BO timeout fail.");
            quit();
          }

          delay(500);
        }
      }

      if (this.giveBO(Config.BattleOrders.Getters)) {
        break MainLoop;
      }

      break;
    case 1: // Get BO
      if (me.getState(32)) {
        delay(1000);

        break MainLoop;
      }

      if (getTickCount() - tick >= failTimer * 1000) {
        showConsole();
        print("ÿc1BO timeout fail.");
        quit();
      }

      break;
    }

    delay(500);
  }

  Pather.useWaypoint(1);

  if (Config.BattleOrders.Mode === 0 && Config.BattleOrders.Wait) {
    for (let i = 0; i < Config.BattleOrders.Getters.length; i += 1) {
      while (Misc.inMyParty(Config.BattleOrders.Getters[i])) {
        delay(500);
      }
    }
  }

  return true;
}
