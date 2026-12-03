/**
 * @filename  MTeamSettings.js
 * @author    Adpist, M
 * @desc      8 Player example, fill out correct profile names account and character to use
 * @credits   Adpist, JeanMax / SiC-666 / Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

const HordeTeam = {
  profiles: {
    "sorc-001": {
      account: "account",
      role: "teleport",
      className: "sorceress",
      character: "character",
      build: "cold",
      runewordsProfile: "CasterRunewords",
      gearPriority: 1
    },
    "sorc-002": {
      account: "account",
      role: "follower",
      className: "sorceress",
      character: "character",
      build: "light",
      runewordsProfile: "CasterRunewords",
      gearPriority: 3
    },
    "asin-001": {
      account: "account",
      role: "follower",
      className: "assassin",
      character: "character",
      build: "leaftrapsin",
      runewordsProfile: "LeafCasterRunewords",
      gearPriority: 4
    },
    "barb-001": {
      account: "account",
      role: "bo",
      className: "barbarian",
      character: "character",
      build: "shoutingtank",
      runewordsProfile: "CasterRunewords",
      gearPriority: 7
    },
    "pala-001": {
      account: "account",
      role: "follower",
      character: "character",
      className: "paladin",
      build: "hammersalvation",
      runewordsProfile: "HammerRunewords",
      gearPriority: 2
    },
    "pala-002": {
      account: "account",
      role: "follower",
      className: "paladin",
      character: "character",
      build: "hammerconviction",
      runewordsProfile: "HammerRunewords",
      gearPriority: 2
    },
    "drui-001": {
      account: "account",
      role: "follower",
      className: "druid",
      character: "character",
      build: "leafelemental",
      runewordsProfile: "LeafCasterRunewords",
      gearPriority: 5
    },
    "necr-001": {
      account: "account",
      role: "follower",
      className: "necromancer",
      character: "character",
      build: "corpseresist",
      runewordsProfile: "CasterRunewords",
      gearPriority: 6
    }
  },

  /** Next difficulty */
  difficulties: {
    // Normal
    0: { stayIf: "TeamData.getLowestLevel() < 42", killBaalIf: "true" },
    // Nightmare
    1: { stayIf: "TeamData.getLowestLevel() < 75", killBaalIf: "true" },
    // Hell
    2: { killBaalIf: "true" }
  },

  /** Pickit settings @see \horde\d2bs\kolbot\pickit */
  commonPickits: [
    { pickit: "kolton.nip" },
    { pickit: "horde/pots.scrolls.nip" },
    { pickit: "horde/common.earlygame.weapon.nip", condition: "me.charlvl <= 18" },
    { pickit: "horde/merc.act1.normal.xpac.nip", condition: "me.diff == 0 && !me.getQuest(7,0)" }
  ],

  /** Team settings */
  ladder: true, // Is ladder team
  hardcore: false, // Is hardcore team
  expansion: true, // Is expansion team
  rushMode: false, // High level characters are rushing other characters
  sequencesProfile: "mTeamBuilder", // The sequence profile to use for this team - @see kolbot\libs\horde\settings\sequences
  enableGearSharing: "Party.hasReachedLevel(18)", // Enable gear sharing
  enableRuneSharing: "true", // Enable rune sharing
  enableAutoStats: "true", // Enable automatic allocation of status points (mandatory for leveling)
  enableAutoSkills: "true", // Enable automatic allocation of skill points (mandatory for leveling)
  enableAutoEquip: "true", // Enable automatic equipping of gear (mandatory for leveling)
  clearInventoryBeforeSharing: "Party.hasReachedLevel(90)", // Enable selling inventory stuff before sharing. Speeds up town chores but might be selling items not in pickit that would improve other characters stuff
  endgame: "Party.hasReachedLevel(90)", // Activates endgame sequences optimizations
  skipFirstBo: false, // Skip first game BO (in case the first sequence of the run already does the BO
  disableMercRebuy: true, // Disable merc rebuy to improve its level
  minGameTime: 220, // Minimum game time in seconds
  maxGameTime: 0, // Maximum game time in seconds
  quitList: true, // Quit when any team mate leave the game
  instantQuitList: false, // Set this to true if you want all bots to leave instantly when a quit is triggered (ex: quitList on chicken in hardcore)
  manualPlay: false, // Use manual teleporter/follower script on others
  debug: false // Debug mode
};
