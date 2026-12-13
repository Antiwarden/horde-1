/**
 * @filename  Gambling.js
 * @author    kolton
 * @desc      Multi-profile gambling system
 */

var Gambling = {
  /**
   * Gambling system for kolbot
   * 
   * Allows lower level characters to get a steady income of gold to gamble LLD/VLLD items.
   * Once set up properly, the gold finders will run their own games and join gamblers' games when they're out of gold.
   * 
   * @note
   * - Not recommended for rings/amulets because of their high price (unless you want 3 gold finders to supply one gambler).
   * - It's possible to have multiple teams of gamblers/gold finders.
   * - Individual entries are separated by commas.
   * 
   * @example 
   * "Gamble Team 1": { // Put a unique team name here.
   *   goldFinders: ["GF Profile 1", "GF Profile 2"], // List of gold finder PROFILE names. They will join gamble games to drop gold
   *   gamblers: ["Gambler 1", "Gambler 2"], // List of gambler PROFILE names. They will keep gambling and picking up gold from gold finders.
   *   gambleGames: ["Gambling-", "HeyIGamble-"], // Games that gold finders will join, don't use numbers.
   *   goldTrigger: 2500000, // Minimum amount of gold before giving it to gamblers.
   *   goldReserve: 200000 // Amount of gold to keep after dropping.
   * }
   */
  Teams: {
    "": {
      goldFinders: [""],
      gamblers: [""],
      gambleGames: [""],
      goldTrigger: 0,
      goldReserve: 0
    }
  },

  inGame: false,

  getInfo: function (profile) {
    if (!profile) {
      profile = me.profile;
    }

    // eslint-disable-next-line prefer-const
    for (let i in this.Teams) {
      if (this.Teams.hasOwnProperty(i)) {
        for (let j = 0; j < this.Teams[i].goldFinders.length; j += 1) {
          if (this.Teams[i].goldFinders[j].toLowerCase() === profile.toLowerCase()) {
            this.Teams[i].goldFinder = true;
            this.Teams[i].gambler = false;

            return this.Teams[i];
          }
        }

        for (let j = 0; j < this.Teams[i].gamblers.length; j += 1) {
          if (this.Teams[i].gamblers[j].toLowerCase() === profile.toLowerCase()) {
            this.Teams[i].goldFinder = false;
            this.Teams[i].gambler = true;

            return this.Teams[i];
          }
        }
      }
    }

    return false;
  },

  inGameCheck: function () {
    const info = this.getInfo();

    if (info && info.goldFinder) {
      for (let i = 0; i < info.gambleGames.length; i += 1) {
        if (info.gambleGames[i] && me.gamename.match(info.gambleGames[i], "i")) {
          this.dropGold();
          DataFile.updateStats("gold");
          delay(5000);
          quit();
          //delay(10000);

          return true;
        }
      }
    }

    return false;
  },

  dropGold: function () {
    const info = this.getInfo();

    if (info && info.goldFinder) {
      Town.goToTown(1);
      Town.move("stash");

      while (me.getStat(14) + me.getStat(15) > info.goldReserve) {
        gold(me.getStat(14)); // drop current gold
        Town.openStash();

        if (me.getStat(15) <= me.getStat(12) * 1e4) { // check stashed gold vs max carrying capacity
          gold(me.getStat(15) - info.goldReserve, 4); // leave minGold in stash, pick the rest
        } else {
          gold(me.getStat(12) * 1e4, 4); // pick max carrying capacity
        }

        delay(1000);
      }
    }
  },

  outOfGameCheck: function () {
    const info = this.getInfo();

    if (info && info.goldFinder && DataFile.getStats().gold >= info.goldTrigger) {
      const game = this.getGame();

      if (game) {
        D2Bot.printToConsole("Joining gold drop game.", 7);

        this.inGame = true;
        me.blockMouse = true;

        delay(2000);
        joinGame(game[0], game[1]);

        me.blockMouse = false;
        delay(5000);

        while (me.ingame) {
          delay(1000);
        }

        this.inGame = false;

        return true;
      }
    }

    return false;
  },

  getGame: function () {
    const info = this.getInfo();

    if (!info || !info.goldFinder) {
      return false;
    }

    let game;

    function CheckEvent (mode, msg) {
      if (mode === 4) {
        for (let i = 0; i < info.gambleGames.length; i += 1) {
          if (info.gambleGames[i] && msg.match(info.gambleGames[i], "i")) {
            game = msg.split("/");

            break;
          }
        }
      }
    }

    addEventListener("copydata", CheckEvent);

    game = null;

    for (let i = 0; i < info.gamblers.length; i += 1) {
      sendCopyData(null, info.gamblers[i], 0, me.profile);
      delay(100);

      if (game) {
        break;
      }
    }

    removeEventListener("copydata", CheckEvent);

    return game;
  }
};
