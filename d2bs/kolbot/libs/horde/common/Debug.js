/**
 * @filename  Debug.js
 * @author    Adpist, Antiwarden
 * @desc      Logs and prints messages with caller information.
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

var HordeDebug = {
  /**
   * Logs a message or error to the D2Bot manager and script console.
   * Appends the caller's line number to the script label when available.
   * @param {string} level - Log category.
   * @param {string} caller - Script or component label.
   * @param {string} [msg] - Optional error text; omit to log only the script label.
   * @param {number} [color] - Optional D2Bot console color.
   * @returns {void}
   */
  logInternal: function (level, caller, msg, color) {
    const stack = new Error().stack;
    let callerLine;

    if (stack) {
      const stackFrames = stack.split("\n");
      const frameOffset = stackFrames[0].indexOf("@") === -1
        && stackFrames[0].indexOf(" at ") === -1
        && stackFrames[0].indexOf("at ") !== 0 ? 1 : 0;
      const callerFrame = stackFrames[frameOffset + 2];
      const lineMatch = callerFrame && callerFrame.match(/:(\d+)(?::\d+)?$/);

      if (lineMatch) {
        callerLine = lineMatch[1];
      }
    }

    if (callerLine) {
      caller += " :: " + callerLine;
    }

    if (msg === undefined) {
      if (color === undefined) {
        D2Bot.printToConsole(level + ": " + caller);
      } else {
        D2Bot.printToConsole(level + ": " + caller, color);
      }

      print(level + ": " + caller);

    } else {
      if (color === undefined) {
        D2Bot.printToConsole("[" + level + ": " + caller + "]: " + msg);
      } else {
        D2Bot.printToConsole("[" + level + ": " + caller + "]: " + msg, color);
      }

      print("[" + level + ": " + caller + "]: " + msg);
    }
  },

  /**
   * Logs an informational message from a script.
   * @param {string} caller - Script or component label.
   * @param {string} msg - Informational message.
   * @returns {void}
   */
  logScriptInfo: function (caller, msg) {
    this.logInternal("ScriptInfo", caller, msg);
  },

  /**
   * Logs a user-level error.
   * @param {string} caller - Script or component label.
   * @param {string} msg - Error message.
   * @returns {void}
   */
  logUserError: function (caller, msg) {
    this.logInternal("UserError", caller, msg, 6);
  },

  /**
   * Logs an error caused by a script.
   * @param {string} caller - Script or component label.
   * @param {string} msg - Error message.
   * @returns {void}
   */
  logScriptError: function (caller, msg) {
    this.logInternal("ScriptError", caller, error, 6);
  },

  /**
   * Logs a critical error.
   * @param {string} caller - Script or component label.
   * @param {string} msg - Error message.
   * @returns {void}
   */
  logCriticalError: function (caller, msg) {
    this.logInternal("CriticalError", caller, msg, 9);
  }
};
