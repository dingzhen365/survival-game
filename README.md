# survival-game

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/dingzhen365/survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/dingzhen365/survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

EMBERWILD is a 2D top-down survival game built with Phaser 3: gather wood, stone and berries, build campfires, walls and a workbench, and survive three nights against slimes to light the beacon.

S saves progress locally; use the HUD Save button for saving without moving. On reload, choose Continue or New Game. F offers 24 wood, 16 stone and 3 embers at the beacon after three nights; stand within 92 steps. E gathers, attacks or feeds fires. H opens the full controls.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=w4gc11dg&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>

v3 增加夜晚觉醒、Shift 冲刺、三波敌人与经验三选一、金币招募五职业 NPC、基础菜地、野兔宠物和陷阱／炮台。4 选择菜地（2 木材，播种另需 1 浆果），5 尖刺（4 木材），6 炮台（10 木材＋6 石材，每夜 2 金币）；E 播种／浇水／收获、招募、喂兔、升级近旁木墙（5 木材）。所有新系统纳入 S 手动存档，胜利仍需熬过三夜后在信标旁按 F。v3 浏览器复验与截图受当前沙箱权限阻塞，详见 REPORT.md。

### v4 · Defend, repair, cook, and mine

Spitters join night 1 from wave 2 and all later nights. Watch their flash, dash with Shift, or hide behind a timber/stone wall. Turrets reach farther than spitters.

B opens all block and furniture recipes. Nearby or hovered items show durability; cracks warn below 30%. Monsters slowly chew nearby structures and can hurt villagers. At most three items can be destroyed each night, and destruction returns roughly 40% of original materials as parts. The beacon remains the three-night objective; losing buildings never ends the game.

At a workbench, use B for parts-based rebuilding and two reinforced wall recipes. Craft a hammer for 4 wood + 2 stone, then press **7** to switch between hammer and axe. With the hammer held, E repairs a nearby damaged item for about half its normal construction materials (a timber wall costs 3 wood to repair versus 5 to build). Space swings the hammer for 34 damage with a 0.7-second cooldown.

Build a kitchen, bed, and chest through B. E at the kitchen cooks 1 food in 4 seconds; E again collects the meal. Q prefers cooked meals: +52 hunger, +14 HP, and +10% speed until the next dusk or dawn. E at a bed heals 30 HP once per day without skipping time. E at a chest collects waiting worker coins and opens resource storage; Deposit/Take moves up to 5 units per click.

Mine gold-flecked ore outcrops with E (5 strikes yield 4 ore). E near a workbench exchanges 2 ore for 3 gold. Farmers retain their farming work; Artisans retain forging and also mine slowly. Other workers gather supplies. Each villager earns at most 2 gold per day into a chest: walk up and press E to collect. Fighting and player mining remain the main income. Villagers with low HP retreat; combat professions advance toward enemies at night. Melee shade damage is now 9 and dawn heals 15 HP.

Validation: `node validation/v4-logic.mjs` checks the actual game classes with scene doubles. `bash validation/run-browser.sh` and `bash validation/playtest-run.sh` run the browser regressions and extended v4 interactions when local Chromium and loopback sockets are permitted. See REPORT.md for this session's results and environment limitations.

### v5 field additions

- **C** cycles six seed types; **E** sows, waters and harvests. Wild seed patches renew daily; glowing mushroom spores appear at night. A recruited Farmer trades two selected seeds for two gold. Harvests return one seed.
- Befriend up to **two** animals: rabbit (2 berries, 65%), dog (2 meat), cat (1 cooked meal), crow (2 wheat seeds). Deer flee; boars charge when approached. **SPACE** hunts untamed animals for meat and hide.
- At a kitchen, choose ingredients in the HOME panel, then **E** to cook and collect; **Q** eats. Wheat makes bread, mushrooms soup, and pepper plus meat spicy roast. Soup/roast damage bonuses last until dawn. A workbench can turn hide into armor or fangs and parts into weapon honing.
- Wolf tracks mark optional danger. The inner clearing triggers the pack; retreat beyond the territory to disengage. **E** at the den dismantles it but calls more guards. An empty intact den regains one wolf after two days.
- Pending level gifts keep daylight and watered crops moving while combat waits. Saves retain the same pending gifts, XP, fields and new ecology state.
- External verification: `bash validation/run-v5.sh all` runs dawn regression, ecology/browser screenshots, six awakenings, aggressive and cautious playtests. Sandbox checks: `node validation/v4-logic.mjs`, `node validation/v5-continuity-unit.mjs`, `node validation/v5-ecology-unit.mjs`, `node validation/static.mjs`.

### v6 · Mirrorwater & Willow Market

New expeditions roll a random seed and explore **3840 × 3360** at 0.88 camera zoom. Saved expeditions retain their seed and dimensions; pre-v6 saves stay on the original map. The expanded wilderness has 580 generated resource nodes plus the established camp resources, 59 ore nodes, 8 crystal nodes, 16 coal nodes and 2–3 seeded lakes. The old pond moves north to keep the established camp dry.

Press **J** for the field journal. At a workbench, craft a fishing rod for **2 wood + 1 silk**; three marked spider nests provide silk but disturb a biting swarm. At a shore, **E** opens drink/fill/cast choices. After casting, wait for **BITE**, then press **E** again within three seconds. Fill raw water for the kitchen; boiled water restores 25 hunger and 5 HP. Choose flower tea at the kitchen for 10 HP. Coal reduces kitchen cooking from four seconds to two.

Press **E** beside a recruited villager to assign mining, farming, fishing or home guard duty. Workers automatically eat **one item from the supply chest each day**; hungry workers stop and show **饿 / HUNGRY**. A starting supply chest is beside home; deposit food through its normal storage or the journal while nearby. Each production worker deposits at most **2 gold/day** into the chest. Press E at the chest to collect the gold.

The seeded **Willow Market** is near the southwest edge, marked by amber banners. Four traders sell materials, tools, gems and pets, and selected traders buy gathered resources. The HOME ledger lists the market coordinates. A workbench can craft a furnace, rope and four gem colors; E at a furnace turns ore plus coal into an ingot, and the journal sells it for 5 gold. Each weapon has one replaceable gem slot: red burns, blue slows, green leeches and yellow can critically strike.

Find apple trees, cuttable grass, flowers, nocturnal mushroom spores, shore frogs, sparrows, crows, butterflies and one golden bird. Fruit and plant patches renew each day. Marked camps, ancient stones, wells and hunter cabins offer seeded discoveries. Meteor showers, rain events, migrating herds, bees and bears are outside this version.

Sandbox checks: `node validation/v6-logic.mjs`, `node validation/v4-logic.mjs`, and `node validation/static.mjs --source-only`. Outside the restricted sandbox, run each `validation/run-v6.sh` phase (`diag`, `ecology`, `awakening`, `aggressive`, `cautious`) separately; `all` also continues through failures and reports each stage. The original browser suite remains `validation/run-browser.sh`. Existing capture routes remain available, with new `?shot=lake`, `?shot=market`, `?shot=wilds`, and `?shot=relic` routes, all using seed 82731.
