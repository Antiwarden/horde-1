/**
 * @filename  AutoBuildThread.js
 * @author    alogwe
 * @desc      A script that will automatically allocate skill and stat points based on a configurable
 *            character build table. Point spending occurs on level up. Additional skill and stat points
 *            rewarded by quests are currently not used by this script.
 */
js_strict(true);

// system libs
if (!isIncluded("common/AutoSkill.js")) include("common/AutoSkill.js");
if (!isIncluded("common/AutoStat.js")) include("common/AutoStat.js");
if (!isIncluded("common/Config.js")) include("common/Config.js");
if (!isIncluded("common/Cubing.js")) include("common/Cubing.js");
if (!isIncluded("common/Prototypes.js")) include("common/Prototypes.js");
if (!isIncluded("common/Runewords.js")) include("common/Runewords.js");
if (!isIncluded("common/Town.js")) include("common/Town.js");

/**
 * @todo determine if changes need to be made for
 * the case of gaining multiple levels at once so as
 * not to bombard the d2bs event system
 */
print("AutoBuildThread main");

function main () {
  print("AutoBuildThread config init");
  Config.init(); // includes libs/common/AutoBuild.js

  print("AutoBuildThread variables");
  const debug = !!Config.AutoBuild.DebugMode;
  let prevLevel = me.charlvl;

  const SPEND_POINTS = true; // For testing, it actually allows skill and stat point spending.
  const STAT_ID_TO_NAME = [
    getLocaleString(4060), // Strength
    getLocaleString(4069), // Energy
    getLocaleString(4062), // Dexterity
    getLocaleString(4066) // Vitality
  ];

  // Will check if value exists in an Array
  print("AutoBuildThread array.prototype");
  Array.prototype.contains = function (val) { return this.indexOf(val) > -1; };

  print("AutoBuildThread functions");

  this.skillInValidRange = function (id) {
    switch (me.classid) {
    case 0:
      return 6 <= id && id <= 35; // Amazon
    case 1:
      return 36 <= id && id <= 65; // Sorceress
    case 2:
      return 66 <= id && id <= 95; // Necromancer
    case 3:
      return 96 <= id && id <= 125; // Paladin
    case 4:
      return 126 <= id && id <= 155; // Barbarian
    case 5:
      return 221 <= id && id <= 250; // Druid
    case 6:
      return 251 <= id && id <= 280; // Assassin
    default:
      //
    }

    return false;
  };

  this.gainedLevels = function () {
    return me.charlvl - prevLevel;
  };

  this.canSpendPoints = function () {
    const unusedStatPoints = me.getStat(4);
    const haveUnusedStatpoints = unusedStatPoints >= 5; // We spend 5 stat points per level up
    
    const unusedSkillPoints = me.getStat(5);
    const haveUnusedSkillpoints = unusedSkillPoints >= 1; // We spend 1 skill point per level up

    if (debug) {
      AutoBuild.print("Stat points: " + unusedStatPoints + ", Skill points: " + unusedSkillPoints);
    }

    return haveUnusedStatpoints && haveUnusedSkillpoints;
  };

  this.spendStatPoint = function (id) {
    const unusedStatPoints = me.getStat(4);

    if (SPEND_POINTS) {
      useStatPoint(id);
      AutoBuild.print("useStatPoint(" + id + "): " + STAT_ID_TO_NAME[id]);
    } else {
      AutoBuild.print("Fake useStatPoint(" + id + "): " + STAT_ID_TO_NAME[id]);
    }

    delay(100); /** @todo How long should we wait... if at all? */

    return (unusedStatPoints - me.getStat(4) === 1); // Check if we spent one point
  };


  // TODO: What do we do if it fails? report/ignore/continue?
  this.spendStatPoints = function () {
    if (AutoBuildTemplate[me.charlvl] === undefined) {
      return true;
    }

    const errorMessage = "\nInvalid stat point set in build template " + getTemplateFilename() + " at level " + me.charlvl;
    const stats = AutoBuildTemplate[me.charlvl].StatPoints;
   
    let spentEveryPoint = true;

    const unusedStatPoints = me.getStat(4);
    let len = stats.length;

    if (Config.AutoStat.Enabled) {
      return spentEveryPoint;
    }

    if (len > unusedStatPoints) {
      len = unusedStatPoints;
      AutoBuild.print(
        "ÿc9Warningÿc0: Number of stats specified in your build template at level " + me.charlvl
        + " exceeds the available unused stat points."
        + "\nOnly the first " + len + " stats " + stats.slice(0, len).join(", ") + " will be added."
      );
    }

    // We silently ignore stats set to -1
    for (let i = 0; i < len; i++) {
      const id = stats[i];
      const statIsValid = (typeof id === "number") && (0 <= id && id <= 3);

      if (id === -1) { continue; } else if (statIsValid) {
        const preStatValue = me.getStat(id);
        const pointSpent = this.spendStatPoint(id);

        if (SPEND_POINTS) {
          if (!pointSpent) {
            spentEveryPoint = false;
            AutoBuild.print(
              "ÿc9Warningÿc0: Attempt to spend point " + (i + 1) + " in " + STAT_ID_TO_NAME[id] + " may have failed!"
            );
          } else if (debug) {
            AutoBuild.print(
              "Stat (" + (i + 1) + "/" + len + ") increased " + STAT_ID_TO_NAME[id]
              + " from " + preStatValue + " to " + me.getStat(id) + "."
            );
          }
        }
        
      } else {
        throw new Error(
          "Stat ID must be one of the following:"
          + "\n0:" + STAT_ID_TO_NAME[0]
          + ",\t1:" + STAT_ID_TO_NAME[1]
          + ",\t2:" + STAT_ID_TO_NAME[2]
          + ",\t3:" + STAT_ID_TO_NAME[3] + errorMessage
        );
      }
    }

    return spentEveryPoint;
  };

  this.getTemplateFilename = function () {
    const classname = [
      "Amazon",
      "Sorceress",
      "Necromancer",
      "Paladin",
      "Barbarian",
      "Druid",
      "Assassin"
    ][me.classid];

    const buildType = Config.AutoBuild.Template;
    const templateFilename = "config/Builds/" + classname + "." + buildType + ".js";

    return templateFilename;
  };


  this.getRequiredSkills = function (id) {
    //
    this.searchSkillTree = function (skillId) {
      const skillTreeRight = getBaseStat("skills", skillId, 181);
      const skillTreeMiddle = getBaseStat("skills", skillId, 182);
      const skillTreeLeft = getBaseStat("skills", skillId, 183);

      const results = [];

      results.push(skillTreeRight);
      results.push(skillTreeMiddle);
      results.push(skillTreeLeft);

      for (let i = 0; i < results.length; i++) {
        const skill = results[i];
        const skillInValidRange = (0 < skill && skill <= 280) && (![217, 218, 219, 220].contains(skill));
        const hardPointsInSkill = me.getSkill(skill, 0);

        if (skillInValidRange && !hardPointsInSkill) {
          requirements.push(skill);
          searchSkillTree(skill); // search children
        }
      }
    };

    const requirements = [];

    this.searchSkillTree(id);

    function increasing (a, b) {
      return a - b;
    };

    return requirements.sort(increasing);
  };

  this.spendSkillPoint = function (id) {
    const unusedSkillPoints = me.getStat(5);
    const skillName = this.getSkillById(id) + " (" + id + ")";

    if (SPEND_POINTS) {
      this.useSkillPoint(id);
      AutoBuild.print("useSkillPoint(): " + skillName);
    } else {
      AutoBuild.print("Fake useSkillPoint(): " + skillName);
    }

    delay(200); /** @todo How long should we wait... if at all? */

    return (unusedSkillPoints - me.getStat(5) === 1); // Check if we spent one point
  };


  this.spendSkillPoints = function () {
    if (AutoBuildTemplate[me.charlvl] === undefined) {
      return true;
    }

    const skills = AutoBuildTemplate[me.charlvl].SkillPoints;
    const errInvalidSkill = "\nInvalid skill point set in build template " + getTemplateFilename() + " for level " + me.charlvl;
    
    let spentEveryPoint = true;
    const unusedSkillPoints = me.getStat(5);

    let len = skills.length;

    if (Config.AutoSkill.Enabled) {
      return spentEveryPoint;
    }

    if (len > unusedSkillPoints) {
      len = unusedSkillPoints;
      AutoBuild.print(
        "ÿc9Warningÿc0: Number of skills specified in your build template at level " + me.charlvl
        + " exceeds the available unused skill points."
        + "\nOnly the first " + len + " skills " + skills.slice(0, len).join(", ") + " will be added."
      );
    }

    // We silently ignore skills set to -1
    for (let i = 0; i < len; i++) {
      const id = skills[i];

      if (id === -1) {
        continue;
      } else if (!skillInValidRange(id)) {
        throw new Error("Skill ID " + id + " is not a skill for your character class" + errInvalidSkill + ".");
      }

      const skillName = getSkillById(id) + " (" + id + ")";
      const requiredSkills = this.getRequiredSkills(id);

      if (requiredSkills.length > 0) {
        throw new Error("You need pre-requisite skills " + requiredSkills.join(", ") + " before adding " + skillName + errInvalidSkill + ".");
      }

      const requiredLevel = getBaseStat("skills", id, 176);

      if (me.charlvl < requiredLevel) {
        throw new Error("You need to be at least level " + requiredLevel + " before you get " + skillName + errInvalidSkill) + ".";
      }

      const pointSpent = this.spendSkillPoint(id);

      if (SPEND_POINTS) {
        if (!pointSpent) {
          spentEveryPoint = false;
          AutoBuild.print("Attempt to spend skill point " + (i + 1) + " in " + skillName + " may have failed!");
        } else if (debug) {
          const actualSkillLevel = me.getSkill(id, 1);
          AutoBuild.print("Skill (" + (i + 1) + "/" + len + ") Increased " + skillName + " by one (level: " + actualSkillLevel + ")");
        }
      }

      delay(200); /** @todo How long should we wait... if at all? */
    }

    return spentEveryPoint;
  };

  try {
    AutoBuild.print("Loaded helper thread");

    while (true) {
      const levels = gainedLevels();

      if (levels > 0 && (canSpendPoints() || Config.AutoSkill.Enabled || Config.AutoStat.Enabled)) {
        scriptBroadcast("toggleQuitlist");

        print("[ÿc9AutoBuildThreadÿc0] Level up detected (" + prevLevel + " --> " + me.charlvl + ")");
        delay(200);

        spendSkillPoints();
        spendStatPoints();

        scriptBroadcast({ event: "level up" });

        AutoBuild.applyConfigUpdates(); // scriptBroadcast() won't trigger listener on this thread.

        if (debug) {
          AutoBuild.print("Incrementing cached character level to " + (prevLevel + 1));
        }

        if (Config.AutoSkill.Enabled) {
          AutoSkill.init(Config.AutoSkill.Build, Config.AutoSkill.Save);
        }

        if (Config.AutoStat.Enabled) {
          AutoStat.init(
            Config.AutoStat.Build,
            Config.AutoStat.Save,
            Config.AutoStat.BlockChance,
            Config.AutoStat.UseBulk
          );
        }

        // prevLevel doesn't get set to me.charlvl because
        // we may have gained multiple levels at once
        prevLevel += 1;

        scriptBroadcast("toggleQuitlist");
      }

      delay(1e3);
    }

  } catch (err) {
    print("Error: " + err.toSource());
    print("Stack trace:\n" + err.stack);

    return false;
  }

  return true;
}
