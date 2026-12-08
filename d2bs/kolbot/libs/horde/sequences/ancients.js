/**
 * @filename  ancients.js
 * @author    Adpist
 * @desc      Complete anciens quest (no mf)
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 * @todo      see "WTF": handle hardcore + properly backup and restore the settings 
 */

function ancients_requirements (mfRun) {
  if (me.gametype !== 1) {
    HordeDebug.logUserError("ancients", "not supported as classic run");

    return Sequencer.stop; // Stop: Classic
  }

  if (!me.getQuest(28, 0)) {
    if (!mfRun) {
      HordeDebug.logUserError("ancients", "diablo is not dead");
    }

    return mfRun ? Sequencer.skip : Sequencer.stop; // Stop: Diablo isn't done
  }

  if (mfRun) {
    HordeDebug.logUserError("ancients", "not supported as mf run");
    return Sequencer.skip; // Skip: not supported
  }

  if (!mfRun && me.getQuest(39, 0)) {
    return Sequencer.skip; // Skip: quest is done
  }

  return Sequencer.ok;
}

function ancients (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Ancients");
  const ancientsStartTick = getTickCount();

  Party.wholeTeamInGame();
  Town.goToTown(5);

  if (Role.teleportingChar) {
    Travel.travel(9); // Get all act WPs if needed
  }

  Pather.teleport = true;

  if (Role.teleportingChar) {
    Pather.useWaypoint(118, true);
    Pather.moveToExit(120, false);
    Pather.makePortal();
  } else {
    Town.goToTown(5);
    Town.move("portalspot");

    while (!Pather.usePortal(118, null)) {
      delay(10000);
    }
  }

  Precast.doPrecast(true);
  Pather.teleport = true;

  try {
    Pather.moveToExit(120, true);
  } catch (e) {
    print(e);
  }

  if (me.area !== 120) {
    if (!me.inTown) {
      Town.goToTown();
    }

    Town.move("portalspot");
    delay(10000);

    while (!Pather.usePortal(118, null)) { // (118, !me.name) ??
      delay(1000);
    }

    try {
      Pather.moveToExit(120, true);
    } catch (e) {
      print(e);
    }
  }

  Pather.moveTo(10048, 12634, 5, Config.ClearType);
  Party.wholeTeamInGame();
  Buff.Bo();

  // Backup config
  const oldLifeChicken = Config.LifeChicken;
  const oldTownHP = Config.TownHP;
  const oldManaChicken = Config.ManaChicken;
  const oldMercChicken = Config.MercChicken;
  const oldTownMP = Config.TownMP;
  const oldTownCheck = Config.TownCheck;
  const oldMercWatch = Config.MercWatch;

  if (!me.playertype) { // Don't remove chicken in hardcore
    Config.LifeChicken = 0; // Exit game if life is less or equal to designated percent.
  }

  Config.TownHP = 0; // Go to town if life is under designated percent.
  Config.ManaChicken = 0; // Exit game if mana is less or equal to designated percent.
  Config.MercChicken = 0; // Exit game if merc's life is less or equal to designated percent.
  Config.TownMP = 0; // Go to town if mana is under designated percent.
  Config.TownCheck = false; // Go to town if out of potions
  Config.MercWatch = false; // Don't revive merc during battle.

  Pather.teleport = true;

  const altar = getUnit(2, 546);

  for (let time = 0; time < 80; time += 1) {
    if (Party.allPlayersInArea() || Communication.Questing.waitAncients === 1) {
      break;
    }

    delay(1000);
  }

  if (!Party.waitSynchro("ancient_ready", 60000) || !Party.allPlayersInArea()) {
    print("Everyone isn't at ancients");
    quit();
  }

  if (altar && Role.teleportingChar) {
    Pather.moveToUnit(altar);

    Communication.sendToList(HordeSystem.allTeamProfiles, "WaitMe");
    delay(500 + me.ping * 3);

    clickMap(0, 0, altar);
    delay(100 + me.ping * 2);

    me.cancel();

    while (!getUnit(1, 542)) {
      delay(250);
      me.cancel();
    }
  }

  while (true) {
    Attack.clear(60);
    delay(3000);

    me.cancel();

    sendPacket(1, 0x40); // Fresh quest state

    if (me.getQuest(39, 0)) {
      break;
    } else if (Role.teleportingChar) {
      if (!getUnit(1, 540) && !getUnit(1, 541) && !getUnit(1, 542)) {
        delay(1000);
        Party.waitForMembers();

        Pather.moveToUnit(altar);
        delay(500 + me.ping * 3);

        clickMap(0, 0, altar);
        delay(100 + me.ping * 2);

        me.cancel();
      }
    }
  }

  Travel.clearToExit(120, 128, true);

  // Restore config
  Config.LifeChicken = oldLifeChicken;
  Config.TownHP = oldTownHP;
  Config.ManaChicken = oldManaChicken;
  Config.MercChicken = oldMercChicken;
  Config.TownMP = oldTownMP;
  Config.TownCheck = oldTownCheck;
  Config.MercWatch = oldMercWatch;

  if (Role.teleportingChar) {
    Travel.clearToExit(128, 129, false);
    Pather.getWP(129, false);
  }

  Role.backToTown();
  Party.wholeTeamInGame();

  print("ÿc7Ancients ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - ancientsStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
