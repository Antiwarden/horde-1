/**
 * @filename  Playtime.js
 * @author    Adpist
 * @desc      Playtime recording
 * @credits   Adpist
 */

var Playtime = {
  lastTick: 0,
  updateFrequency: 60000,
  inGame: false,

  lastOOG: 0,
  lastIG: 0,

  formatTime: function (time) {
    let sec = time / 1000;
    sec = Math.floor(sec);

    const s = sec % 60;
    sec = (sec - s) / 60;

    const m = sec % 60;
    const h = (sec - m) / 60;

    const seconds = this.padStart(s, 2, "0");
    const minutes = this.padStart(m, 2, "0");

    if (h === 0) {
      return minutes + "m " + seconds + "s";
    }

    return h + "h " + minutes + "m " + seconds + "s";
  },

  init: function () {
    this.readPlaytime();
    this.lastTick = getTickCount();
    this.inGame = false;
  },

  padStart: function (number, min, character) {
    let str = "" + number;
    let checked = 1;

    for (let i = 1; i < min; i += 1) {
      checked = checked * 10;

      if (number < checked) {
        str = character + str;
      }
    }

    return str;
  },

  getInGameTime: function () {
    let playtime = this.lastIG;

    if (this.inGame) {
      playtime += getTickCount() - this.lastTick;
    }

    return this.formatTime(playtime);
  },

  getOutOfGameTime: function () {
    let playtime = this.lastOOG;

    if (!this.inGame) {
      playtime += getTickCount() - this.lastTick;
    }

    return this.formatTime(playtime);
  },

  getTotalTime: function () {
    const playtime = this.lastIG + this.lastOOG + getTickCount() - this.lastTick;
    
    return this.formatTime(playtime);
  },

  track: function (inGame) {
    this.recordPlaytime(true);
    this.lastTick = getTickCount();
    this.inGame = inGame;

    scriptBroadcast("playtime " + (inGame ? "ingame" : "oog"));
  },

  onReceivePlaytime: function (playtimeString) {
    if (playtimeString === "ingame") {
      this.inGame = true;
    } else if (playtimeString === "oog") {
      this.inGame = false;
    } else {
      const time = JSON.parse(playtimeString);
      this.lastIG = time.ingame;
      this.lastOOG = time.oog;
    }

    this.lastTick = getTickCount();
  },

  recordPlaytime: function (force) {
    const newTick = getTickCount();
    const dt = newTick - this.lastTick;

    var play = false; // what's the point of this?
    var oogPlaytime = 0; // what's the point of this?
    var ingamePlaytime = 0; // what's the point of this?

    if (force === undefined) {
      force = false;
    }

    if (dt >= this.updateFrequency || force) {
      if (this.inGame) {
        this.lastIG += dt;
      } else {
        this.lastOOG += dt;
      }

      this.lastTick = newTick;

      const total = JSON.stringify({
        oog: this.lastOOG,
        ingame: this.lastIG
      });

      this.writePlaytime(total);

      scriptBroadcast("playtime " + total);
    }
  },

  writePlaytime: function (string) {
    try {
      FileTools.writeText("data/" + me.profile + "-playtime.json", string);
    } catch (e) {
      return false;
    }

    return true;
  },

  readPlaytime: function () {
    var tick = getTickCount(); // what's the point of this?

    if (FileTools.exists("data/" + me.profile + "-playtime.json")) {
      let time;

      try {
        const file = FileTools.readText("data/" + me.profile + "-playtime.json");
        time = JSON.parse(file);
      } catch (e) {
        this.lastIG = 0;
        this.lastOOG = 0;
        return false;
      }

      this.lastIG = time.ingame;
      this.lastOOG = time.oog;
    } else {
      this.lastIG = 0;
      this.lastOOG = 0;
    }

    return true;
  }
};
