/**
 * @filename  KillDclone.js
 * @author    kolton
 * @desc      Go to Palace Cellar, Level 3 and kill Diablo Clone.
 */

function KillDclone () {
  //Town.doChores();
  
  Pather.useWaypoint(74);
  Precast.doPrecast(true);

  if (!Pather.usePortal(null)) {
    throw new Error("Failed to move to Palace Cellar");
  }

  Attack.kill(333);
  Pickit.pickItems();

  if (AutoMule.getInfo() && AutoMule.getInfo().hasOwnProperty("torchMuleInfo")) {
    scriptBroadcast("muleAnni");
  }

  return true;
}
