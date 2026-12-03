/**
 * @filename  Tombs.js
 * @author    kolton
 * @desc      Clear Tal Rasha's Tombs
 */

function Tombs () {
  Town.doChores();

  Pather.useWaypoint(46);
  Precast.doPrecast(true);

  var i;

  for (i = 66; i <= 72; i += 1) {
    if (!Pather.moveToExit(i, true)) {
      throw new Error("Failed to move to tomb");
    }

    Attack.clearLevel(Config.ClearType);

    if (i === 69) {
      Precast.doPrecast(true);
    }

    if (!Pather.moveToExit(46, true)) {
      throw new Error("Failed to move to Canyon");
    }
  }

  return true;
}
