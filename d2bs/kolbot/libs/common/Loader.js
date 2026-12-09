/**
 * @filename  Loader.js
 * @author    kolton
 * @desc      Script loader, based on mBot's Sequencer.js
 */

var global = this;

var Loader = {
  fileList: [],
  scriptList: [],
  scriptIndex: -1,
  skipTown: ["Test", "Follower"],

  /**
   * Discovers and loads the configured bot scripts.
   * @returns {void}
   */
  init: function () {
    this.getScripts();
    this.loadScripts();
  },

  /**
   * Reads available bot script names from the bots directory.
   * @returns {void}
   */
  getScripts: function () {
    const fileList = dopen("libs/bots/").getFiles();

    for (let i = 0; i < fileList.length; i += 1) {
      if (fileList[i].indexOf(".js") > -1) {
        this.fileList.push(fileList[i].substring(0, fileList[i].indexOf(".js")));
      }
    }
  },

  /**
   * Creates a deep copy of a supported value.
   * @see http://stackoverflow.com/questions/728360/copying-an-object-in-javascript#answer-728694
   * @param {*} obj - Value to copy.
   * @returns {*} A copy of the value.
   * @throws {Error} If the value has an unsupported type.
   */
  clone: function (obj) {
    // Handle the 3 simple types, and null or undefined
    if (null === obj || "object" !== typeof obj) {
      return obj;
    }

    let copy;

    // Handle Date
    if (obj instanceof Date) {
      copy = new Date();
      copy.setTime(obj.getTime());

      return copy;
    }

    // Handle Array
    if (obj instanceof Array) {
      copy = [];

      for (let i = 0; i < obj.length; i += 1) {
        copy[i] = this.clone(obj[i]);
      }

      return copy;
    }

    // Handle Object
    if (obj instanceof Object) {
      copy = {};

      // eslint-disable-next-line prefer-const
      for (let attr in obj) {
        if (obj.hasOwnProperty(attr)) {
          copy[attr] = this.clone(obj[attr]);
        }
      }

      return copy;
    }

    throw new Error("Unable to copy obj! Its type isn't supported.");
  },

  /**
   * Copies the own properties of one object to another, deep-copying their values.
   * @param {Object} from - Object whose properties are copied.
   * @param {Object} to - Object that receives the copied properties.
   * @returns {void}
   */
  copy: function (from, to) {
    // eslint-disable-next-line prefer-const
    for (let i in from) {
      if (from.hasOwnProperty(i)) {
        to[i] = this.clone(from[i]);
      }
    }
  },

  /**
   * Loads each enabled script and restores configuration after script-specific overrides.
   * @returns {void}
   * @throws {Error} If the bots directory contains no valid scripts.
   */
  loadScripts: function () {
    const unmodifiedConfig = {};
    this.copy(Config, unmodifiedConfig);

    if (!this.fileList.length) {
      showConsole();

      throw new Error("You don't have any valid scripts in bots folder.");
    }

    // eslint-disable-next-line prefer-const
    for (let s in Scripts) {
      if (Scripts.hasOwnProperty(s) && Scripts[s]) {
        this.scriptList.push(s);
      }
    }

    for (this.scriptIndex = 0; this.scriptIndex < this.scriptList.length; this.scriptIndex++) {
      const script = this.scriptList[this.scriptIndex];

      if (this.fileList.indexOf(script) < 0) {
        Misc.errorReport("ÿc1Script " + script + " doesn't exist.");
        continue;
      }

      if (!include("bots/" + script + ".js")) {
        Misc.errorReport("Failed to include script: " + script);
        continue;
      }

      if (isIncluded("bots/" + script + ".js")) {
        try {
          if (typeof (global[script]) !== "function") {
            throw new Error("Invalid script function name");
          }

          if (this.skipTown.indexOf(script) > -1 || Town.goToTown()) {
            print("ÿc2Starting script: ÿc9" + script);

            //scriptBroadcast(JSON.stringify({currScript: script}));
            Messaging.sendToScript("tools/toolsthread.js", JSON.stringify({ currScript: script }));

            const reconfiguration = typeof Scripts[script] === "object";

            if (reconfiguration) {
              print("ÿc2Copying Config properties from " + script + " object.");
              this.copy(Scripts[script], Config);
            }

            global[script]();

            if (reconfiguration) {
              print("ÿc2Reverting back unmodified config properties.");
              this.copy(unmodifiedConfig, Config);
            }
          }
          
        } catch (error) {
          Misc.errorReport(error, script);
        }
      }
    }
  },

  /**
   * Gets the name of the current script or a neighboring script by offset.
   * @param {number} [offset=0] - Position relative to the current script.
   * @returns {string | null} Script name, or null when the index is out of range.
   */
  scriptName: function (offset = 0) {
    const index = this.scriptIndex + offset;

    if (index >= 0 && index < this.scriptList.length) {
      return this.scriptList[index];
    }

    return null;
  }
};
