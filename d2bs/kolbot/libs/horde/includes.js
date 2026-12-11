
/**
 * @filename  includes.js
 * @author    Adpist, Antiwarden
 * @desc      includes whole horde library
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

/**
 * Includes a core script with retry functionality.
 * @param {string} path - The path to the libs.
 * @param {number} retries - How many attempts before throwing the towel.
 * @returns {boolean} Whether we successfully included a script.
 * @throws {Error} Throws (in) the towel and keeps your toons stalling indefinitely.
 */
function tryIncludingAgain (path, retries) {
  retries = retries || 3;

  for (let i = 0; i < retries; i++) {
    if (isIncluded(path)) return true;
    if (include(path)) return true;
    print("Retry (" + (i + 1) + "/" + retries + ") loading: " + path);
  }

  throw new Error("Failed to include " + path + " after " + retries + " attempts");
}

/**
 * Includes the complete Horde library.
 * @returns {void}
 */
function includeHorde () {
  const folders = ["common", "tools", "settings"];

  folders.forEach(function (folder) {
    const files = dopen("libs/horde/" + folder + "/").getFiles();

    files.forEach(function (file) {
      if (file.indexOf(".js") !== -1) {
        tryIncludingAgain("horde/" + folder + "/" + file, 3);
      }
    });
  });

  if (!isIncluded("horde/OOG.js")) {
    if (!include("horde/OOG.js")) {
      throw new Error("Failed to include horde/OOG.js");
    }
  }
}
