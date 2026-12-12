/**
 * @filename  TeamData.js
 * @author    Adpist, M
 * @desc      Team data access
 */

var TeamData = {
  save: function () {
    this.saveCharacterData();
    this.saveQuestData();
  },

  saveCharacterData: function () {
    DataFile.updateStats("level", me.charlvl);
  },

  saveQuestData: function () {
    const lastQuest = HordeSystem.team.expansion ? 40 : 28; // Baal for LOD - Diablo for classic
    const questCompletionKeys = [
      [0], // 0 = Spoke to Warriv
      [0], // 1 = Den of Evil (A1Q1)
      [0], // 2 = Sisters' Burial Grounds (A1Q2)
      [0, 1], // 3 = Tools of the Trade (A1Q5)
      [0], // 4 = The Search for Cain (A1Q3)
      [0], // 5 = Forgotten Tower (A1Q4)
      [0], // 6 = Sisters to the Slaughter (A1Q6)
      [0], // 7 = Able to go to Act II
      [0], // 8 = Spoke to Jerhyn
      [0], // 9 = Radament's Lair (A2Q1)
      [0], // 10 = The Horadric Staff (A2Q2)
      [0], // 11 = The Tainted Sun (A2Q3)
      [0], // 12 = The Arcane Sanctuary (A2Q4)
      [0], // 13 = The Summoner (A2Q5)
      [0], // 14 = The Seven Tombs (A2Q6)
      [0], // 15 = Able to go to Act III
      [0], // 16 = Spoke to Hratli
      [0], // 17 = Lam Esen's Tome (A3Q4)
      [0], // 18 = Khalim's Will (A3Q3)
      [0], // 19 = Blade of the Old Religion (A3Q2)
      [0], // 20 = The Golden Bird (A3Q1)
      [0], // 21 = The Blackened Temple (A3Q5)
      [0], // 22 = The Guardian (A3Q6)
      [0], // 23 = Able to go to Act IV
      [0], // 24 = Spoke to Tyrael
      [0], // 25 = The Fallen Angel (A4Q1)
      [0], // 26 = Terror's End (A4Q3)
      [0], // 27 = Hell's Forge (A4Q2)
      [0], // 28 = Able to go to Act V
      [0], // 29
      [0], // 30
      [0], // 31
      [0], // 32
      [0], // 33
      [0], // 34
      [0, 1], // 35 = Siege on Haggorath (A5Q1)
      [0], // 36 = Rescue on Mount Arreat (A5Q2)
      [0], // 37 = Prison of Ice (A5Q3)
      [0, 1], // 38 = Betrayal of Harrogath (A5Q4)
      [0], // 39 = Rite of Passage (A5Q5)
      [0] // 40 = Eve of Destruction (A5Q6)
    ];

    // refresh quest status
    sendPacket(1, 0x40);
    delay(me.ping * 2 + 250);

    if (HordeSettings.Debug.Verbose.quests) {
      print(me.profile + " quest log: ");

      for (let i = 0; i <= lastQuest; i += 1) {
        let questStr = "Quest " + i + " : [";

        for (let j = 0; j <= 12; j += 1) {
          if (j > 0) {
            questStr += ",";
          }

          questStr += j + ":" + me.getQuest(i, j);
        }

        questStr += "]";
        print(questStr);
      }
    }

    try {
      const questJson = {};

      for (let i = 1; i <= lastQuest; i += 1) {
        let questResult = 0;

        for (let j = 0; j < questCompletionKeys[i].length; j += 1) {
          if (me.getQuest(i, questCompletionKeys[i][j])) {
            questResult = 1;

            break;
          }
        }

        questJson[i] = questResult;
      }

      const hordeInfo = {};
      hordeInfo[me.diff] = questJson;
      DataFile.updateStats("hordeInfo", JSON.stringify(hordeInfo));

    } catch (error) {
      HordeDebug.logScriptError("TeamData.js", "Failed to save character quest data: " + error);
    }
  },


  /**
   * Collects quest progress and level statistics for the entire team.
   * Quests are grouped by difficulty. A quest is considered uncompleted
   * if its progress is explicitly set to 0 or if the player's Horde data
   * is completely unavailable. Missing individual quest entries are ignored.
   * @returns {Object} Aggregated team quest and level data.
   */
  getTeamQuestData: function () {
    const lastQuest = HordeSystem.team.expansion ? 40 : 28; // baal in xpac, dia in classic
    const ignoredQuests = [8, 16, 24];

    const teamData = {
      uncompletedQuests: { 0: {}, 1: {}, 2: {} },
      avgLvl: 1,
      lowestLvl: 100
    };

    /**
     * Adds an uncompleted quest to the team statistics.
     * The first profile encountered is retained for reference.
     * @param {number} diff - Difficulty index (0-2).
     * @param {number} quest - Quest ID.
     * @param {string} profile - Player profile name.
     */
    function addUncompletedQuest (diff, quest, profile) {
      const quests = teamData.uncompletedQuests[diff];

      if (!quests.hasOwnProperty(quest)) {
        quests[quest] = {
          count: 0,
          firstProfile: profile
        };
      }

      quests[quest].count++;
    }

    // eslint-disable-next-line prefer-const
    for (let profile of HordeSystem.allTeamProfiles) {
      const profileData = this.getOtherPlayerData(profile);

      if (!profileData) continue;

      // missing or invalid levels are treated as level 1
      const level = profileData.level || 1;

      teamData.avgLvl += level;
      teamData.lowestLvl = Math.min(teamData.lowestLvl, level);

      const hordeInfo = profileData.hordeInfo
        ? JSON.parse(profileData.hordeInfo)
        : null;

      for (let diff = 0; diff <= 2; diff += 1) {
        const difficultyData = hordeInfo && hordeInfo.hasOwnProperty(diff)
          ? hordeInfo[diff]
          : null;

        for (let quest = 1; quest <= lastQuest; quest += 1) {
          if (ignoredQuests.indexOf(quest) !== -1) continue;

          // Missing Horde data means all quests are considered uncompleted.
          // Missing individual quest entries are ignored.
          const isUncompleted = !hordeInfo
            || (difficultyData && difficultyData.hasOwnProperty(quest) && difficultyData[quest] === 0);

          if (isUncompleted) {
            addUncompletedQuest(diff, quest, profile);
          }
        }
      }
    }

    teamData.avgLvl = Math.round(teamData.avgLvl / HordeSystem.teamSize);

    return teamData;
  },

  getOtherPlayerData: function (profileName) {
    const profileFile = "data/" + profileName + ".json";

    if (!FileTools.exists(profileFile)) {
      throw new Error("Did not find for leader election: " + profileFile);
    }

    const string = Misc.fileAction(profileFile, 0);

    return JSON.parse(string);
  },

  getTeamLevels: function () {
    const teamLevels = [];

    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      const profileData = this.getOtherPlayerData(HordeSystem.allTeamProfiles[i]);
      let found = false;

      if (!!profileData) {
        if (!!profileData.level) {
          teamLevels.push(profileData.level);
          found = true;
        }
      }

      if (!found) {
        teamLevels.push(1);
      }
    }

    return teamLevels;
  },

  getAverageLevel: function () {
    const teamLevels = this.getTeamLevels();
    const levelCount = teamLevels.length;
    let levelSum = 0;

    for (let i = 0; i < levelCount; i += 1) {
      levelSum += teamLevels[i];
    }

    return Math.round(levelSum / levelCount);
  },

  getLowestLevel: function () {
    const teamLevels = this.getTeamLevels();
    let lowestLevel = 100; // Todo: own level

    for (let i = 0; i < teamLevels.length; i += 1) {
      const level = teamLevels[i];

      if (level < lowestLevel) {
        lowestLevel = level;
      }
    }

    return lowestLevel;
  },

  profilesGearPickits: {},

  setupProfilesGearPickits: function () {
    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i += 1) {
      const profile = HordeSystem.allTeamProfiles[i];

      if (profile !== me.profile) {
        if (!!HordeSystem.team.profiles[profile]) {
          print("setup " + profile + " gear pickits");

          const build = HordeSystem.getBuild(
            HordeSystem.team.profiles[profile].build,
            HordeSystem.team.profiles[profile].className
          );

          this.profilesGearPickits[profile] = {
            checkList: [],
            checkListNoTier: [],
            stringArray: []
          };

          if (me.gametype === 0) {
            if (!!build.classicPickits) {
              for (let j = 0; j < build.classicPickits.length; j += 1) {
                this.parseProfilePickit(profile, "pickit/" + build.classicPickits[j], false);
              }
            }

          } else {
            if (!!build.xpacPickits) {
              for (let j = 0; j < build.xpacPickits.length; j += 1) {
                this.parseProfilePickit(profile, "pickit/" + build.xpacPickits[j], false);
              }
            }
          }
        }
      }
    }
  },

  parseProfilePickit: function (profile, filepath, notify) {
    if (!FileTools.exists(filepath)) {
      if (notify) {
        Misc.errorReport("ÿc1NIP file doesn't exist: ÿc0" + filepath);
      }

      return false;
    }

    const tick = getTickCount();
    const filename = filepath.substring(filepath.lastIndexOf("/") + 1, filepath.length);
    let nipfile;

    try {
      nipfile = File.open(filepath, 0);
    } catch (fileError) {
      if (notify) {
        Misc.errorReport("ÿc1Failed to load NIP: ÿc0" + filename);
      }
    }

    if (!nipfile) {
      return false;
    }

    const lines = nipfile.readAllLines();
    let entries = 0;
    let line;

    nipfile.close();

    for (let i = 0; i < lines.length; i += 1) {
      const info = {
        line: i + 1,
        file: filename,
        string: lines[i]
      };

      line = NTIP.ParseLineInt(lines[i], info);

      if (line) {
        entries += 1;
        this.profilesGearPickits[profile].checkList.push(line);

        if (!lines[i].toLowerCase().match("tier")) {
          this.profilesGearPickits[profile].checkListNoTier.push(line);
        } else {
          this.profilesGearPickits[profile].checkListNoTier.push([false, false]);
        }

        this.profilesGearPickits[profile].stringArray.push(info);
      }
    }

    if (notify) {
      print("ÿc4Loaded NIP: ÿc2" + filename + "ÿc4. Lines: ÿc2" + lines.length + "ÿc4. Valid entries: ÿc2" + entries + ". ÿc4Time: ÿc2" + (getTickCount() - tick) + " ms");
    }

    return true;
  }
};
