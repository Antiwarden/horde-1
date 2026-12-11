/**
 * @filename  Sharing.js
 * @author    Adpist, Antiwarden
 * @desc      Sharing stuff between party
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

var Sharing = {
  goldAnswers: [],

  /**
   * Checks whether this profile has equal or higher gear priority than another profile.
   * @param {string} profile - Team profile to compare against.
   * @returns {boolean} Whether this profile has equal or higher priority.
   */
  hasGearPriority: function (profile) {
    const myPrio = HordeSystem.team.profiles[me.profile].gearPriority;
    const otherPrio = HordeSystem.team.profiles[profile].gearPriority;

    if (!myPrio && !!otherPrio) {
      return false;
    } else if (!!myPrio && !!otherPrio && otherPrio < myPrio) {
      return false;
    }

    return true;
  },

  /**
   * Parses and dispatches an incoming sharing command.
   * @param {string} nick - Profile that sent the command.
   * @param {string} msg - Serialized sharing command.
   * @returns {void}
   */
  onReceiveCommand: function (nick, msg) {
    const args = msg.split(" ");

    if (args.length < 2) {
      return;
    }

    switch (args[1]) {
    case "gold":
      args.length === 3 && this.onReceiveGoldCommand(nick, args[2]);
      
      break;
    case "gear":
      switch (args[2]) {
      case "have":
        if (args.length === 4) {
          const count = parseInt(args[3], 10);
          !isNaN(count) && this.onReceiveProfileGearCount(nick, count);
        }
        
        break;
      case "offer":
        if (args.length >= 6) {
          const tier = parseFloat(args[3]);
          const mercTier = parseFloat(args[4]);
          const lvlReq = parseInt(args[5], 10);

          if (!isNaN(tier) && !isNaN(mercTier) && !isNaN(lvlReq)) {
            this.onReceiveGearOffer(nick, tier, mercTier, lvlReq, args.slice(6).join(" "));
          }
        }
        
        break;
      case "result":
        args.length >= 3 && this.onReceiveGearResult(nick, args);

        break;
      case "pick":
        if (args.length === 3) {
          this.receiveItem(nick);
        } else if (args.length === 4 && args[3] === "done") {
          this.receivedPickDone = true;
        }
        
        break;
      }
      
      break;
    case "rune":
      switch (args[2]) {
      case "need":
      case "offer":
      case "drop":
        if (args.length < 4) break;
        if (args[2] === "drop" && args[3] === "done") {
          this.runeDropDone = true;
          break;
        }

        try {
          const json = JSON.parse(args.slice(3).join(" "));

          if (args[2] === "need") {
            this.onReceiveRuneNeedList(nick, json);
          } else if (args[2] === "offer") {
            this.onReceiveRuneOfferList(nick, json);
          } else {
            this.onReceiveRuneDropList(nick, json);
          }

        } catch (e) {
          print("[ÿc9Errorÿc0] Error while Sharing.onReceiveCommand(): " + e); // invalid JSON payload
        }
        
        break;
      case "pick":
        args.length === 4 && args[3] === "done" && (this.runePickDone = true);
        break;
      }
    
      break;
    }
  },

  /**
   * Records a profile's gold status and broadcasts this profile's status to the team.
   * @param {string} profile - Profile whose gold status was received.
   * @param {string} arg - Gold status, such as "need", "offer", or "good".
   * @returns {void}
   */
  onReceiveGoldCommand: function (profile, arg) {
    let found = false;

    for (let i = 0; i < this.goldAnswers.length; i++) {
      if (this.goldAnswers[i].profile === profile) {
        this.goldAnswers[i].cmd = arg;
        found = true;
      }
    }

    if (!found) {
      this.goldAnswers.push({ profile: profile, cmd: arg });
    }

    if (profile === me.profile) {
      Communication.sendToList(HordeSystem.allTeamProfiles, "sharing gold " + arg);
    }
  },

  /**
   * Gets the recorded gold status for a profile.
   * @param {string} profile - Team profile to look up.
   * @returns {string} The profile's gold status, or an empty string if none was recorded.
   */
  getProfileGoldStatus: function (profile) {
    for (let i = 0; i < this.goldAnswers.length; i++) {
      if (this.goldAnswers[i].profile === profile) {
        return this.goldAnswers[i].cmd;
      }
    }

    return "";
  },

  /**
   * Gets all profiles with a recorded gold status.
   * @param {string} cmd - Gold status to match.
   * @returns {string[]} Profiles with the requested status.
   */
  getProfilesForGoldCommand: function (cmd) {
    const profiles = [];

    for (let i = 0; i < this.goldAnswers.length; i++) {
      if (this.goldAnswers[i].cmd === cmd) {
        profiles.push(this.goldAnswers[i].profile);
      }
    }

    return profiles;
  },

  /**
   * Stashes carried gold, picks up offered gold, and reports this profile's status.
   * @returns {void}
   */
  receiveGold: function () {
    if (me.getStat(14)) {
      Town.openStash();

      gold(me.getStat(14), 3); // Stash my Gold to make sure I have room to pick more up.
      delay(me.ping + 50);

      me.cancel();
    }

    const goldPile = getUnit(4, 523, 3);

    if (goldPile) {
      Pickit.pickItem(goldPile);
    }

    delay(me.ping * 2 + 50);

    if (Role.isMediumGold()) {
      this.onReceiveGoldCommand(me.profile, "good");
    }
  },

  /**
   * Drops gold for team profiles that need it.
   * @returns {void}
   */
  giveGold: function () {
    const maxDropAmmount = me.charlvl * 1000; // The maximum ammount of Gold that can be dropped at once.
    let dropAmmount = (me.gold - (Config.LowGold * 2)) / 2; // Keep some Gold for myself.

    Town.openStash();
    gold(me.getStat(14), 3); // Stash my Gold.
    delay(me.ping + 50);

    // If dropAmmount is greater than maxDropAmmount, override it.
    dropAmmount = dropAmmount > maxDropAmmount ? maxDropAmmount : dropAmmount;
    // Handle residual Gold in Inventory screen (shouldn't ever be an issue, but let's be cautious).
    dropAmmount = dropAmmount + me.getStat(14) > maxDropAmmount ? maxDropAmmount - me.getStat(14) : dropAmmount;

    gold(Math.round(dropAmmount), 4); // Remove Gold from Stash (must be a round number).

    /*
    // Wait up to two seconds. SiC-666 TODO: Does this not wait long enough and lead to C/I sometimes?
    for (let i = 0 ; i < 50 ; i++) {
      delay(40);
      
      if (me.getStat(14)) { // Once Gold has moved to Inventory, exit loop.
        break;
      }
    } */

    delay(me.ping * 2 + 500);

    while (me.getStat(14) && this.getProfilesForGoldCommand("need").length > 0) {
      gold(me.getStat(14)); // Drop Gold
      delay(me.ping * 2 + 500);
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      HordeDebug.logScriptInfo("GoldSharing", me.profile + " dropped " + dropAmmount + " gold");
    }

    me.cancel();

    this.onReceiveGoldCommand(me.profile, "good");
  },

  /**
   * Coordinates gold sharing among the team.
   * @returns {void}
   */
  shareGold: function () {
    if (HordeSystem.teamSize === 1) {
      return;
    }

    const need = Role.isLowGold();
    const offer = Role.isHighGold();

    this.goldAnswers = [];

    if (!Party.waitSynchro("begin_gold")) {
      HordeDebug.logCriticalError("Sharing.js", "begin_gold synchro failed");
      quit();
    }

    if (need) {
      print("[ÿc9shareGoldÿc0] " + me.profile + " needs gold");
      this.onReceiveGoldCommand(me.profile, "need");
    } else if (offer) {
      this.onReceiveGoldCommand(me.profile, "offer");
    } else {
      this.onReceiveGoldCommand(me.profile, "good");
    }

    while (this.goldAnswers.length < HordeSystem.teamSize) {
      delay(50);
      Party.wholeTeamInGame();
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      for (let i = 0; i < this.goldAnswers.length; i++) {
        print("[ÿc8shareGoldÿc0] " + this.goldAnswers[i].profile + " " + this.goldAnswers[i].cmd + " gold");
      }
    }

    let notifiedStartSharing = false;

    if (this.getProfilesForGoldCommand("need").length > 0
      && this.getProfilesForGoldCommand("offer").length > 0
    ) {
      if (Role.isLeader && HordeSettings.Debug.Verbose.sharing && !notifiedStartSharing) {
        HordeDebug.logScriptInfo("Sharing.js", me.profile + " starts shareGold: Need " + this.getProfilesForGoldCommand("need").length + "; offer " + this.getProfilesForGoldCommand("offer").length);
        notifiedStartSharing = true;
      }

      Town.goToTown(Party.lowestAct);
      Town.move("stash");

      while (this.getProfilesForGoldCommand("need").length > 0
        && this.getProfilesForGoldCommand("offer").length > 0
      ) {
        if (this.getProfileGoldStatus(me.profile) === "need") {
          this.receiveGold();
        } else if (this.getProfileGoldStatus(me.profile) === "offer") {
          this.giveGold();
        } else {
          delay(50);
          Party.wholeTeamInGame();
        }
      }
    }

    let goldPile = getUnit(4, 523, 3);

    while (goldPile && me.gold < Config.LowGold * 2) {
      Pickit.pickItem(goldPile);
      delay(me.ping + 50);

      goldPile = getUnit(4, 523, 3);
    }

    Pickit.pickItems();
  },

  /**
   * Creates a town portal for a profile, subject to a per-profile cooldown.
   * @param {string} nick - Profile requesting the portal.
   * @returns {boolean} Whether a portal was made or is already available.
   * @throws {Error} If the portal could not be created.
   */
  giveTP: function (nick) {
    print("[ÿc5Sharing.jsÿc0] Giving TP");

    !this.nickList && (this.nickList = {});
    !this.nickList[nick] && (this.nickList[nick] = { timer: 0 });

    if (getTickCount() - this.nickList[nick].timer < 60000) {
      Communication.sendToList(HordeSystem.allTeamProfiles, "I can only make one Tp per minute :(");
      return false;
    }

    Communication.sendToList(HordeSystem.allTeamProfiles, "Here you go :)");

    if (me.area !== 120) {
      if (!Pather.makePortal()) {
        throw new Error("giveTP: Failed to make TP");
      }

      this.nickList[nick].timer = getTickCount();
    }

    return true;
  },

  /**
   * Announces the Battle Orders role to the team when applicable.
   * @returns {void}
   */
  announceSharingSequence: function () {
    if (Role.boChar && me.charlvl >= 24) { // Announce Battle Orders
      Communication.sendToList(HordeSystem.allTeamProfiles, "bo");
    }
  },

  // Gear sharing
  gearAnswers: {},
  offeredGearAnswers: {},
  offerSelfResult: {},
  sharableGear: [],
  offeredGearHistory: [],
  fieldSharing: false,
  receivedPickDone: false,

  /**
   * Resets the transient state used during gear sharing.
   * @returns {void}
   */
  clearGearSharingData: function () {
    this.gearAnswers = {};
    this.offeredGearAnswers = {};
    this.offerSelfResult = {};
    this.sharableGear = [];
    this.fieldSharing = false;
    this.receivedPickDone = false;
  },

  /**
   * Records a profile's shareable gear count and broadcasts this profile's count.
   * @param {string} profile - Profile whose gear count was received.
   * @param {number} gearCount - Number of items the profile can share.
   * @returns {void}
   */
  onReceiveProfileGearCount: function (profile, gearCount) {
    if (!!this.gearAnswers[profile]) {
      this.gearAnswers[profile].count = gearCount;
      this.gearAnswers[profile].status = gearCount > 0 ? "offer" : "done";
    } else {
      this.gearAnswers[profile] = { count: gearCount, status: gearCount > 0 ? "offer" : "done" };
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] Received " + profile + " gear sharing"
        + " - status: " + this.gearAnswers[profile].status
        + " - Items: " + this.gearAnswers[profile].count
      );
    }

    if (profile === me.profile) {
      Communication.sendToList(HordeSystem.allTeamProfiles, "sharing gear have " + gearCount);
    }
  },

  /**
   * Evaluates a received item offer and sends the result to the offering profile.
   * @param {string} nick - Profile that offered the item.
   * @param {number} tier - Recipient's character tier for the item.
   * @param {number} mercTier - Recipient's mercenary tier for the item.
   * @param {number} lvlReq - Item level requirement.
   * @param {string} json - Serialized item data.
   * @returns {void}
   */
  onReceiveGearOffer: function (nick, tier, mercTier, lvlReq, json) {
    const sentItem = JSON.parse(json);
    let resultStr = "";

    if (Item.autoEquipCheckTier(sentItem, lvlReq, tier)) {
      resultStr += "1 tier " + tier;
    } else if (Item.autoEquipCheckMercTier(sentItem, lvlReq, mercTier)) {
      resultStr += "1 merctier " + mercTier;
    } else {
      resultStr += "0";
    }

    Communication.sendToProfile(nick, "sharing gear result " + resultStr);

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] Sending gear result for " + sentItem.name + " to " + nick + ": " + resultStr);
    }
  },

  /**
   * Stores a received response to an item offer.
   * @param {string} nick - Profile that responded.
   * @param {string[]} args - Parsed sharing command arguments.
   * @returns {void}
   */
  onReceiveGearResult: function (nick, args) {
    if (args.length === 6) {
      this.offeredGearAnswers[nick] = { result: parseInt(args[3]), type: args[4], tier: parseInt(args[5]) };
    } else if (args.length === 4) {
      this.offeredGearAnswers[nick] = { result: parseInt(args[3]) };
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("Received gear result from " + nick + ": " + JSON.stringify(this.offeredGearAnswers[nick]));
    }
  },

  /**
   * Checks whether every team profile has reported its gear count.
   * @returns {boolean} Whether all profile gear counts have been received.
   */
  hasReceivedAllProfilesGear: function () {
    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      if (!this.gearAnswers[HordeSystem.allTeamProfiles[i]]) return false;
    }

    return true;
  },

  /**
   * Selects the unfinished profile with the highest gear priority to share next.
   * @returns {string|boolean} The selected profile, or false if none needs to share.
   */
  getSharingProfile: function () {
    let lowestPrioProfile = false;
    let lowestPrio = 100;

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] getSharingProfile: leader=" + HordeSystem.leaderProfile);
    }

    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      const profile = HordeSystem.allTeamProfiles[i];
      const priority = HordeSystem.team.profiles[profile].gearPriority;

      if (HordeSettings.Debug.Verbose.sharing) {
        print("[ÿc5Sharing.jsÿc0] getSharingProfile: candidate=" + profile
          + ", priority=" + priority
          + ", status=" + this.gearAnswers[profile].status
          + (profile === HordeSystem.leaderProfile ? " (leader)" : ""));
      }

      // skip profiles that are done or have no gear priority
      if (this.gearAnswers[profile].status === "done" || !priority) {
        continue;
      }

      // skip profiles with a numerically larger priority value
      if (priority > lowestPrio) {
        continue;
      }

      // keep the first profile on a tie unless this candidate is the leader
      if (priority === lowestPrio && profile !== HordeSystem.leaderProfile) {
        continue;
      }

      lowestPrio = priority;
      lowestPrioProfile = profile;
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] getSharingProfile: selected=" + (lowestPrioProfile || "none"));
    }

    return lowestPrioProfile;
  },

  /**
   * Gets profiles with a higher gear priority than the current profile.
   * @returns {string[]} Higher-priority team profiles.
   */
  getHigherPriorityProfiles: function () {
    const myPriority = HordeSystem.team.profiles[me.profile].gearPriority;
    const targetProfiles = [];

    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      const profile = HordeSystem.allTeamProfiles[i];

      if (profile !== me.profile) {
        if (HordeSystem.team.profiles[profile].gearPriority < myPriority) {
          targetProfiles.push(profile);
        }
      }
    }

    return targetProfiles;
  },

  /**
   * Checks whether all target profiles have responded to an item offer.
   * @param {string[]} profiles - Profiles that received the offer.
   * @returns {boolean} Whether all target profiles have responded.
   */
  hasReceivedAllGearAnswers: function (profiles) {
    for (let i = 0; i < profiles.length; i++) {
      const profile = profiles[i];

      if (profile !== me.profile) {
        if (!this.offeredGearAnswers[profile]) {
          return false;
        }
      }
    }

    return true;
  },

  /**
   * Selects the highest-priority eligible recipient for an offered item.
   * @param {string[]} profiles - Profiles considered for the item.
   * @param {Object} myResult - This profile's item evaluation result.
   * @returns {string|boolean} The winning profile, or false if no profile needs the item.
   */
  getOfferWinner: function (profiles, myResult) {
    let winnerProfile = false;
    let highestPrio = 100000;

    for (let i = 0; i < profiles.length; i++) {
      const profile = profiles[i];

      // only teammates can receive the offer
      if (profile === me.profile) {
        continue;
      }

      const priority = HordeSystem.team.profiles[profile].gearPriority;

      if (HordeSettings.Debug.Verbose.sharing) {
        print("[DEBUG] getOfferWinner: candidate=" + profile
          + ", priority=" + priority
          + (profile === HordeSystem.leaderProfile ? " (leader)" : " (follower)")
        );
      }

      // skip profiles with a numerically larger priority value
      if (priority > highestPrio) {
        continue;
      }

      const profileResult = this.offeredGearAnswers[profile];

      if (HordeSettings.Debug.Verbose.sharing) {
        print("[DEBUG] getOfferWinner: answer from " + profile
          + ", result=" + profileResult.result
          + ", type=" + (Object.prototype.hasOwnProperty.call(profileResult, "type") ? profileResult.type : "n/a")
        );
      }

      // skip profiles that do not need the item
      if (profileResult.result <= 0) {
        continue;
      }

      // keep character-tier gear when we need it for our character
      if (profileResult.result === 1
       && Object.prototype.hasOwnProperty.call(profileResult, "type")
       && profileResult.type === "merctier"
       && myResult.result === 1
       && !!myResult.tier
      ) {
        continue;
      }

      // on a tie, keep the current winner unless this candidate is the leader
      if (priority === highestPrio && winnerProfile) {
        if (profile !== HordeSystem.leaderProfile || winnerProfile === HordeSystem.leaderProfile) {
          continue;
        }
      }

      winnerProfile = profile;
      highestPrio = priority;
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] getOfferWinner: selected=" + (winnerProfile || "none"));
    }

    return winnerProfile;
  },

  /**
   * Sends an item offer to target profiles and waits for their responses.
   * @param {Object} item - Item being offered.
   * @param {string[]} targetProfiles - Profiles that should evaluate the item.
   * @returns {void}
   */
  offerItem: function (item, targetProfiles) {
    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] Offering " + Pickit.itemColor(item) + item.name.trim() + " (gid : " + item.gid + ")");
    }

    for (let i = 0; i < targetProfiles.length; i++) {
      const profile = targetProfiles[i];

      if (profile !== me.profile) {
        const tier = NTIP.GetTierEx(item, "Tier", TeamData.profilesGearPickits[profile].checkList);
        const mercTier = NTIP.GetTierEx(item, "MercTier", TeamData.profilesGearPickits[profile].checkList);

        if (HordeSettings.Debug.Verbose.sharing) {
          print("[ÿc5Sharing.jsÿc0] :: Sending " + Pickit.itemColor(item) + item.name.trim() + " to " + profile + " (tier: " + tier + " - merc tier: " + mercTier + ")");
        }

        const convertedItem = JSON.parse(JSON.stringify(item));

        convertedItem.dexreq = item.dexreq;
        convertedItem.strreq = item.strreq;

        Communication.sendToProfile(targetProfiles[i], "sharing gear offer " + tier + " " + mercTier + " " + item.getStat(92) + " " + JSON.stringify(convertedItem));
      }
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] :: Waiting all gear answers for " + Pickit.itemColor(item) + item.name.trim() + " (gid: " + item.gid + ")");
    }

    while (!this.hasReceivedAllGearAnswers(targetProfiles)) {
      delay(50);
      Party.wholeTeamInGame();
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] :: Received all gear answers for " + Pickit.itemColor(item) + item.name.trim() + " (gid : " + item.gid + ")");
    }
  },

  /**
   * Drops an item for a profile and waits for confirmation that it was picked up.
   * @param {string} profile - Profile receiving the item.
   * @param {Object} item - Item to give.
   * @returns {void}
   */
  giveItem: function (profile, item) {
    if (HordeSettings.Debug.Verbose.sharing) {
      HordeDebug.logScriptInfo("Sharing.js", "Dropping " + item.name + " for " + profile);
    }

    this.receivedPickDone = false;

    Town.goToTown(Party.lowestAct);
    Town.move("stash");
    item.drop();
    delay(me.ping * 2 + 250);

    Communication.sendToProfile(profile, "sharing gear pick");

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] :: Wait receive pick done");
    }

    while (!this.receivedPickDone) {
      delay(50);
      Party.wholeTeamInGame();
    }

    this.receivedPickDone = false;

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] :: Received pick done");
    }
  },

  /**
   * Picks up an offered item, updates gear-sharing state, and notifies the sender.
   * @param {string} profile - Profile that sent the item.
   * @returns {void}
   */
  receiveItem: function (profile) {
    if (HordeSettings.Debug.Verbose.sharing) {
      HordeDebug.logScriptInfo("Sharing.js", "Picking item from " + profile);
    }

    Town.goToTown(Party.lowestAct);
    Town.move("stash");
    delay(me.ping * 2 + 250);

    Pickit.pickItems();
    delay(me.ping + 50);

    Item.autoEquip();
    Item.autoEquipMerc();
    delay(me.ping + 50);

    this.sharableGear = this.getGearToShare(this.fieldSharing);
    this.onReceiveProfileGearCount(me.profile, this.sharableGear.length);

    Communication.sendToProfile(profile, "sharing gear pick done");
  },

  /**
   * Checks whether an item has already been offered during this sharing session.
   * @param {Object} item - Item to check.
   * @returns {boolean} Whether the item is in the offer history.
   */
  isInOfferedGearHistory: function (item) {
    for (let i = 0; i < this.offeredGearHistory.length; i++) {
      if (item.gid === this.offeredGearHistory[i].gid && item.classid === this.offeredGearHistory[i].classid) {
        return true;
      }
    }

    return false;
  },

  /**
   * Evaluates whether gear sharing is enabled in the team configuration.
   * @returns {boolean} Whether gear sharing is enabled.
   */
  isGearSharingEnabled: function () {
    return eval(HordeSystem.team.enableGearSharing);
  },

  /**
   * Coordinates gear offers, recipient selection, and item transfers for the team.
   * @param {boolean} [fieldSharing=false] - Whether to share only currently equipped items.
   * @returns {void}
   */
  shareGear: function (fieldSharing) {
    if (HordeSystem.teamSize === 1 || !this.isGearSharingEnabled()) {
      return;
    }

    fieldSharing = fieldSharing === undefined ? false : fieldSharing;

    this.clearGearSharingData();
    this.fieldSharing = fieldSharing;

    Pickit.pickItems();

    if (!Party.waitSynchro("begin_gear")) {
      HordeDebug.logCriticalError("Sharing.js", "begin_gear synchro failed");
      quit();
    }

    print("[ÿc2Start shareGearÿc0] ::");
    const start = getTickCount();

    this.sharableGear = this.getGearToShare(fieldSharing);
    this.onReceiveProfileGearCount(me.profile, this.sharableGear.length);

    // wait all answers
    while (!this.hasReceivedAllProfilesGear()) {
      delay(50);
      Party.wholeTeamInGame();
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc8shareGearÿc0] :: Received all profiles' gear offers");
    }

    let sharingProfile = this.getSharingProfile();
    const startedSharing = !!sharingProfile;

    if (!startedSharing && HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc8shareGearÿc0] No gear to share");
    }

    while (sharingProfile) {
      if (sharingProfile !== me.profile) {
        if (HordeSettings.Debug.Verbose.sharing) {
          print("[ÿc8shareGearÿc0] Waiting for " + sharingProfile + " to offer items...");
        }

        while (this.gearAnswers[sharingProfile].status !== "done") {
          delay(50);
          Party.wholeTeamInGame();
        }

        sharingProfile = this.getSharingProfile();
        continue;
      }

      if (HordeSettings.Debug.Verbose.sharing) {
        print("[ÿc2shareGearÿc0] :: Offering " + this.sharableGear.length + " items");
      }

      for (let i = 0; i < this.sharableGear.length; i++) {
        const itemToShare = this.sharableGear[i];
        const checkResult = Pickit.checkItem(itemToShare);

        const targetProfiles = checkResult.result === 1 && (!!checkResult.tier || !!checkResult.merctier)
          ? this.getHigherPriorityProfiles()
          : HordeSystem.allTeamProfiles;

        this.offeredGearAnswers = {};
        this.offerItem(itemToShare, targetProfiles);

        const winner = this.getOfferWinner(targetProfiles, checkResult);

        if (winner && itemToShare.location === 7 && Storage.Inventory.CanFit(itemToShare)) {
          Storage.Inventory.MoveTo(itemToShare);
        }

        if (winner) {
          print("[ÿc2shareGearÿc0] :: ÿc4" + winner + "ÿc0 needs " + Pickit.itemColor(itemToShare) + itemToShare.name.trim());
          this.giveItem(winner, itemToShare);
        } else {
          print("[ÿc8shareGearÿc0] :: Nobody needs " + Pickit.itemColor(itemToShare) + itemToShare.name.trim());
        }

        Pickit.pickItems();

        this.offeredGearHistory.push({
          gid: itemToShare.gid,
          classid: itemToShare.classid
        });
      }

      delay(me.ping + 50);

      Item.autoEquip();
      Item.autoEquipMerc();
      delay(me.ping + 50);

      this.sharableGear = this.getGearToShare(fieldSharing);
      this.onReceiveProfileGearCount(me.profile, this.sharableGear.length);

      if (this.sharableGear.length === 0) {
        if (HordeSettings.Debug.Verbose.sharing) {
          print("[ÿc1shareGearÿc0] Finished offering gear");
        }

        sharingProfile = this.getSharingProfile();
        
      } else if (HordeSettings.Debug.Verbose.sharing) {
        print("[ÿc2shareGearÿc0] Still have " + this.sharableGear.length + " items to offer");
      }
    }

    if (startedSharing && HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc2shareGearÿc0] All offers processed");
    }

    print("[ÿc1End shareGearÿc0] ::  ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - start) / 1000).toFixed(2) + "s");
    this.clearGearSharingData();

    Pickit.pickItems();
  },

  /**
   * Collects eligible equipped or stored items that can be shared.
   * @param {boolean} fieldSharing - Whether to include only equipped items.
   * @returns {Object[]} Items eligible for sharing.
   */
  getGearToShare: function (fieldSharing) {
    const locationsToCheck = fieldSharing ? [3] : [3, 7];
    const itemTypesToShare = [
      2, // Shields
      3, // Armors
      10, // Rings
      12, // Amulets
      //13, // Charms
      15, // Boots
      16, // Gloves
      19, // Belts
      24, // Scepters
      25, // Wands
      26, // Staffs
      27, // Bows
      28, // Axes
      29, // Clubs
      30, // Swords
      31, // Hammers
      32, // Knifes
      33, // Spears
      34, // Polearms
      35, // Crossbows
      36, // Maces
      37, // Helms
      42, // Throwing Knives
      43, // Throwing Axes
      44, // Javelins
      45, // Weapons
      46, // Melee Weapons
      47, // Missile Weapons
      48, // Thrown Weapons
      49, // Combo Weapons
      50, // Any Armor
      51, // Any Shield
      55, // Staves and Rods
      59, // Class specific
      60, // Amazon only
      61, // Barbarian only
      62, // Necromancer only
      63, // Paladin only
      64, // Sorceress only
      65, // Assassin only
      66, // Druid only
      68, // Orbs
      69, // Voodoo Heads
      70, // Auric Shields
      71, // Primal Helms
      72, // Pelt
      73, // Cloak
      75, // Circlets
      //82, // Small Charm
      //83, // Medium Charm
      //84, // Large Charm
      85, // Amazon Bows
      86, // Amazon Spears
      87, // Amazon Javelins
      88 // Assassin Claws
    ];

    const sharableItems = [];
    const item = me.getItem();

    do {
      if (locationsToCheck.indexOf(item.location) === -1
        || itemTypesToShare.indexOf(item.itemType) === -1
        || this.isInOfferedGearHistory(item)
      ) {
        continue;
      }

      const pickResult = Pickit.checkItem(item);

      if (pickResult.result !== 0 && pickResult.result !== 1) {
        continue;
      }

      if (HordeSettings.Debug.Verbose.sharing) {
        print("[ÿc5Sharing.jsÿc0] Can share " + Pickit.itemColor(item) + item.name.trim() + " (gid: " + item.gid + " - result: " + pickResult.result + " - line: " + pickResult.line);
      }

      sharableItems.push(copyUnit(item));
    } while (item.getNext());

    return sharableItems;
  },

  runeNeeds: {},
  runeOffers: {},
  runeDropDone: false,
  runePickDone: false,

  /**
   * Resets the transient state used during rune sharing.
   * @returns {void}
   */
  clearRuneSharingData: function () {
    this.runeNeeds = {};
    this.runeOffers = {};
    this.runeDropDone = false;
    this.runePickDone = false;
  },

  /**
   * Records a profile's rune needs and broadcasts this profile's needs to the team.
   * @param {string} profile - Profile whose rune needs were received.
   * @param {number[]} runes - Rune and crafting ingredient class IDs needed.
   * @returns {void}
   */
  onReceiveRuneNeedList: function (profile, runes) {
    this.runeNeeds[profile] = {
      runes: runes,
      status: runes.length > 0 ? "need" : "done"
    };

    if (profile === me.profile) {
      if (HordeSettings.Debug.Verbose.sharing) {
        print("[ÿc5Sharing.jsÿc0] Sending need " + JSON.stringify(runes));
      }

      Communication.sendToList(HordeSystem.allTeamProfiles, "sharing rune need " + JSON.stringify(runes));
    }
  },

  /**
   * Records the runes a profile has offered.
   * @param {string} profile - Profile that sent the offer list.
   * @param {number[]} runes - Offered rune class IDs.
   * @returns {void}
   */
  onReceiveRuneOfferList: function (profile, runes) {
    this.runeOffers[profile] = runes;
  },

  /**
   * Handles a request for this profile to drop runes for another profile.
   * @param {string} profile - Profile requesting the runes.
   * @param {number[]} runes - Rune class IDs to drop.
   * @returns {void}
   */
  onReceiveRuneDropList: function (profile, runes) {
    this.dropRune(profile, runes);
  },

  /**
   * Evaluates whether rune sharing is enabled, falling back to gear-sharing settings.
   * @returns {boolean} Whether rune sharing is enabled.
   */
  isRuneSharingEnabled: function () {
    if (HordeSystem.team.enableRuneSharing !== undefined) {
      return eval(HordeSystem.team.enableRuneSharing);
    }

    return this.isGearSharingEnabled(); // Fallback on gear sharing activation
  },

  /**
   * Checks whether every team profile has reported its rune needs.
   * @returns {boolean} Whether all rune need lists have been received.
   */
  hasReceivedAllProfilesNeedList: function () {
    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      if (!this.runeNeeds[HordeSystem.allTeamProfiles[i]]) {
        return false;
      }
    }

    return true;
  },

  /**
   * Checks whether every other team profile has sent its rune offer list.
   * @returns {boolean} Whether all required offer lists have been received.
   */
  hasReceivedAllProfilesOfferList: function () {
    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      if (HordeSystem.allTeamProfiles[i] !== me.profile) {
        if (!this.runeOffers[HordeSystem.allTeamProfiles[i]]) {
          return false;
        }
      }
    }

    return true;
  },

  /**
   * Selects the unfinished profile with the highest gear priority to receive runes.
   * @returns {string|boolean} The selected profile, or false if no profile needs runes.
   */
  getRuneRequestProfile: function () {
    let lowestPrioProfile = false;
    let lowestPrio = 100;

    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      const profile = HordeSystem.allTeamProfiles[i];
      const priority = HordeSystem.team.profiles[profile].gearPriority;

      if (this.runeNeeds[profile].status === "done" || !priority || priority >= lowestPrio) {
        continue;
      }

      lowestPrio = priority;
      lowestPrioProfile = profile;
    }

    return lowestPrioProfile;
  },

  /**
   * Gets requested runes currently held by this profile and available to offer.
   * @param {string} requestProfile - Profile requesting the runes.
   * @param {number[]} needList - Requested rune class IDs.
   * @returns {number[]} Available requested rune class IDs.
   */
  getOfferList: function (requestProfile, needList) {
    const offerList = [];
    const item = me.getItem();

    if (!!item) {
      do {
        if ([3, 7].indexOf(item.location) !== -1
          && (!AutoMule.isIngredient(item) || !this.hasGearPriority(requestProfile))
        ) {
          const runeListIndex = needList.indexOf(item.classid);
          runeListIndex !== -1 && offerList.push(item.classid);
        }
      } while (item.getNext());
    }

    return offerList;
  },

  /**
   * Filters received rune offers against crafting needs and requests eligible drops.
   * @returns {void}
   */
  processOfferList: function () {
    const keyNeeds = Role.uberChar ? Role.getKeysNeeds() : false;

    for (let i = 0; i < HordeSystem.allTeamProfiles.length; i++) {
      const profile = HordeSystem.allTeamProfiles[i];

      if (profile != me.profile) {
        const requestedRunes = [];

        if (this.runeOffers[profile].length > 0) {
          for (let j = 0; j < this.runeOffers[profile].length; j++) {

            // Accept runewords ingredient
            if (Runewords.needList.indexOf(this.runeOffers[profile][j]) !== -1) {
              requestedRunes.push(this.runeOffers[profile][j]);
              // Accept cubing ingredients
            } else if (this.isInCubingNeedlist(this.runeOffers[profile][j])) {
              requestedRunes.push(this.runeOffers[profile][j]);
              // Accept keys
            } else if (Role.uberChar && [647, 648, 649].indexOf(this.runeOffers[profile][j]) !== -1) {
              switch (this.runeOffers[profile][j]) {
              case 647:
                if (keyNeeds.terror > 0) {
                  keyNeeds.terror--;
                  requestedRunes.push(647);
                }

                break;
              case 648:
                if (keyNeeds.hate > 0) {
                  keyNeeds.hate--;
                  requestedRunes.push(648);
                }

                break;
              case 649:
                if (keyNeeds.dest > 0) {
                  keyNeeds.dest--;
                  requestedRunes.push(649);
                }

                break;
              }
            }
          }
        }

        if (requestedRunes.length > 0) {
          this.requestDropRune(profile, requestedRunes);
        }
      }
    }

    this.onReceiveRuneNeedList(me.profile, []);
  },

  /**
   * Requests that a profile drop runes, then picks them up and confirms completion.
   * @param {string} profile - Profile holding the requested runes.
   * @param {number[]} runeList - Rune class IDs to request.
   * @returns {void}
   */
  requestDropRune: function (profile, runeList) {
    if (HordeSettings.Debug.Verbose.sharing) {
      HordeDebug.logScriptInfo("Sharing.js", "Requesting " + profile + " to drop " + JSON.stringify(runeList));
    }

    this.runeDropDone = false;

    Communication.sendToProfile(profile, "sharing rune drop " + JSON.stringify(runeList));

    Town.goToTown(Party.lowestAct);
    Town.move("stash");

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] Waiting " + profile + " to drop " + runeList.length + " runes");
    }

    while (!this.runeDropDone) {
      delay(50);
      Party.wholeTeamInGame();
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] Picking runes from " + profile);
    }

    delay(me.ping + 50);
    Pickit.pickItems();

    Communication.sendToProfile(profile, "sharing rune pick done");
  },

  /**
   * Drops the requested runes and waits for the recipient to pick them up.
   * @param {string} profile - Profile receiving the runes.
   * @param {number[]} runeList - Rune class IDs to drop.
   * @returns {void}
   */
  dropRune: function (profile, runeList) {
    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc5Sharing.jsÿc0] Dropping " + JSON.stringify(runeList) + " for " + profile);
    }

    Town.goToTown(Party.lowestAct);
    Town.move("stash");

    const itemsToDrop = [];
    const item = me.getItem();

    do {
      if ([3, 7].indexOf(item.location) !== -1) {
        const runeListIndex = runeList.indexOf(item.classid);

        if (runeListIndex !== -1) {
          itemsToDrop.push(copyUnit(item));
          runeList.splice(runeListIndex, 1);
        }
      }
    } while (item.getNext());

    for (let i = 0; i < itemsToDrop.length; i++) {
      if (HordeSettings.Debug.Verbose.sharing) {
        HordeDebug.logScriptInfo("Sharing.js", "Dropping " + itemsToDrop[i].name + " for " + profile);
      }

      itemsToDrop[i].drop();
    }

    delay(me.ping + 50);

    this.runePickDone = false;
    Communication.sendToProfile(profile, "sharing rune drop done");

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc4dropRuneÿc0] Waiting for " + profile + " to pick " + itemsToDrop.length + " runes");
    }

    while (!this.runePickDone) {
      delay(50);
      Party.wholeTeamInGame();
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc4dropRuneÿc0] Runes picked by " + profile);
    }

    delay(me.ping + 50);
    Pickit.pickItems();
  },

  /**
   * Checks whether a class ID is required by the cubing system.
   * @param {number} classid - Item class ID to check.
   * @returns {boolean} Whether the item is a required cubing ingredient.
   */
  isInCubingNeedlist: function (classid) {
    for (let i = 0; i < Cubing.neededIngredients.length; i++) {
      if (Cubing.neededIngredients[i].classid === classid) return true;
    }

    return false;
  },

  /**
   * Builds a unique list of runeword, cubing, and relevant key requirements.
   * @returns {number[]} Required item class IDs.
   */
  getCraftingNeedList: function () {
    const needList = [];

    for (let i = 0; i < Runewords.needList.length; i++) {
      if (needList.indexOf(Runewords.needList[i]) === -1) needList.push(Runewords.needList[i]);
    }

    for (let i = 0; i < Cubing.neededIngredients.length; i++) {
      const ingredientClassId = Cubing.neededIngredients[i].classid;

      if ((ingredientClassId >= 610 && ingredientClassId <= 642) // Runes
        || (ingredientClassId >= 557 && ingredientClassId <= 586) // Gems
        || (ingredientClassId >= 597 && ingredientClassId <= 601) // Skulls
      ) {
        if (needList.indexOf(ingredientClassId) === -1) {
          needList.push(ingredientClassId);
        }
      }
    }

    if (Role.uberChar) {
      const keyNeeds = Role.getKeysNeeds();
      keyNeeds.terror > 0 && needList.push(647);
      keyNeeds.hate > 0 && needList.push(648);
      keyNeeds.dest > 0 && needList.push(649);
    }

    return needList;
  },

  /**
   * Coordinates rune need collection, offer processing, and rune transfers.
   * @returns {void}
   */
  shareRunes: function () {
    if (HordeSystem.teamSize === 1 || !this.isRuneSharingEnabled()) {
      return;
    }

    this.clearRuneSharingData();

    if (!Party.waitSynchro("begin_runes")) {
      HordeDebug.logCriticalError("Sharing.js", "begin_runes synchro failed");
      quit();
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc2Start shareRunesÿc0] :: Start rune sharing");
    }

    this.onReceiveRuneNeedList(me.profile, this.getCraftingNeedList());

    while (!this.hasReceivedAllProfilesNeedList()) {
      delay(50);
      Party.wholeTeamInGame();
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc8shareRunesÿc0] Received all rune need lists");
    }

    let requestProfile = this.getRuneRequestProfile();

    if (requestProfile) {
      do {
        if (requestProfile === me.profile) {
          if (HordeSettings.Debug.Verbose.sharing) {
            print("[ÿc2shareRunesÿc0] Waiting offer list...");
          }
          
          while (!this.hasReceivedAllProfilesOfferList()) {
            delay(50);
            Party.wholeTeamInGame();
          }

          if (HordeSettings.Debug.Verbose.sharing) {
            print("[ÿc8shareRunesÿc0] Processing offer list...");
          }

          this.processOfferList();

        } else {
          if (HordeSettings.Debug.Verbose.sharing) {
            print("[ÿc2shareRunesÿc0] Sending offers to " + requestProfile);
          }

          Communication.sendToProfile(requestProfile, "sharing rune offer " + JSON.stringify(this.getOfferList(requestProfile, this.runeNeeds[requestProfile].runes)));

          if (HordeSettings.Debug.Verbose.sharing) {
            print("[ÿc8shareRunesÿc0] Waiting " + requestProfile + " to process need list...");
          }

          while (this.runeNeeds[requestProfile].status !== "done") {
            delay(50);
            Party.wholeTeamInGame();
          }
        }

        requestProfile = this.getRuneRequestProfile();
      } while (requestProfile);
    }

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc8shareRunesÿc0] Waiting for all profiles to finish rune sharing...");
    }

    Party.waitSynchro("end_rune");

    if (HordeSettings.Debug.Verbose.sharing) {
      print("[ÿc1End shareRunesÿc0] :: Rune sharing done");
    }

    this.clearRuneSharingData();

    Pickit.pickItems();
  }
};
