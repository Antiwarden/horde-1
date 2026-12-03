/**
 * @filename  Necromancer.Summon.js
 * @desc      Loads character configuration settings based on the
 *            character's current level at the beginning of each run.
 */
js_strict(true);

// system libs
if (!isIncluded("common/Cubing.js")) include("common/Cubing.js");
if (!isIncluded("common/Prototypes.js")) include("common/Prototypes.js");
if (!isIncluded("common/Runewords.js")) include("common/Runewords.js");
if (!isIncluded("common/Town.js")) include("common/Town.js");

/**
 * Character config for each level.
 * Multiple entries are separated by a comma.
 * @see d2bs\kolbot\sdk\skills.txt for all skill IDs.
 * @see d2bs\kolbot\libs\config\Necromancer.js for all configuration options.
 */
var AutoBuildTemplate = {
  1: {
    //SkillPoints: [-1], // This doesn't matter. We don't have skill points to spend at lvl 1
    //StatPoints: [-1,-1,-1,-1,-1], // This doesn't matter. We don't have stat points to spend at lvl 1

    Update: function () {
      Config.LowGold = 500;
      Config.StashGold = 200; // Minimum amount of gold to stash.
      Config.TownCheck = false; // Don't go to town for more potions
      Config.AttackSkill = [-1, 0, 0, 0, 0, -1, -1];
      Config.LowManaSkill = [0, 0];
      Config.BeltColumn = ["hp", "hp", "hp", "hp"]; // Keep tons of health potions!
      Config.MinColumn = [0, 0, 0, 0];
      Config.Skeletons = "max"; // Number of skeletons to raise. Set to "max" to auto detect, set to 0 to disable.
      Config.SkeletonMages = "max"; // Number of skeleton mages to raise. Set to "max" to auto detect, set to 0 to disable.
      Config.Revives = "max"; // Number of revives to raise. Set to "max" to auto detect, set to 0 to disable.
      Config.ActiveSummon = true; // Raise dead between each attack. If false, it will raise after clearing a spot.
      Config.ReviveUnstackable = true; // Revive monsters that can move freely after you teleport.
      Config.Dodge = false; // Don't cube yet!
    }
  },

  2: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  3: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.Dodge = true;
      Config.Curse[0] = 66; // Amplify Damage
    }
  },

  4: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  5: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 2000;
    }
  },

  6: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.Golem = "Clay";
      Config.MinColumn = [1, 1, 1, 1];
    }
  },

  7: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  8: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  9: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  10: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 10000;
      Config.StashGold = 1000;
    }
  },

  11: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  12: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.BeltColumn = ["hp", "hp", "hp", "mp"];
      Config.ExplodeCorpses = 74; // Corpse Explosion
      Config.HPBuffer = 4;
      Config.Curse[1] = 66; // Amplify Damage

      Config.AttackSkill = [-1, 500, -1, 500, -1, -1, -1]; // 500 = none
      Config.LowManaSkill = [-1, -1];
      Config.TownHP = 30;
    }
  },

  13: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  14: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  15: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.HPBuffer = 2;
      Config.MPBuffer = 8;
      Config.Dodge = true;
      Config.DodgeRange = 10;
    }
  },

  16: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.TownCheck = true;
    }
  },

  17: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  18: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  19: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  20: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.Curse[1] = -1;
      Config.LowGold = 20000;
      Config.StashGold = 2500;
    }
  },

  21: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  22: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  23: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  24: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.Curse[0] = 87; // Decrepify
      Config.Curse[1] = 66; // Amplify Damage
      Config.BeltColumn = ["hp", "hp", "mp", "rv"];
      Config.MinColumn = [2, 2, 2, 0];
    }
  },

  25: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  26: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  27: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  28: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  29: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  30: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 20000;
      Config.StashGold = 5000;
    }
  },

  31: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  32: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  33: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  34: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  35: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  36: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  37: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  38: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  39: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  40: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 70000;
      Config.StashGold = 7500;
      Config.DodgeHP = 80;
    }
  },

  41: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  42: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  43: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  44: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  45: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 80000;
    }
  },

  46: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  47: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  48: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  49: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  50: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.MinColumn = [3, 3, 3, 0];
      Config.BeltColumn = ["hp", "hp", "mp", "rv"];
      Config.LowGold = 100000;
      Config.StashGold = 10000;
    }
  },

  51: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  52: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  53: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  54: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  55: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 100000;
    }
  },

  56: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  57: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  58: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  59: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  60: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 150000;
      Config.StashGold = 15000;
      Config.HPBuffer = 0;
      Config.MPBuffer = 0;
    }
  },

  61: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  62: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  63: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  64: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  65: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  66: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  67: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  68: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  69: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  70: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 200000;
      Config.StashGold = 20000;
    }
  },

  71: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  72: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  73: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  74: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  75: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 250000;
      Config.StashGold = 25000;
    }
  },

  76: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  77: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  78: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  79: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  80: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      Config.LowGold = 300000;
      Config.StashGold = 30000;
    }
  },

  81: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  82: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  83: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  84: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  85: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  86: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  87: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  88: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  89: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  90: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  91: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  92: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  93: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  94: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  95: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  96: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  97: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  98: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  },

  99: {
    SkillPoints: [-1],
    StatPoints: [-1, -1, -1, -1, -1],

    Update: function () {
      //
    }
  }
};
