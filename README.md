# horde-1

**horde-1** is a four-character Diablo II team configuration based on [Adpist](https://github.com/Adpist/)'s [Horde](https://github.com/Adpist/horde).

Its goal is to complete the game with a coordinated team and defeat Baal on Hell difficulty in under 40 hours.

### Team Composition

The setup consists of four characters, each assigned a specific build and role:

| Character | Build | Horde Role |
|---|---|---|
| Sorceress | Meteorb | Teleporter |
| Paladin | Hammerdin | Follower |
| Druid | Wind | Follower |
| Barbarian | Whirlwind / BO | Battle Orders |

The team configuration is stored in [Reset.js](https://github.com/Antiwarden/horde-1/blob/main/d2bs/kolbot/libs/horde/settings/teams/Reset.js).

---

## Table of Contents
* [About Horde](#about-horde)
* [Dependencies](#dependencies)
* [Getting Started](#getting-started)
    * [Install Dependencies](#step-1-install-dependencies)
    * [Configure Character Files](#step-2-configure-character-files)
    * [Configure the Team](#step-3-configure-the-team)
    * [Configure Profiles and CD-Keys](#step-4-configure-profiles-and-cd-keys)
    * [Prepare Your Characters](#step-5-prepare-your-characters)
* [FAQ](#faq)
    * [Multiple Classes Assigned to the Same Profile](#multiple-classes-assigned-to-the-same-profile)
    * [Reusing the Same Builds Multiple Times](#reusing-the-same-builds-multiple-times)
* [Usage and Safety](#usage-and-safety)

---

## About Horde

Horde is a team-oriented automation framework originally created by [Adpist](https://github.com/Adpist/) and built on top of [Kolbot](https://github.com/blizzhackers/kolbot).

It coordinates multiple Diablo II characters as a single team, handling quest progression and farming through:

- Character roles and team synchronization
- Movement, combat, and town management
- Character builds, skills, stats, and equipment
- Item sharing and dynamically adjusted game management

### Dependencies

Horde relies on the following components of the [Kolbot](https://github.com/blizzhackers/kolbot) ecosystem:

- D2BS – Game integration core (C++)
- D2Bot# – Windows profile and process manager (C#)
- Kolbot – JavaScript automation and gameplay library (JS)

---

## Getting Started

### Step 1: Install Dependencies

D2BS/D2Bot# is a 32-bit application and requires the following prerequisites:

- [Microsoft Visual C++ 2010 Redistributable Package (x86)](https://www.microsoft.com/en-us/download/details.aspx?id=26999)
- [Microsoft .NET Framework 4.0 (or higher)](https://dotnet.microsoft.com/download/dotnet-framework)

**Note:** Make sure to install the x86 version of the Visual C++ Redistributable, even if you are running 64-bit Windows.

### Step 2: Configure Character Files

Navigate to:

`horde-1/d2bs/kolbot/libs/config/`

Rename the following files to match your character names:

- `Sorceress.test.js`
- `Paladin.test.js`
- `Druid.test.js`
- `Barbarian.test.js`

Use the following naming convention:

`classname.charname.js`

### Step 3: Configure the Team

Navigate to:

`horde-1/d2bs/kolbot/libs/horde/settings/teams/`

Open `Reset.js` and configure the profile names, account names, and character names for your team.

**Tip:** Using identical names for profiles and characters makes configuration easier.

### Step 4: Configure Profiles and CD-Keys

Add your CD-keys and profiles through the D2Bot-Manager.

Alternatively, copy your existing `profiles.json` and/or `cdkeys.json` into:

`horde-1/data/`

**Every profile must have:**

- a profile name, account name, account password, and character name configured.
- a game name and password configured, otherwise, characters cannot create games.
- `D2BotHorde.dbj` set as the entry script.
- a valid and working CD-key set.

### Step 5: Prepare Your Characters

Create the four characters, as specified in the D2Bot# profiles and your team configuration file, on separate accounts, all on the same realm.

---

## FAQ

#### Multiple Classes Assigned to the Same Profile

**Q:** I get the error, "There are multiple classes assigned to the same profile. This is not supported."

**A:** Check your character configuration files in `horde-1/d2bs/kolbot/libs/config/`. Every character configuration file (**format:** `classname.profilename.js`) must have a unique profile name.

#### Resusing the Same Builds Multiple Times

**Q:** Can I use the same build for multiple characters?

**A:** Yes. You can reuse the same build as many times as needed by creating separate copies of its AutoBuild files.

1. Navigate to `horde-1/d2bs/kolbot/libs/config/Builds/`.
2. Duplicate the AutoBuild file you want to reuse and give the copy a unique name that differs from the original.
3. Navigate to the corresponding class directory in `horde-1/d2bs/kolbot/libs/horde/builds/` and locate the matching AutoBuild pointer file. For example, the pointer file for `Paladin.HammerConcentration.js` is located at `../Paladin/hammerconcentration.js`.
4. Rename the AutoBuild pointer file to match the name of your duplicated AutoBuild file.
5. Add the new build name to your team configuration file.

Repeat these steps for every additional character that should use the same build. Each character must reference its own uniquely named build file and corresponding pointer file.

---

### Usage and Safety

D2BS, D2Bot#, and Kolbot are intended for educational purposes, offline play, or private servers where their use is explicitly permitted.

Do not use these tools for unauthorized cheating, abuse of Battle.net, or unauthorized sales of software or game services.
