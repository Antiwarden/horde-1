/* eslint-disable @stylistic/max-len */
/**
 * @filename  GameData.js
 * @author    Nishimura-Katsuo
 * @desc      Game data library
 */

const MONSTER_INDEX_COUNT = 734;
const AREA_INDEX_COUNT = 137;
const SUPER = [0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 3, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 1, 0, 1, 4, 0, 2, 3, 1, 0, 1, 1, 0, 0, 0, 1, 3, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 5, 1, 1, 1, 1, 3];
const AREA_LOCALE_STRING = [5389, 5055, 5054, 5053, 5052, 5051, 5050, 5049, 5048, 5047, 5046, 5045, 5044, 5043, 5042, 5041, 5040, 5039, 5038, 5037, 5036, 5035, 5034, 5033, 5032, 5031, 5030, 5029, 5028, 5027, 5026, 5025, 5024, 5023, 5022, 5021, 5020, 5019, 5018, 788, 852, 851, 850, 849, 848, 847, 846, 845, 844, 843, 842, 841, 840, 839, 838, 837, 836, 835, 834, 833, 832, 831, 830, 829, 828, 827, 826, 826, 826, 826, 826, 826, 826, 825, 824, 820, 819, 818, 817, 816, 815, 814, 813, 812, 810, 811, 809, 808, 806, 805, 807, 804, 845, 844, 803, 802, 801, 800, 799, 798, 797, 796, 795, 790, 792, 793, 794, 791, 789, 22646, 22647, 22648, 22649, 22650, 22651, 22652, 22653, 22654, 22655, 22656, 22657, 22658, 22659, 22660, 22662, 21865, 21866, 21867, 22663, 22664, 22665, 22667, 22666, 5389, 5389, 5389, 5018];
const MONSTER_KEYS = [
  ["mon1", "mon2", "mon3", "mon4", "mon5", "mon6", "mon7", "mon8", "mon9", "mon10"],
  ["nmon1", "nmon2", "nmon3", "nmon4", "nmon5", "nmon6", "nmon7", "nmon8", "nmon9", "nmon10"],
][me.diff && 1]; // mon is for normal, nmon is for nm/hell, umon is specific to picking champion/uniques in normal

/**
 *  MonsterData[classID]
 *  .Index = Index of this monster
 *  .Level = Level of this monster in normal (use GameData.monsterLevel to find monster levels)
 *  .Ranged = if monster is ranged
 *  .Rarity = weight of this monster in level generation
 *  .Threat = threat level used by mercs
 *  .Align = alignment of unit (determines what it will attack)
 *  .Melee = if monster is melee
 *  .NPC = if unit is NPC
 *  .Demon = if monster is demon
 *  .Flying = if monster is flying
 *  .Boss = if monster is a boss
 *  .ActBoss = if monster is act boss
 *  .Killable = if monster can be killed
 *  .Convertable = if monster is affected by convert or mind blast
 *  .NeverCount = if not counted as a minion
 *  .DeathDamage = explodes on death
 *  .Regeneration = hp regeneration
 *  .LocaleString = locale string index for getLocaleString
 *  .ExperienceModifier = percent of base monster exp this unit rewards when killed
 *  .Undead = 2 if greater undead, 1 if lesser undead, 0 if neither
 *  .Drain = drain effectiveness percent
 *  .Block = block percent
 *  .Physical = physical resist
 *  .Magic = magic resist
 *  .Fire = fire resist
 *  .Lightning = lightning resist
 *  .Poison = poison resist
 *  .Minions = array of minions that can spawn with this unit
 */

const MonsterData = Array(MONSTER_INDEX_COUNT);

for (let i = 0; i < MonsterData.length; i += 1) {
  const idx = i;

  MonsterData[i] = Object.freeze(Object.defineProperties({}, {
    Index: { get: function () { return idx; }, enumerable: true },
    Level: { get: function () { return getBaseStat("monstats", idx, "Level"); }, enumerable: true }, // normal only, nm/hell are determined by area's LevelEx
    Ranged: { get: function () { return getBaseStat("monstats", idx, "RangedType"); }, enumerable: true },
    Rarity: { get: function () { return getBaseStat("monstats", idx, "Rarity"); }, enumerable: true },
    Threat: { get: function () { return getBaseStat("monstats", idx, "threat"); }, enumerable: true },
    Align: { get: function () { return getBaseStat("monstats", idx, "Align"); }, enumerable: true },
    Melee: { get: function () { return getBaseStat("monstats", idx, "isMelee"); }, enumerable: true },
    NPC: { get: function () { return getBaseStat("monstats", idx, "npc"); }, enumerable: true },
    Demon: { get: function () { return getBaseStat("monstats", idx, "demon"); }, enumerable: true },
    Flying: { get: function () { return getBaseStat("monstats", idx, "flying"); }, enumerable: true },
    Boss: { get: function () { return getBaseStat("monstats", idx, "boss"); }, enumerable: true },
    ActBoss: { get: function () { return getBaseStat("monstats", idx, "primeevil"); }, enumerable: true },
    Killable: { get: function () { return getBaseStat("monstats", idx, "killable"); }, enumerable: true },
    Convertable: { get: function () { return getBaseStat("monstats", idx, "switchai"); }, enumerable: true },
    NeverCount: { get: function () { return getBaseStat("monstats", idx, "neverCount"); }, enumerable: true },
    DeathDamage: { get: function () { return getBaseStat("monstats", idx, "deathDmg"); }, enumerable: true },
    Regeneration: { get: function () { return getBaseStat("monstats", idx, "DamageRegen"); }, enumerable: true },
    LocaleString: { get: function () { return getBaseStat("monstats", idx, "NameStr"); }, enumerable: true },
    ExperienceModifier: { get: function () { return getBaseStat("monstats", idx, ["Exp", "Exp(N)", "Exp(H)"][me.diff]); }, enumerable: true },
    Undead: { get: function () { return (getBaseStat("monstats", idx, "hUndead") && 2) | (getBaseStat("monstats", idx, "lUndead") && 1); }, enumerable: true },
    Drain: { get: function () { return getBaseStat("monstats", idx, ["Drain", "Drain(N)", "Drain(H)"][me.diff]); }, enumerable: true },
    Block: { get: function () { return getBaseStat("monstats", idx, ["ToBlock", "ToBlock(N)", "ToBlock(H)"][me.diff]); }, enumerable: true },
    Physical: { get: function () { return getBaseStat("monstats", idx, ["ResDm", "ResDm(N)", "ResDm(H)"][me.diff]); }, enumerable: true },
    Magic: { get: function () { return getBaseStat("monstats", idx, ["ResMa", "ResMa(N)", "ResMa(H)"][me.diff]); }, enumerable: true },
    Fire: { get: function () { return getBaseStat("monstats", idx, ["ResFi", "ResFi(N)", "ResFi(H)"][me.diff]); }, enumerable: true },
    Lightning: { get: function () { return getBaseStat("monstats", idx, ["ResLi", "ResLi(N)", "ResLi(H)"][me.diff]); }, enumerable: true },
    Cold: { get: function () { return getBaseStat("monstats", idx, ["ResCo", "ResCo(N)", "ResCo(H)"][me.diff]); }, enumerable: true },
    Poison: { get: function () { return getBaseStat("monstats", idx, ["ResPo", "ResPo(N)", "ResPo(H)"][me.diff]); }, enumerable: true },
    Minions: { get: function () { return [getBaseStat("monstats", idx, "minion1"), getBaseStat("monstats", idx, "minion2")].filter(function (mon) { return mon !== 65535; }); }, enumerable: true },
  }));
}

Object.freeze(MonsterData);

/**
 *  AreaData[areaID]
 *  .Super = number of super uniques present in this area
 *  .Index = areaID
 *  .Act = act this area is in [0-4]
 *  .MonsterDensity = value used to determine monster population density
 *  .ChampionPacks.Min = minimum number of champion or unique packs that spawn here
 *  .ChampionPacks.Max = maximum number of champion or unique packs that spawn here
 *  .Waypoint = number in waypoint menu that leads to this area
 *  .Level = level of area (use GameData.areaLevel)
 *  .Size.x = width of area
 *  .Size.y = depth of area
 *  .Monsters = array of monsters that can spawn in this area
 *  .LocaleString = locale string index for getLocaleString
 */
const AreaData = new Array(AREA_INDEX_COUNT);

for (let i = 0; i < AreaData.length; i += 1) {
  const idx = i;

  AreaData[i] = Object.freeze(Object.defineProperties({}, {
    Super: { get: function () { return SUPER[idx]; }, enumerable: true },
    Index: { get: function () { return idx; }, enumerable: true },
    Act: { get: function () { return getBaseStat("levels", idx, "Act"); }, enumerable: true },
    MonsterDensity: { get: function () { return getBaseStat("levels", idx, ["MonDen", "MonDen(N)", "MonDen(H)"][me.diff]); }, enumerable: true },
    ChampionPacks: { get: function () { return ({ Min: getBaseStat("levels", idx, ["MonUMin", "MonUMin(N)", "MonUMin(H)"][me.diff]), Max: getBaseStat("levels", idx, ["MonUMax", "MonUMax(N)", "MonUMax(H)"][me.diff]) }); }, enumerable: true },
    Waypoint: { get: function () { return getBaseStat("levels", idx, "Waypoint"); }, enumerable: true },
    Level: { get: function () { return getBaseStat("levels", idx, ["MonLvl1Ex", "MonLvl2Ex", "MonLvl3Ex"][me.diff]); }, enumerable: true },
    Size: { get: function () {
      if (idx === 111) { // frigid highlands doesn't specify size, manual measurement
        return { x: 210, y: 710 };
      }

      if (idx === 112) { // arreat plateau doesn't specify size, manual measurement
        return { x: 690, y: 230 };
      }

      return {
        x: getBaseStat("leveldefs", idx, ["SizeX", "SizeX(N)", "SizeX(H)"][me.diff]),
        y: getBaseStat("leveldefs", idx, ["SizeY", "SizeY(N)", "SizeY(H)"][me.diff])
      };
    }, enumerable: true },
    Monsters: { get: function () { return MONSTER_KEYS.map(function (key) { return getBaseStat("levels", idx, key); }).filter(function (key) { return key !== 65535; }); }, enumerable: true },
    LocaleString: { get: function () { return AREA_LOCALE_STRING[idx]; }, enumerable: true },
  }));
}

Object.freeze(AreaData);

var GameData = {
  townAreas: [0, 1, 40, 75, 103, 109],

  /**
   * Returns the level of a monster in a specified area.
   * In Nightmare and Hell difficulty, the monster level is determined
   * by the area's level instead of the monster's base level.
   * @param {number} monID - The monster ID.
   * @param {number} areaID - The area ID in which the monster is located.
   * @returns {number} The monster level.
   */
  monsterLevel: function (monID, areaID) {
    if (me.diff) {
      return AreaData[areaID].Level;
    }

    return MonsterData[monID].Level;
  },

  /**
   * Calculates the experience awarded for killing a monster.
   * The experience is based on the monster's level, game difficulty and monster experience modifier.
   * @param {number} monID - The monster ID.
   * @param {number} areaID - The area ID in which the monster is located.
   * @returns {number} The experience gained from killing the monster.
   */
  monsterExp: function (monID, areaID) {
    return Experience.monsterExp[
      this.monsterLevel(monID, areaID)
    ][me.diff] * MonsterData[monID].ExperienceModifier / 100;
  },

  /**
   * Calculates the average monster level of an area.
   * In Nightmare and Hell difficulty, the area's predefined level is used.
   * In Normal difficulty, the level is calculated using the weighted average
   * of the levels and rarity values of all monsters in that area.
   * @param {number} areaID - The area ID.
   * @returns {number} The calculated area level.
   */
  areaLevel: function (areaID) {
    if (me.diff) {
      return AreaData[areaID].Level;
    }

    let levels = 0, total = 0;

    AreaData[areaID].Monsters.forEach(function (mon) {
      levels += MonsterData[mon].Level * MonsterData[mon].Rarity;
      total += MonsterData[mon].Rarity;
    });

    return Math.round(levels / total);
  },

  /**
   * Determines all damage types against which monsters in an area are immune.
   * The calculation includes both monsters that spawn naturally in the area and their possible minions.
   * A damage type is considered immune if at least one monster or minion has a resistance of 100 or higher.
   * @param {number} areaID - The area ID.
   * @returns {string[]} An array containing the names of immune damage types.
   */
  areaImmunities: function (areaID) {
    const resists = {
      Physical: 0,
      Magic: 0,
      Fire: 0,
      Lightning: 0,
      Cold: 0,
      Poison: 0
    };

    function checkMon (monID) {
      // eslint-disable-next-line prefer-const
      for (let res in resists) {
        resists[res] = Math.max(resists[res], MonsterData[monID][res]);
      }
    }

    AreaData[areaID].Monsters.forEach(function (mon) {
      checkMon(mon);
      MonsterData[mon].Minions.forEach(checkMon);
    });

    return Object.keys(resists).filter(function (key) {
      return resists[key] >= 100;
    });
  },

  /**
   * Calculates the experience modifier based on the character's and monster's levels.
   * The modifier takes the experience curve and experience penalty into account.
   * @param {number} charLvl - The character's level.
   * @param {number} monLvl - The monster's level.
   * @returns {number} The calculated experience modifier.
   */
  levelModifier: function (charLvl, monLvl) {
    const bonus = (charLvl < 25 || monLvl < charLvl)
      ? Experience.expCurve[Math.min(20, Math.max(0, Math.floor(monLvl - charLvl + 10)))] / 255
      : charLvl / monLvl;

    return bonus * Experience.expPenalty[Math.min(30, Math.max(0, Math.round(charLvl - 69)))] / 1024;
  },

  /**
   * Calculates the experience modifier based on the number of players in the game.
   * @param {number} [count] - The number of players in the game.
   * @returns {number} The multiplayer experience modifier.
   */
  multiplayerModifier: function (count) {
    if (!count) {
      const party = getParty(me);

      if (!party) {
        return 1; // it's just us
      }

      count = 1;

      while (party.getNext()) {
        count += 1;
      }
    }

    return (count + 1) / 2;
  },

  /**
   * Calculates the proportion of total party levels contributed by a player.
   * Only players belonging to the same party as the current player are considered.
   * @param {string | number} playerID - The player's name or GID.
   * @returns {number} The player's share of the total party levels.
   */
  partyModifier: function (playerID) {
    const party = getParty(me);

    if (!party) {
      return 1;
    }

    const partyID = party.partyid;
    let level = 0, total = 0;

    do {
      if (party.partyid === partyID) {
        total += party.level;

        if (playerID === party.name || playerID === party.gid) {
          level = party.level;
        }
      }
    } while (party.getNext());

    return level / total;
  },

  /**
   * Calculates the experience gained by a player for killing a monster.
   * The calculation takes the player's level, monster level, party composition and total game size into account.
   * @param {string|number} playerID - The player's name or GID.
   * @param {number} monID - The monster ID.
   * @param {number} areaID - The area ID in which the monster was killed.
   * @returns {number} The experience gained by the player.
   */
  killExp: function (playerID, monID, areaID) {
    const exp = this.monsterExp(monID, areaID);
    const party = getParty(me);

    if (!party) {
      return 0;
    }

    const partyID = party.partyid;
    let level = 0, total = 0, gameSize = 0;

    do {
      gameSize += 1;

      if (party.partyid === partyID) {
        total += party.level;

        if (playerID === party.name || playerID === party.gid) {
          level = party.level;
        }
      }
    } while (party.getNext());

    return Math.floor(exp
      * this.levelModifier(level, this.monsterLevel(monID, areaID))
      * this.multiplayerModifier(gameSize) * level / total
    );
  },

  /**
   * Estimates the average total party experience gained per monster kill in a specified area.
   * The calculation considers the monster population, champion and unique population ratio,
   * player levels, party composition and game size.
   * Players can be excluded from the calculation or ignored when determining the experience pool.
   * @param {number} areaID - The area ID.
   * @param {string | number | null} [exclude=null] - Player name or GID to exclude from the calculation.
   * @param {boolean} [onlyTown=true] - Whether only players currently in town areas should be considered.
   * @param {string | number | null} [ignore=null] - Player name or GID to ignore when calculating individual exp contributions.
   * @returns {number} The estimated average party experience per kill.
   */
  areaPartyExp: function (areaID, exclude = null, onlyTown = true, ignore = null) {
    const party = getParty(me);

    if (!party) {
      return 0;
    }

    // very rough approximation of unique population ratio, could be approved but this works well enough
    const uniqueRatio = parseFloat(Config.ChampionBias)
      * (AreaData[areaID].ChampionPacks.Min + AreaData[areaID].ChampionPacks.Max + AreaData[areaID].Super * 2)
      / (AreaData[areaID].Size.x * AreaData[areaID].Size.y);

    const partyID = party.partyid;
    let partylevels = 0, gameSize = 0, exp = 0, playerExp = 0, poolSize = 0;

    do {
      gameSize += 1;

      if (party.partyid === partyID
        && party.name !== exclude
        && party.gid !== exclude
        && (!onlyTown || this.townAreas.indexOf(party.area) > -1)
        && (areaID < 128 || party.level >= (1 + me.diff) * 20)
      ) {
        partylevels += party.level;

        if (party.name !== ignore && party.gid !== ignore) {
          poolSize = 0;
          playerExp = 0;

          AreaData[areaID].Monsters.forEach(function (mon) {
            if (MonsterData[mon].Rarity > 0) {
              playerExp += ((1 - uniqueRatio) + (3 * uniqueRatio))
                * this.monsterExp(mon, areaID)
                * this.levelModifier(party.level, this.monsterLevel(mon, areaID))
                * MonsterData[mon].Rarity;
                
              poolSize += MonsterData[mon].Rarity;
            }
          }, this);

          if (poolSize) {
            exp += party.level * playerExp / poolSize;
          }
        }
      }
    } while (party.getNext());

    return (partylevels ? exp * this.multiplayerModifier(gameSize) / partylevels : 0);
  }
};
