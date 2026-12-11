/**
 * @filename  trist.js
 * @author    Adpist
 * @desc      Clear tristram
 * @credits   Adpist, JeanMax/SiC-666/Dark-f, Alogwe, Imba, Kolton, Larryw, Noah, QQValpen, Sam, YGM
 */

function trist_requirements (mfRun) {
  if (!mfRun) {
    HordeDebug.logUserError("trist.js", "Not supported as mf run");
    return Sequencer.skip;
  }

  if (!me.getQuest(4, 0)) {
    HordeDebug.logUserError("trist.js", "Skipping sequence: Want to rescue Cain first");
    return Sequencer.skip; // actually, we don't need to complete the quest to access tristram
  }

  return Sequencer.ok;
}

function trist (mfRun) {
  print("ÿc2Starting script: ÿc9 :: Tristram");
  const tristStartTick = getTickCount();

  const wasTeleporting = Pather.teleport;
  Pather.teleport = false;

  Pather.useWaypoint(4);
  Party.waitForMembers();
  Precast.doPrecast(true);
  Buff.Bo();

  Pather.moveToPreset(me.area, 1, 737, 0, 0, true, true);

  try {
    Attack.clear(20, 0, getLocaleString(2872)); // Rakanishu
  } catch (e) {
    Attack.clear(25);
  }

  // Move back to Cairn Stones after clearing.
  Pather.moveToPreset(me.area, 1, 737, 0, 0, true, false);

  for (let i = 0; i < 5; i += 1) {
    if (Pather.usePortal(38)) {
      break;
    }

    delay(1000);
  }

  Party.waitForMembers();
  Precast.doPrecast(true);
  
  Buff.Bo();

  const xx = [25175, 25147, 25149, 25127, 25128, 25150, 25081, 25115];
  const yy = [5187, 5201, 5172, 5188, 5144, 5123, 5137, 5070];
  
  for (let coord = 0; coord < xx.length; coord += 1) {
    Pather.moveTo(xx[coord], yy[coord], 3, true);
    Party.secureWaitSynchro("clear_trist_" + coord);
  }

  Pather.teleport = wasTeleporting;

  Role.backToTown();
  
  print("ÿc7Tristram ÿc0Complete ÿc0- ÿc7Duration: ÿc0 " + ((getTickCount() - tristStartTick) / 1000).toFixed(2) + "s");
  return Sequencer.done;
}
