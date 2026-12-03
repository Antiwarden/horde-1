/**
 * @filename  Barbarian.BattleOrders.js
 * @desc      Loads character configuration settings based on the
 *            character's current level at the beginning of each run.
 */
js_strict(true);

// system libs
if (!isIncluded("common/Cubing.js")) include("common/Cubing.js");
if (!isIncluded("common/Prototypes.js")) include("common/Prototypes.js");
if (!isIncluded("common/Runewords.js")) include("common/Runewords.js");

/**
 * Character config for each level.
 * Multiple entries are separated by a comma.
 * @see d2bs\kolbot\sdk\skills.txt for all skill IDs.
 * @see d2bs\kolbot\libs\config\Barbarian.js for all configuration options.
 */
var AutoBuildTemplate = {};

AutoBuildTemplate[1] = {
  //SkillPoints: [-1], // This doesn't matter. We don't have skill points to spend at lvl 1
  //StatPoints: [-1,-1,-1,-1,-1], // This doesn't matter. We don't have stat points to spend at lvl 1
  
  Update: function () {
    Config.TownCheck = false; // Don't go to town for more potions
    Config.StashGold = 200; // Minimum amount of gold to stash.
    Config.AttackSkill = [0, 0, 0, 0, 0];
    Config.LowManaSkill = [0, 0]; // Hit stuff when out of Mana.
    Config.ScanShrines = [15, 13, 12, 14, 7, 6, 3, 2, 1];
    Config.BeltColumn = ["hp", "hp", "hp", "hp"]; // Keep tons of health potions!
    Config.MinColumn = [0, 0, 0, 0];
    Config.OpenChests = false; // Might as well open em.
  }
};

AutoBuildTemplate[2] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    Config.BeltColumn = ["hp", "hp", "mp", "mp"];
  }
};

AutoBuildTemplate[3] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[4] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.BeltColumn = ["hp", "hp", "hp", "mp"];
  }
};

AutoBuildTemplate[5] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.ScanShrines = [15, 13, 12]; // ???
    Config.MinColumn = [1, 1, 1, 0];
  }
};

AutoBuildTemplate[6] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[7] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //Config.PickitFiles.splice(Config.PickitFiles.indexOf("belowlevelseven.nip"), 1); // Remove "belowlevel7.nip" from pickit
  }
};

AutoBuildTemplate[8] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[9] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[10] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 5000;
  }
};

AutoBuildTemplate[11] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[12] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[13] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[14] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[15] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //Config.OpenChests = false; // Eyes on the prize!
  }
};

AutoBuildTemplate[16] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    Config.TownCheck = true;
  }
};

AutoBuildTemplate[17] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[18] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[19] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[20] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 10000;
  }
};

AutoBuildTemplate[21] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[22] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[23] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[24] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[25] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 15000;
  }
};

AutoBuildTemplate[26] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[27] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[28] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.BeltColumn = ["hp", "mp", "mp", "rv"];
  }
};

AutoBuildTemplate[29] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[30] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 20000;
    Config.AttackSkill = [149, 154, 0, 154, 0];
  }
};

AutoBuildTemplate[31] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[32] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[33] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[34] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[35] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 30000;
  }
};

AutoBuildTemplate[36] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[37] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.Dodge = true;
    Config.DodgeRange = 10;
    Config.DodgeHP = 80;
  }
};

AutoBuildTemplate[38] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[39] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[40] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 35000;
  }
};

AutoBuildTemplate[41] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[42] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[43] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[44] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[45] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 40000;
  }
};

AutoBuildTemplate[46] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[47] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[48] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[49] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //
  }
};

AutoBuildTemplate[50] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 45000;
  }
};

AutoBuildTemplate[51] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[52] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[53] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[54] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[55] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 50000;
  }
};

AutoBuildTemplate[56] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[57] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[58] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[59] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[60] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 55000;
  }
};

AutoBuildTemplate[61] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[62] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[63] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[64] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[65] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 60000;
  }
};

AutoBuildTemplate[66] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[67] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[68] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[69] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[70] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    Config.LowGold = 100000;
  }
};

AutoBuildTemplate[71] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[72] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[73] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[74] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[75] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[76] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[77] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[78] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[79] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[80] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],

  Update: function () {
    //Config.ScanShrines = [];
  }
};

AutoBuildTemplate[81] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[82] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[83] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[84] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[85] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[86] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[87] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[88] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[89] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[90] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[91] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[92] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[93] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[94] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[95] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[96] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[97] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[98] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};

AutoBuildTemplate[99] = {
  SkillPoints: [-1],
  StatPoints: [-1, -1, -1, -1, -1],
  
  Update: function () {
    //
  }
};
