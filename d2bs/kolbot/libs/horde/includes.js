/**
 * @filename  includes.js
 * @author    Adpist
 * @desc      includes whole horde library
 * @credits   Adpist, JeanMax / SiC-666 / Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function includeHorde () {
  const folders = ["common", "tools", "settings"];

  folders.forEach(function (folder) {
    const files = dopen("libs/horde/" + folder + "/").getFiles();

    files.forEach(function (file) {
      if (file.indexOf(".js") !== -1) {
        if (!isIncluded("horde/" + folder + "/" + file)) {
          if (!include("horde/" + folder + "/" + file)) {
            throw new Error("Failed to include horde/" + folder + "/" + file);
          }
        }
      }
    });
  });
  
  if (!isIncluded("horde/OOG.js")) {
    if (!include("horde/OOG.js")) {
      throw new Error("Failed to include horde/OOG.js");
    }
  }
};
