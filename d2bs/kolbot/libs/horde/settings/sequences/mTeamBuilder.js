/**
 * @filename  mTeamBuilder.js
 * @author    M
 * @desc      Designed for a team (built around p8) to go from Lvl 1 to Hell Baal mixing MF / Leveling / Questing
 *            Should contain most available sequences (if possible)
 * @credits   Adpist, JeanMax / SiC-666 / Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

const Sequences = {
  // Quest sequence - Don't remove mandatory quests
  quests: {
    // Normal
    0: {
      // Act 1
      "den": {},
      "blood": {},
      "cave": { skipIf: "Party.hasReachedLevel(8)" },
      "cain": {},
      "countess": {},
      "andy": {},

      // Act 2
      "cube": {},
      "amulet": {},
      "radament": { stopAfterIf: "!Party.hasReachedLevel(18)" },
      "summoner": {},
      "staff": {},
      "duriel": {},

      // Act 3
      "eye": {},
      "heart": {},
      "brain": {},
      "travincal": {},
      "mephisto": {},

      // Act 4
      "izual": {},
      "diablo": { stopAfterIf: "!Party.hasReachedLevel(27)" },

      // Act 5
      "shenk": {},
      "barbrescue": {},
      "anya": {},
      "ancients": {},
      "baal": {},
    },

    // Nightmare
    1: {
      // Act 1
      "den": {},
      "cain": {},
      "countess": {},
      "andy": {},

      // Act 2
      "cube": {},
      "amulet": {},
      "summoner": {},
      "staff": {},
      "radament": {},
      "duriel": {},

      // Act 3
      "eye": {},
      "heart": {},
      "brain": {},
      "travincal": {},
      "mephisto": {},

      // Act 4
      "izual": {},
      "diablo": {},

      // Act 5
      "barbrescue": { skipIf: "!Party.hasReachedLevel(65)" },
      "anya": {},
      "ancients": {},
      "baal": {},
    },

    // Hell
    2: {
      // Act 1
      "den": { skipIf: "!Party.hasReachedLevel(77)" },
      "cain": {},
      "countess": { skipIf: "!Party.hasReachedLevel(82)" },
      "andy": {},

      // Act 2
      "cube": {},
      "amulet": {},
      "summoner": {},
      "staff": {},
      "radament": { skipIf: "!Party.hasReachedLevel(80)" },
      "duriel": {},

      // Act 3
      "eye": {},
      "heart": {},
      "brain": {},
      //"kurastchests": {}, // MF
      "travincal": {},
      "mephisto": {},

      // Act 4
      "izual": { skipIf: "!Party.hasReachedLevel(82)" },
      "diablo": {},

      // Act 5
      "anya": {},
      "ancients": {},
      "baal": {},
    }
  },

  // Play those sequences before the quest sequences when starting a game
  beforeQuests: {
    // Normal
    0: {
      // Act 1
      "trist": { skipIf: "Party.hasReachedLevel(11)" }, // Leveling
      "andy": { skipIf: "Party.hasReachedLevel(16)" }, // Leveling

      // Act 2
      // TODO: Leveling if < 18
      "tombs": { skipIf: "Party.hasReachedLevel(24)" }, // Leveling

      // Act 3
      // TODO: Leveling if < 24 in Kurast
      "mephisto": { skipIf: "Party.hasReachedLevel(24)" }, // Leveling

      // Act 4
      "cows": { skipIf: "Party.hasReachedLevel(31)" },
      "diablo": { skipIf: "Party.hasReachedLevel(30)" } // Leveling

      // Act 5
    },

    // Nightmare
    1: {
      // Act 1
      "andy": {}, // MF

      // Act 2

      // Act 3
      "mephisto": {} // MF

      // Act 4

      // Act 5
    },

    // Hell
    2: {
      // Act 1
      //"pits": {}, // MF, TODO: stop when past trav/start?
      //"andy": { skipIf: "!Party.hasReachedLevel(88)" }, // MF, TODO: start/stop when past duriel
      //"countess": {},

      // Act 2
      "duriel": { skipIf: "Party.hasReachedLevel(80)" }, // MF, TODO: stop when past trav/duriel?

      // Act 3
      "mephisto": {} // MF

      // Act 4

      // Act 5
    }
  },

  // Play those sequences after the quest sequences before finishing a game
  afterQuests: {
    // Normal
    0: {
      // Act 1

      // Act 2
      "ancienttunnels": { skipIf: "Party.hasReachedLevel(18)" }, // Leveling
      "tombs": { skipIf: "Party.hasReachedLevel(24)" }, // Leveling
      "duriel": { skipIf: "Party.hasReachedLevel(24)" }, // Leveling

      // Act 3

      // Act 4

      // Act 5
      "baal": {},
      "diablo": { skipIf: "Party.hasReachedLevel(47)" }
      //"cows": { skipIf: "Party.hasReachedLevel(47)" }
      //"worldstone": { skipIf: "!Party.hasReachedLevel(36)" } // Leveling, add this to make game longer
    },

    // Nightmare
    1: {
      // Act 1

      // Act 2

      // Act 3

      // Act 4

      // Act 5
      "baal": {}, // Leveling
      //"cows": { skipIf: "Party.hasReachedLevel(72)" },
      "diablo": { skipIf: "Party.hasReachedLevel(72)" }, // Leveling
      "countess": {} // MF
      //"worldstone": { skipIf: "!Party.hasReachedLevel(70)" } // Leveling, add this to make game longer
    },

    // Hell
    2: {
      // Act 1

      // Act 2

      // Act 3

      // Act 4

      // Act 5
      "baal": {}, // Leveling
      "diablo": {}, // Leveling
      "cows": { skipIf: "Party.hasReachedLevel(90)" }
      ///"countess": {}, // MF, skip if baal Q beat
      //"worldstone": { skipIf: "!Party.hasReachedLevel(94)" } // Leveling
      // TODO: worldstone sequence for exp/items
    }
  }
};
