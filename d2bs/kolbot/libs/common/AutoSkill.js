/**
 * @filename  AutoSkill.js
 * @author    Original work by Nad42, edited by IMBA
 * @desc      Automatically allocate skill points and its pre-requisites if necessary
 */

var AutoSkill = new function () {
  this.skillBuildOrder = [];
  this.save = 0;

  /**
   * skillBuildOrder - array of skill points to spend in order
   * save - number of skill points that will not be spent and saved
   * 
   * skillBuildOrder Settings
   * Set skillBuildOrder in the array form: [[skill, count, satisfy], [skill, count, satisfy], ... [skill, count, satisfy]]
   * skill - skill id number (see /sdk/skills.txt)
   * count - maximum number of skill points to allocate for that skill
   * satisfy - boolean value to stop(true) or continue(false) further allocation until count is met. Defaults to true if not specified.
   * 
   * @example
   * skillBuildOrder = [
   *   [37, 1, true], [42, 1, true], [54, 1, true], // Warmth, Static Field, Teleport
   *   [59, 1, false], [55, 7, true], [45, 13, true], // Blizzard, Glacial Spike, Ice Blast
   *   [59, 7, false], [65, 1, true], // Blizzard, Cold Mastery
   *   [59, 20, false], [65, 20, true], // Max Blizzard, Max Cold Mastery
   *   [55, 20, true], [45, 20, true], // Max Glacial Spike, Max Ice Blast
   * ];
   */

  this.needPreReq = function (skillid) { // A function to return false if have all prereqs or a skill if not
    for (let t = 183; t >= 181; t -= 1) { // A loop to go through each reqskill
      const preReq = (getBaseStat("skills", skillid, t)); // Check ReqSkills

      if (preReq > 0 && preReq < 356 && !me.getSkill(preReq, 0)) {
        return preReq;
      }
    }

    return false;
  };

  this.skillCheck = function (skillid, count) {
    if (me.getSkill(skillid, 0) <= me.charlvl - getBaseStat("skills", skillid, 176) && me.getSkill(skillid, 0) < count) {
      return true;
    }

    return false;
  };

  this.skillToAdd = function (inputArray) {
    for (let i = 0; i < inputArray.length; i += 1) {
      // Limit maximum allocation count to 20
      if (inputArray[i][1] > 20) {
        print("[ÿc7AutoSkill.jsÿc0] Skill build index " + i + " has allocation count of " + inputArray[i][1] + " and it will be limited to 20");
        inputArray[i][1] = 20;
      }

      // Set satisfy condition as default if not specified
      if (inputArray[i][2] === undefined) inputArray[i][2] = true;

      // Check to see if skill count in previous array is satisfied
      if (i > 0
        && inputArray[i - 1][2]
        && (!me.getSkill(inputArray[i - 1][0], 0) ? 0 : me.getSkill(inputArray[i - 1][0], 0)) < inputArray[i - 1][1]
      ) {
        return false;
      }

      if (me.getSkill(inputArray[i][0], 0) && this.skillCheck(inputArray[i][0], inputArray[i][1])) {
        return inputArray[i][0];
      }

      let reqIn;
      let reqOut = this.needPreReq(inputArray[i][0]);

      if (!reqOut && this.skillCheck(inputArray[i][0], inputArray[i][1])) {
        return inputArray[i][0];
      }

      while (reqOut) {
        reqIn = reqOut;
        reqOut = this.needPreReq(reqIn);
      }

      if (this.skillCheck(reqIn, 1)) {
        return reqIn;
      }
    }

    return false;
  };

  this.allocate = function () {
    const tick = getTickCount();
    this.remaining = me.getStat(5);

    if (!getUIFlag(0x17)) {
      const addTo = this.skillToAdd(this.skillBuildOrder);

      if (addTo) {
        print("[ÿc7AutoSkill.jsÿc0] Using skill point in Skill ID: " + addTo);
        delay(100);
        useSkillPoint(addTo, 1);
      }
    }

    while (getTickCount() - tick < 1500 + 2 * me.ping) {
      if (this.remaining > me.getStat(5)) {
        return true;
      }

      delay(100);
    }

    return false;
  };

  this.remaining = 0;
  this.count = 0;

  this.init = function (skillBuildOrder, save = 0) {
    this.skillBuildOrder = skillBuildOrder;
    this.save = save;

    if (!this.skillBuildOrder || !this.skillBuildOrder.length) {
      print("[ÿc7AutoSkill.jsÿc0] No build array specified");

      return false;
    }

    while (me.getStat(5) > this.save) {
      this.allocate();
      delay(200 + me.ping); // may need longer delay under high ping

      // Break out of loop if we have skill points available but cannot allocate further due to unsatisfied skill
      if (me.getStat(5) === this.remaining) {
        this.count += 1;
      }
      
      if (this.count > 2) {
        break;
      }
    }

    //print("[ÿc7AutoSkill.jsÿc0] Finished allocating skill points");

    return true;
  };

  return true;
};
