/**
 * @filename  ChestMania.js
 * @author    kolton
 * @desc      Open chests in configured areas
 */

function ChestMania () {
  Town.doChores();

  // eslint-disable-next-line prefer-const
  for (let prop in Config.ChestMania) {
    if (Config.ChestMania.hasOwnProperty(prop)) {
      for (let i = 0; i < Config.ChestMania[prop].length; i += 1) {
        Pather.journeyTo(Config.ChestMania[prop][i]);
        Precast.doPrecast(i == 0 ? true : false);
        Misc.openChestsInArea(Config.ChestMania[prop][i]);
      }

      Town.doChores();
    }
  }

  return true;
}
