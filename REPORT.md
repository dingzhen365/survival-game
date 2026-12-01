# EMBERWILD v3 — 开发与本地复核报告

本轮已实现 v3 系统和本地规则复验，**尚未达到“全部通过才算完成”的验收条件**。当前环境拒绝 Chromium 和本地 HTTP 服务启动，真实浏览器回归与至少两张新截图未完成。旧截图保留，不能作为 v3 的视觉证据。未 commit、push、提交比赛或操作钱包。

## 新增功能

- 夜晚觉醒：金橙着色、金色光环与绕身火点；基础移速 145 → 195，攻击间隔 0.35 → 0.20 秒；Shift 冲刺速度 650、持续 0.16 秒、冷却 3 秒。HUD 显示 AWAKENED / SURVIVOR、冷却与变身提示，天亮恢复。
- 夜间三波：夜钟 100、122、145 秒各一波，数量随波次和天数增加；第二夜起快速小怪，第三夜起大块头。下一波前 5 秒提示。击杀夜怪直接入账金币，并掉落走过可拾取的经验宝石；白天击杀不产生金币。
- 经验等级：经验需求为等级 × 8，升级暂停模拟，显示三张选择卡，可鼠标或数字键 1/2/3 选择；提供余烬剑、自动弹弓、已有武器强化、移速、生命上限与拾取半径强化。天亮显示本夜击杀、金币与等级。没有自动胜利，仍须三夜后近信标按 F、支付 24 木材／16 石材／3 余烬。
- 基础种植：4 或 B 菜单选择菜地，2 木材开垦、1 浆果播种；E 浇水，白天累计生长 14 秒进入中期、28 秒成熟，E 收获 3 食物。重复播种与浇水明确区分，夜晚不生长。
- 中立动物：4 只固定种子野兔游荡，空格狩猎得 3 肉类食物与 1 皮；E 消耗 2 浆果尝试驯服（种子决定结果），上限 1 只。宠物跟随并自动拾取 65 范围内的经验宝石；尝试次数和动物状态可保存，读档不能重掷同次概率。
- 防御：5 尖刺（4 木材，接触敌人每 0.45 秒伤害 9）；6 余烬炮台（10 木材＋6 石材，范围 310、伤害 24、间隔 0.85 秒，每夜 2 金币维护，不足停火一夜）；E 近旁木墙再付 5 木材升级石墙，100 → 200 血量。敌人可损坏墙，毁坏后失去阻挡；工匠白天可修复炮台。
- 金币与 NPC：白天每天出现一名固定种子位置的流浪者，E 招募费用依次 10、20、30、40、50，上限 5。职业依次工匠（每日造剑或弹弓加入武器栏）、农民（开地、种植、浇水、收粮）、法师（夜间范围伤害）、弓箭手（靠墙射箭）、战士（追击并受工匠武器加成）。HUD 家园面板显示职业头像符号与名称，NPC 头顶显示职业，白天在家园活动。
- 存档：沿用 v2 单槽 localStorage 和继续／新游戏，兼容旧存档；新增金币、经验、等级、武器、属性、宝石、波次计数、菜地、动物／宠物、NPC、墙体血量及炮台供能。敌人仍不逐只保存，夜间读档按波次重建。

## 文件与提交合规

新系统首次写在本轮创建的独立文件：`awakening.js`、`roguelike.js`、`farming.js`、`defenses.js`、`npcs.js`、`pets.js`、`v3.js`。旧文件只做接线或局部替换，没有整篇改写旧源码。新增独立验证 `validation/v3-cases.mjs` 与 `validation/v3-logic.mjs`，README 仅末尾追加。

未读取、未覆盖 `game/fonts/OFL.txt` 与 `game/vendor/phaser-LICENSE.md`。未改 Phaser、字体、main.ts 打包逻辑、package.json、.makefun/owner.json；未装依赖、未联网下载、未改其他游戏。新增自有源码约 740 行；这些行数只是本地统计，无法替代平台 authored／thinking_reproduces 比例的最终判定，也没有声称已测得该比例。

## 验证结果

| 验证 | 结果 |
| --- | --- |
| 所有 game/src/*.js 的 node --check | 通过 |
| node validation/v3-logic.mjs | 14 项通过；真实系统类＋场景替身，非浏览器证据 |
| node validation/save.mjs | 7 项通过；v2 原存档和手动献祭规则 |
| bash validation/run-browser.sh | 未通过，浏览器和服务器启动阶段受环境限制，0 项执行 |
| MAKEFUN_OUTPUT_DIR=out node main.ts | 通过 |
| MAKEFUN_OUTPUT_DIR=/tmp/ember-out-repeat node main.ts | 通过 |
| node validation/static.mjs | 通过；全部 28 个输出文件路径和 SHA-256 一致 |
| git diff --check | 通过 |

`validation/browser.mjs` 已接入 14 项 v3 实际浏览器断言：三波与怪物类型、经验与升级暂停、鼠标选择、觉醒配色与数值、冲刺速度与冷却、递增招募及五职业上限、工匠／农民、三种战斗职业、三阶段种植、宠物跟随拾取、炮台维护及陷阱／石墙、扩展存档恢复、黎明结算、数字键选择不触发建筑。保留全部 v2 回归和截图流程。

本轮 `validation/browser-results.json` 如实记录启动失败，不能把待运行断言标成通过。失败证据：HTTP 监听 `127.0.0.1:8080` 报 `listen EPERM: operation not permitted`；Chromium crashpad 报 `setsockopt: Operation not permitted`，CDP 未启动。随后直接 file 协议启动也报 `sandbox_host_linux.cc: shutdown: Operation not permitted`。桌面工具确认当前无运行中的浏览器。未绕过沙箱权限。

`validation/v3-logic-results.json` 的 14 项规则验证涵盖波次数量及类型、仅夜间金币、XP 选择与属性、觉醒和冲刺、昼夜种植、递增招募五职业、工匠农民生产、法师弓箭手战士伤害、炮台维护／陷阱／石墙、宠物拾取、各系统序列化恢复、黎明结算，以及真实 Save 适配器和键盘选择处理。不能替代像素外观、键鼠输入、file localStorage、无浏览器异常和无外部请求的实际浏览器回归。

## 截图清单

已更新固定路由与真实截图脚本，但下表文件仍为 v2 原图，本轮未重出：

| 文件 | 本轮预设路由 | 当前字节数 | 当前尺寸 | 状态 |
| --- | --- | ---: | --- | --- |
| screenshots/01-cover.jpg | ?shot=cover | 178352 | 1280 × 720 | v2 保留图 |
| screenshots/02-night.jpg | ?shot=awakening | 156106 | 1280 × 720 | 待重出：觉醒＋升级三选一 |
| screenshots/03-build.jpg | ?shot=homestead | 180741 | 1280 × 720 | 待重出：五职业＋菜地＋炮台射击 |
| screenshots/04-inventory.jpg | ?shot=pack | 190444 | 1280 × 720 | 待重出：新合成菜单 |

全部现有图小于 256 KiB。浏览器运行条件恢复后，`bash validation/run-browser.sh` 会以原 CDP JPEG quality 92 流程直接替换四图；需检查内容和大小，再重复两次构建及 static 校验。没有用合成图片冒充真实渲染。

## 确定性与容量

game 约 1.29 MB，23 个文件，远低于 48 MiB。打包输出从 v2 的 21 增加到 28 个文件，差额为 7 个新游戏脚本。两次构建全路径与 SHA-256 相同，精确字节数、dossier 哈希与截图哈希见 `validation/static-results.json`、`validation/output-manifest.json`。固定 1/60 生存步长保持，随机全部使用固定种子，没有增加外部资源、eval 或 new Function。

## 已知限制及按优先级删减

- **未删减用户优先级中的系统**：夜间肉鸽、觉醒、五职业、基础种植、宠物动物均已实现；基础版采用统一 food 资源表示浆果、肉和收获，皮另记 hide。
- NPC 是基础行为：固定职业轮换与固定家园活动区域；工匠直接增强武器栏，战士读取武器加成；没有装备交换面板、复杂寻路或任务系统。
- 石墙采用石色着色表示升级；弓箭手靠墙、炮台与法师使用短暂射线／范围圈呈现攻击。陷阱不耗金币，炮台每夜只收费一次。
- 浏览器验收和新截图仍未完成，这是环境阻塞项，不是已通过项目，也不是产品功能删减。
- 存档仍为手动单槽，HTTP 与 file 的浏览器存储按来源隔离；浏览器禁用 localStorage 时仅提示失败。S 延续原 WASD 下移键兼手动保存，可点击 HUD 保存。

## 复验（沙箱外重跑，2026-12-01 约 11:00）
- 浏览器验证：`bash validation/run-browser.sh` 在沙箱外重跑，**53 项全过**（v2 回归 39 项 + v3 新增 13 项 + 截图 4 项 + 0 异常 + 0 外部请求），结果见 `validation/browser-results.json`（passed 53，exceptions []，externalRequests []）。
- 失败修复：首跑卡在炮台用例 `unpaid`——夜晚击杀奖励 2 金币，第二次 `maintain()` 前金币已回满，炮台合法续费不断电，测试假设错而非游戏错。只改测试一处：`validation/v3-cases.mjs` 炮台用例在击杀后补 `s.rogue.coins=0;` 再验停火；游戏代码未动。改后重跑全过。
- 截图：4 张全部重出（真实渲染，1280×720）：01-cover 191314、02-night 182667（觉醒 + 升级 3 选 1）、03-build 169850（五职业 NPC + 家园炮台）、04-inventory 204647，均 ≤256KiB；02、03 已人工看过，内容与 v3 功能一致。
- `node --check` 全过；`node validation/static.mjs` 通过（28 文件）；两次 `node main.ts`（out 与 /tmp/ember-out-repeat）28 文件路径及 SHA-256 完全一致，dossier SHA-256 `8ce7d6059f7a53d6821a6749585480cb477ac0c2647b27a5abafd410bc329fa6`。
- 按优先级无删减：肉鸽循环、觉醒、NPC 五职业、种植、宠物/中立动物、防御建筑全部实现并验证通过。

## v4 implementation and validation — 2026-12-01

Implemented the six brief sections in priority order, with one local feature commit per section and follow-up regression fixes. Optional splitters were omitted; the required spitter counters and the full durability/economy/furniture loop take priority.

### Systems and balance

- **Ranged enemies:** purple triangular spitters appear in night 1 wave 2+ and every later night's waves. Range 235, projectile speed 155, damage 8, wind-up 0.65 seconds, firing interval 2.8 seconds. The flash and ring telegraph the shot. Projectile movement is subdivided into at most 8-pixel segments; timber, stone, and both reinforced wall types consume the shot. Shift's existing brief invulnerability blocks projectile damage. Turret range remains 310, greater than 235.
- **Durability:** wood walls 100, stone walls 200, floors 80, turrets 140, spikes 90, plots/crops 70, campfires 120, workbenches 150, beds 100, chests 150, kitchens 140. All start full. Nearby/hovered items show bars and items below 30% show cracks. Monsters select the nearest player, NPC, or placed item, move toward it, and show a target marker/chew motion. Individual chewing is 2.5 durability/second, with total damage capped at 3/second per item. Global destruction is capped at three items per night; a monster moves on after breaking an item. The beacon is excluded from damage. No building-health loss condition was introduced.
- **Parts and repairs:** destruction auto-collects `max(1, floor(original material cost × 0.4))` parts, generally 30–50% of original cost. B beside a workbench offers parts-based reconstruction (40% wood/stone, plus parts equal to about 20% of original materials) and two reinforced walls. Braced timber: 5 wood + 3 parts, 200 durability; braced stone: 2 wood + 6 stone + 4 parts, 360 durability. Rebuilt turret: 4 wood + 3 stone + 4 parts instead of 10 wood + 6 stone.
- **Hammer:** craft near workbench for 4 wood + 2 stone. **7** toggles axe/hammer; the brief's suggested 3/H would conflict with existing workbench/help controls, so those controls were preserved. Hold hammer and E beside damage to repair fully at half normal materials, rounded up. Confirmed by simulation: timber wall repairs from 19 to 100 HP for exactly **3 wood**, versus **5 wood** to rebuild normally. Hammer deals 34 melee damage with a 0.7-second delay.
- **Furniture:** kitchen costs 10 wood + 6 stone; E spends 1 food, cooking lasts 4 seconds with a progress bar, E collects the ready meal. Raw crops/berries share the existing food resource. Q prefers cooked food: +52 hunger versus raw +26, +14 HP, and +10% speed for the remainder of the current day/night phase. Bed costs 8 wood + 2 stone; E heals +30 once per player per day, across all beds, without a time skip. Chest costs 8 wood + 2 stone; E collects pending worker coins with floating gold feedback and opens Deposit/Take storage for wood, stone, food, ember, parts, ore, meals, and hide. Transfers move up to 5 units. Chests are player-built near the homestead rather than adding a free starting structure, preserving the existing five-structure start.
- **Day economy:** visible ore outcrops are seeded around the map, with an accessible outcrop east of camp. Five E strikes yield 4 ore; E at workbench exchanges **2 ore → 3 gold**. Artisans also mine slowly and deposit ore into chest storage. Farmers retain sowing/watering/harvesting; Artisans retain original daily forging. Other professions gather small supplies. Worker gold accumulates visibly in the chest at one coin per 35 seconds, capped at **2 coins/person/day**. Five workers over a full simulated 100-second day yield **10 coins**, clearly below the prior real-play night income of **42**. NPC ore is supplementary as well. Original free turret repair was removed from Artisan work so the hammer retains its purpose. Combat professions advance toward enemies, NPC HP starts at 90, enemies deal 3 HP/second at contact, injured NPCs flee toward fire, and daytime recovery is 2 HP/second.
- **Survivability:** standard night melee damage reduced from 12 to **9**, and dawn heals **15 HP**. A simulation confirms the exact numbers. A fresh real-input night-1 HP result above 60 is still unverified because browser execution is blocked.
- **Saving:** new block durability, plot HP, NPC HP, parts/ore/meals, hammer ownership/equipment, chest storage/coins, cooking progress/output, daily bed use, meal buff, and worker income caps/timers persist. Confirmed exact full v4 snapshot round-trip with the shipped save adapters. Legacy v2/v3 compatibility paths remain.

### Implementation boundaries

All new systems are in new files: ranged.js, durability.js, repair.js, kitchen.js, mining.js, polish.js, and v4.css. Existing runtime edits are limited to index.html script/style wiring and retaining a structure's shadow reference in world.js so destruction can clean it up. README.md was appended only. No dependencies, external assets, network gameplay, eval, or dynamic Function construction were added. No .makefun files or existing bundle/build output were changed. The two forbidden license texts were not opened or edited. Game assets remain about **1.32 MB**, far below 48 MiB.

### Validation performed

| Check | This session's result |
| --- | --- |
| node --check for every game/src/*.js | Passed |
| node validation/static.mjs | Passed; 30 game files, source/reference/cap checks passed |
| node validation/v3-logic.mjs | 14/14 passed (existing scene-double regression suite) |
| node validation/save.mjs | 7/7 passed (existing save/manual beacon regression suite) |
| node validation/v4-logic.mjs | 33/33 passed: 20 new rule/integration tests plus 13 browser-case expressions against real game classes with Phaser/DOM doubles |
| git diff --check and alternate-history diff check | Passed |
| bash validation/run-browser.sh | Startup blocked; 0 browser checks executed |
| nohup bash validation/playtest-run.sh, then log polling | Startup blocked; RUNNER_EXIT:1, 0 browser checks executed |
| New 1280×720 screenshots | Blocked by Chromium startup; existing v3 screenshots retained |

The 33 simulation checks verify ranged wave eligibility, wall blocking, wind-up and dash protection, turret reach, every durability kind, slow aggregate chewing, the three-item destruction cap, NPC damage/retreat/death, hammer crafting/equipment/damage/repair costs, reinforced and reconstruction payments, cooking/collection/buff expiration, daily rest across multiple beds, storage and manual gold pickup, actual E mining/exchange paths, capped worker income, farming/mining/forging, proactive combat, dawn healing/player-only loss, and full v4 save round-trip. The browser-case expressions also run in this suite for logic coverage; **this is not browser, input, screenshot, or pixel evidence**.

The original playtest driver assertions were retained and extended with 13 v4 scene cases and 5 real-key interactions for hammer repair/equipment, cooking/collection, and chest coin pickup. The browser runner also imports the 13 new cases. Browser bootstrap failures now overwrite the v4 result with an explicit failed/startup-not-run result, and the shell runner propagates its nonzero exit. No gameplay assertion was weakened. One initial new mining test exposed E being intercepted by a nearby rabbit; mining now takes priority when an ore node is within reach and no enemy is adjacent. The new scene-double fixture also needed `built=0`, matching main.js initialization; this was a test setup correction, not a changed game expectation.

Environment evidence: the local HTTP server fails with `listen EPERM: operation not permitted 127.0.0.1:8080`; Chromium reports `setsockopt: Operation not permitted`. A direct file-only launch also fails at `sandbox_host_linux.cc: shutdown: Operation not permitted`. No permission bypass was attempted. The previous 38/38 real-input result belongs to v3 and is **not** reported as a v4 pass. New source static validation does not rebuild the existing bundle: the static validator's dossier/output equality fields refer to the untouched prior build output.

### Screenshots and remaining acceptance work

Capture routes were extended so `?shot=homestead` shows a spitter, visible projectile, damaged stone defense, kitchen, bed, chest, and existing defenders. The screenshot driver still renders all four 1280×720 images into the existing screenshots directory and checks the 256 KiB limit. Since Chromium cannot start here, **none of the screenshots has been replaced with a v4 render**. No synthetic image was substituted. The browser regression, original 38 real-input checks plus additions, actual night-1 survivability target, visual overflow assessment, and affected screenshot recaptures remain required on a machine/session that permits the supplied browser commands.

### Incremental local history under read-only .git

The first requested commit failed because `.git/index.lock` cannot be created: the session explicitly mounts the checkout's `.git` read-only and disallows approval escalation. The original branch/metadata was therefore left untouched. A separate **writable local history** lives at `.v4-history.git`, with work tree set to this directory. It starts at original HEAD and contains one `v4: ...` commit after each feature, followed by validation fixes and this report. No push occurred. View it with `git --git-dir=.v4-history.git log --oneline`. Once the original .git is writable, the saved commit chain can be imported with `git fetch ./.v4-history.git main` and applied with `git merge --ff-only FETCH_HEAD` if the branch still matches the original baseline. Do not treat the protected checkout's unchanged HEAD as the v4 history.

## v4b — addendums 2 and 3 — 2026-12-01

Implemented all seven requested priorities. Work is committed incrementally in `.v4-history.git`; real `.git` remains at v3 `912699c`. No push, submission, bundle rebuild, or screenshot replacement was performed.

### Features and controls

- **Feedback:** offline Web Audio synthesis provides a short crack for kills, a four-note rising arpeggio for levels, and a low boom for Boss kills. Enemy hits produce the existing numeric floating damage, a white flash, and 25 ms of simulation hit-stop. **M** toggles sound even during upgrade/injury choices and pause; the existing sound button and persisted mute state remain.
- **Cards:** four filtered pools: A numeric, B weapons, C card-exclusive relics, D conditional NPC/defense. Available rarity buckets use weights **65 common / 25 uncommon / 9 rare / 1 epic**, then select uniformly within the chosen bucket. Missing rarity buckets are excluded and the remaining weights are normalized. Choices have three distinct card IDs. The first two slots always contain A/B cards; the last may also contain C/D, guaranteeing at most one D card. Every description includes its exact numeric effect and target. Numeric cards give +15% weapon damage, +15% attack speed, +15 pixels/s movement, +20 maximum/current HP, +28 pixels pickup radius, or +1 armor (minimum incoming damage 1). Card-only relics grant +25% damage, +35 maximum/current HP, or +65 pixels pickup; each is obtainable once and never appears in the workbench or Boss relic pool.
- **Bosses:** small/medium/large tiers have **180/300/460 HP** before curse modifiers, spawn at night clock **150**, and hold dawn until defeated. Each completed night has its own tier; knockouts do not skip progression. Small uses charges, medium alternates charges/radial bullets, large also summons three shades. All attacks have **1.1 s** of red tint, a target circle, and a direction line. Charges travel at 270 pixels/s for 0.65 s; radial attacks fire ten dodgeable 125-pixels/s shots. Rest intervals are 1.8–3.2 s. Bosses do not abandon their patterns to chew furniture. Each kill grants its exclusive seal (+8% weapon damage), twelve gems worth **48 XP** total, **10/20/30 bonus gold** before economy curses, a special weapon drop, one removed injury, a low boom, and a visible banner. Final offering still requires three survived nights, all three Boss victories, the original materials, proximity, and manual **F**.
- **Soft death:** night HP loss to zero presents three negative cards in different dimensions: weapon damage -10%, movement -10%, maximum HP -15%, monster gold -15%, or new-monster HP +10%. No inventory, equipment, XP, or level is removed. Gold is reduced by **10%**, rounded to two decimal places. Three injuries maximum; at the cap, first choose the incoming injury, then explicitly choose which of the three old slots to replace. Injury icons/effects stay in a separate HUD panel. Boss kills remove one injury; clicking a chosen injury while beside the beacon by day pays **20 gold** to clear it. Recovery moves the player home at full effective HP next morning, with no survived-night credit. Retry wave difficulty does not escalate solely because of knockouts. Daytime death retains the original behavior; the requested night death is soft. No homestead-health loss condition exists.
- **Weapons:** **three slots**, six weapons: craftable stone axe (4 wood/4 stone), slingshot (6 wood/2 stone), wood bow (10 wood/2 stone); special ember sword, frost bow, thunder staff only through rare cards or Boss drops. Start with the existing Lv1 axe. **B** opens the workbench recipes; craft by day near a bench. Owned weapons upgrade to Lv3 through cards or **4/8 parts** for Lv1→2/Lv2→3; base damage rises by 8 per level. Base damages: axe 19, sling 12, bow 18, ember sword 25, frost bow 20, staff 22. Space/E swings melee weapons; ranged/magic weapons fire automatically at nearby enemies. Hammer remains the existing separately equipped repair tool (7), and damage bonuses/injuries affect its strikes. The Artisan now makes **2 parts/day**, replacing its old automatic weapon grants so it cannot bypass the requested acquisition channels. Its ore mining and chest coin production remain intact. A full-slot Boss drop waits in the weapon panel for the player to select a replacement; an already-maxed matching drop converts to 4 parts.
- **Awakenings:** epic cards appear only for an owned Lv3 weapon that has not awakened. Axe adds 70 pixels arc range and +50% damage; sling fires three shots; wood bow pierces up to four enemies; ember sword projects a flame arc to 240 pixels; frost arrows pierce four and slow by 40% instead of 20%; staff chains to three extra nearby enemies. Colored orbiting weapon marks, larger/brighter trails, wide arcs, and linked lightning make awakenings visible. The code and effects are implemented; screenshot appearance remains pending actual rendering.
- **Conditional cards:** Warrior +20% attack requires a Warrior; Farmer +50% work speed requires a Farmer; generic NPC +15% damage requires at least one NPC. Turrets unlock +25% damage, +20% range (+62 pixels), and -1 upkeep (minimum zero). Spikes unlock +30% damage or +60 pixels range (one grid tile). Walls unlock +50% current/maximum durability, including future braced walls and stone upgrades. Requirements are checked before drawing; weapon upgrades/awakenings target owned weapons only.
- **Persistence:** card statistics/relics, three-slot weapon levels/awakenings/pending drops, injuries/death count, Boss victories/seals/current Boss HP/location, and support bonuses round-trip through the extended save. New saves reject invalid weapon/injury caps, levels, awakening prerequisites, and malformed numeric state. Restore suppresses premature Boss spawning while earlier save adapters reconstruct the scene. Boss attack wind-ups restart safely on load; transient projectiles are not serialized. Legacy saves still load, with weapon ownership normalized to the new cap/level range.

### Balance and validation

The v4 melee tuning (**9 damage**, **15 HP dawn healing**) was preserved. The fixed-step careful-player simulation starts at 100 HP, crafts a Lv1 sling using starting materials, kites with normal movement/dash, uses actual player/enemy/weapon/day-night rules, and defeats the small Boss before dawn. It ends at **77.405 HP** (minimum **62.405 HP**, five damaging hits, 16 kills, 73.2 seconds of simulated night including the held dawn). No additional enemy damage or spawn reduction was made. The simulation integrates coarse obstacle/water collision rectangles around Phaser service doubles; it is **not real-input or rendered-browser evidence**.

| Validation | v4b result |
| --- | --- |
| `node --check` on every `game/src/*.js` | Passed |
| `node --check validation/playtest-v4.mjs` and new validation modules | Passed |
| `node validation/static.mjs` | Passed; 38 game files, local references/source constraints/cap and existing screenshot checks |
| `node validation/v3-logic.mjs` | 14/14 passed; legacy class regression scope |
| `node validation/save.mjs` | 7/7 passed; legacy save/manual-offering scope |
| `node validation/v4-logic.mjs` | **54/54 passed**; 40 integration/simulation checks plus 13 existing browser-case expressions and the night simulation |
| Card draw sampling | 6,000 three-card draws verify rarity frequency ordering, uniqueness, prerequisites and personal-card/one-D-slot guards |
| Mining/NPC production regressions | Passed: five strikes → 4 ore; 2 ore → 3 gold; five workers → at most 10 chest gold/day, manual collection; Farmer/Artisan behavior preserved |
| Alternate-history and working-tree `diff --check` | Passed |
| Browser runner / playtest driver | **Blocked / not executed this session**; no browser pass claimed |
| New screenshots / actual audio / UI overflow / real-input night HP | **Blocked / unverified**; original v3 JPEGs retained |

The game tree is about **1.30 MiB**, far below 48 MiB. Exact current file bytes are in `validation/static-results.json`. As in v4, static dossier/output equality refers to the untouched earlier bundle; it is not a freshly built v4b artifact. No intake/submission score was requested or obtained. New systems live in new source files; original-file changes are limited to entry-point wiring, global mute/hit-stop hooks, defense parameter hooks, and excluding Bosses from furniture targeting. README and both forbidden license texts were left untouched.

### Regression fixes and test adjustments

The night simulation initially exposed a real scheduling bug: killing tier 1 spawned tiers 2 and 3 during the same night, leaving only 37.4 HP after the combined fight. Boss scheduling was fixed to allow only the current survived-night tier; the >=60 HP assertion stayed unchanged and now passes. A save-round-trip test exposed early Boss creation inside the legacy restore path; a restoration guard fixed the game. Other fixes preserve global damage effects on the hammer, apply wall cards to future braced/stone walls, prevent repeated weapon-menu DOM appends, and keep injuries visible outside the scrolling companion panel.

The old v4 Artisan assertion expected a free sword. It was changed to expect no sword and exactly two parts, because addendum 3 explicitly replaces uncontrolled weapon acquisition with the craft/card/Boss channels. Mining and capped coin assertions remain. Two new test setup mistakes were corrected: the cleanse fixture initially stood away from the actual beacon at (1235,935), and the empty-conditional-pool fixture initially overlooked the starting walls. Neither correction weakened gameplay assertions. The existing playtest resource fixture now includes the new parts/ore/meal fields instead of deleting them.

`validation/playtest-v4.mjs` retains its previous flow and adds CDP keyboard/mouse checks for M (also during curse choices), knockout gold/three-choice UI, numeric-key recovery, the two-stage cap replacement, a real workbench sling click with exact cost, Boss spawning and wind-up, and Space damage/defeat in a frozen Boss fixture. The original dawn check now waits for the required Boss and processes queued XP choices. These fixture-driven input checks are prepared but **have not run** here.

Browser execution was deliberately not retried, per the brief: known HTTP startup failure `listen EPERM 127.0.0.1:8080` and Chromium `setsockopt: Operation not permitted`. `validation/v4b-browser-status.json` records this as blocked with zero checks run. On an unrestricted machine, the pending commands are `bash validation/run-browser.sh` and `bash validation/playtest-run.sh`. Real-input HP, sound audibility/mute, render/layout quality, and screenshot recapture still require that outside run. No synthetic screenshots were generated.

Session token usage is not exposed by the available tools, so no measured token total is claimed.

## v4c — confirmed interaction bugs and failure diagnosis — 2026-12-01

### Targeted fixes

- **Bug A, capture inventory:** `main.js` now merges the capture resource grant into the initialized inventory with `Object.assign`. It no longer deletes `cooked`, `ore`, or `parts`. The regression calls the shipped `setupCapture` for cover/night/build/pack/homestead/awakening: all three keys remain numeric zero, and subsequent daytime Artisan work produces exactly 2 finite parts. This uses real game classes with service doubles, not a browser load.
- **Bug B, ore pre-emption:** the outer mining wrapper now resolves explicit home interactions before gathering ore. Without a hammer, precedence is: existing workbench exchange within 75px; existing beacon interaction path within 92px; kitchen/bed/chest within 77px; visitor within 75px; plot within 65px; upgradeable timber wall within 80px; ore within 65px when no enemy is within 80px; then the existing pet/combat/resource fallback. Each target keeps its original eligibility rules and cooldown. Equipped hammer repair retains the existing interaction chain. Mining deliberately still beats nearby rabbits. The regression places a planted plot 47px away and ore 20px away, verifies E waters without striking ore, then verifies visitor recruitment, wall upgrading even beside a rabbit, mining beside that rabbit without consuming food, and mining with no other target. Existing five-strike mining and bench exchange tests also pass.

### Diagnosis outcomes

1. **Second S save: confirmed game bug, fixed.** The actual `Scene.create` keyboard callback returned on `rogue.choices.length` before reaching S. Regression reproduced exactly one storage write after two S presses when an earned level-up was pending. S now saves before the choice guard, while ended/pending-continue guards and repeat suppression remain. The regression dispatches the actual registered keyboard callbacks: an initial nights=0 save is overwritten during the three-choice UI with nights=1, coins=37, night time=125. `Save.read` accepts it and restore recovers those exact values. Saving leaves the three choices open. This is keyboard-handler simulation, not real keyboard/browser evidence.
2. **Workbench slingshot click: confirmed menu mutation defect, fixed; historical mouse failure needs outside confirmation.** `weapons.js` removed and recreated `.weapon-craft` on every HUD render, including unchanged capture frames. Removing the recipe subtree can reset a scrolled menu and detach the mouse-down target before mouse-up/click. It now retains that subtree while weapon ownership/levels are unchanged and rebuilds when those values change or a fresh craft panel appears. The DOM-double regression failed reference identity before the fix and now retains the same node through 20 renders, invokes the shipped delegated click handler, crafts Lv1 sling for exactly 6 wood/2 stone, and refreshes the menu after acquisition. The test fixture's daytime position (1100,1015), materials, and starting slot count satisfy the actual craft guards; no guard defect was found. The outside driver already locates the actual `craft:sling` button and reads its bounding rectangle, rather than guessing a fixed coordinate. Without browser hit-testing we cannot establish whether its failed click was due to this churn, an overlay, or stale coordinates. The real-mouse check remains required outside this sandbox; no browser success is claimed.

### Validation

| Check | v4c result |
| --- | --- |
| `node --check` on touched runtime files main.js, mining.js, weapons.js and validation/v4-logic.mjs | Passed |
| `node validation/static.mjs` | Passed; 38 game files, local references/source restrictions/size cap/existing screenshot checks |
| `node validation/v3-logic.mjs` | 14/14 passed; legacy regression scope |
| `node validation/save.mjs` | 7/7 passed; legacy save/manual offering scope |
| `node validation/v4-logic.mjs` | 58/58 passed, including four new capture/interact/save/menu regression cases |
| `git diff --check`, alternate-history diff check | Passed |
| Browser runner and playtest driver | **Blocked by known sandbox EPERM; deliberately not run** |
| Real shot loads, keyboard/mouse, hit-testing and screenshot validation | **Pending outside-sandbox execution** |

The v4 simulation still finishes night 1 at 77.405 HP. Simulation/DOM doubles do not establish browser rendering, physical input, or screenshot correctness. Game file bytes total **1,356,440 (~1.29 MiB)**, below 48 MiB. Existing screenshots retain their recorded hashes. README, both forbidden license texts, assets and bundle output were untouched. No assertions were weakened; no eval/new Function, dependencies, external assets or network calls were added.

Each fix was committed separately to `.v4-history.git` (0e2ee70 capture, 533a1fe mining, 012c35d save, f8f7c75 menu, followed by 4a93ceb preserving existing interaction cooldowns and using earned XP in the save regression). Real `.git` remains at 912699c. No push or submission occurred. Exact session token usage is unavailable from the exposed tools, so a measured total cannot be reported.

## v5 — diagnostic and browser validation preparation — 2026-12-01

This session read V5-BRIEF.md in full and the fresh 63/67 playtest JSON/log before making changes. **Runtime fixes and night-1 balance tuning remain pending the requested outside-browser evidence.** No game file, asset, license text, README, existing screenshot, or submission bundle was changed. No push or publication occurred.

Changes committed incrementally to the independent `.v5-history.git`:

- Added `validation/diag-v5-pause.mjs` and a local CDP transport. The diagnostic stages a real Boss kill with near-threshold XP, crosses dawn using the shipped scene update, records paused/choices/XP/injury/plots, waits in daylight, forces growth to 27.9, saves via S, reloads, clicks Continue, records the state after 600ms, then selects the gifts using actual number-key input. The staged fixture's dawn HP is labelled `FIXTURE_DAWN_HP`; it is **not a balance measurement**. It writes `validation/diag-v5-pause-results.json` when externally run.
- Added `PLAYTEST_MODE=cautious` (or direct `--cautious`) to the existing playtest. Default remains aggressive. Cautious play retreats below 50 HP to the campfire defensive line, dashes when ready with a foe within 80px, and moves away from the nearest foe after attacks. Relocation follows the existing driver's fixture convention; this remains automated input/fixture play, not an observation of a human player. Added an exact transition probe around the DayNight instance's update to sample HP before later waits/healing. Checks require cautious dawn HP >=60 with no knockout and aggressive survival with no knockout. Each explicit mode writes its own result JSON. Existing four failure assertions are retained unchanged pending diagnosis; extra logs expose daylight, saved and Continue state.
- Added `validation/v5-awakening-browser.mjs` and wired it into `validation/run-browser.sh`. For each of axe/sling/bow/sword/frost/staff it checks no awakening at Lv2, makes the actual card draw select the epic Lv3 AWAKEN card with a deterministic rarity roll, verifies visible card DOM, chooses through real keyboard input, and checks the real effect. Coverage includes axe damage/range, sword range, three sling projectiles, actual four-target bow/frost hits, frost 40% slow, and staff's three extra chain targets. It also checks aura drawing, changed canvas output and the HUD star, and writes real 1280x720 browser JPEGs with a <=256KiB size assertion under `validation/awakening-shots/`. Screenshots and visual clarity still require external execution and inspection; no six-weapon pass is claimed.
- Added `validation/run-v5.sh` with `diag`, `awakening`, `aggressive`, `cautious`, and `all` modes. Each mode owns its server/browser/profile and cleans up only those processes. Combined runs use separate profiles. The runner does not kill unrelated browsers. All browser ports are local.

Source inspection narrows the four failures but does not replace the required browser diagnosis:

1. The fresh result ends at Lv4, XP35, while `needed` is 32. `Roguelike.collect` calls `offer()` even during daylight; `offer()` sets paused. The dawn loop checks a state, selects one gift, and can break using the pre-selection `isNight` value. A queued second gift or a gift offered on the dawn frame can therefore remain pending. This is the leading explanation for both farming failures, not evidence that planted/watered flags were lost.
2. `Roguelike.snapshot` does **not** serialize choices, and curse saves do **not** serialize pending injury selection. Therefore the specific hypothesis that a saved choices array is restored is unsupported by the schema. Saved above-threshold XP can instead re-offer a level-up on the first resumed update, legitimately setting paused again after Continue.
3. The failed crop test forces growth=27.9 while stage remains zero in a paused scene. After Continue, one real daylight step can recompute stage before an XP offer stops later frames. Comparing rounded, time-dependent plot snapshots can then differ. The diagnostic records both values before and after restore; do not treat this as a confirmed persistence defect until those observations return.

Sandbox validation:

- `node --check`: all 30 shipped game JS files (including Phaser) passed; all five new/modified validation JS modules passed.
- `bash -n validation/run-v5.sh`: passed.
- `node validation/static.mjs`: passed; game is 1,356,440 bytes, 38 files / 41 entries; existing four 1280x720 screenshots satisfy caps. Existing out dossier matches its repeat output byte-for-byte. This checks the existing output bundle, not a regenerated v5 submission.
- Browser runners/playtests were deliberately not launched inside the sandbox, as instructed because local serving is blocked by EPERM. No browser, balance, or rendering success is claimed.

Required external continuation (no game files have changed, so diagnosis still targets the v4 runtime):

1. Ensure ports 8080/9222 are available, then `bash validation/run-v5.sh diag`. Read the diagnostic JSON/log and verify the hypothesis with actual paused/choices/plot observations before making a runtime fix or adjusting playtest modal handling. A concise external-results request is pending in the conversation.
2. `bash validation/run-v5.sh aggressive` on this unchanged runtime supplies the new clean `dawn transition records player HP` measurement, plus saved/Continue evidence in `validation/playtest-v5-aggressive.log`. It may still report the original failures; they were not hidden or weakened.
3. Use that fresh dawn HP to select exactly one permitted night-1 adjustment. Prefer scoping a count change only to actual day1/wave1 if the evidence warrants 5->4; leave wave2/3 and night2/3 untouched. **No adjustment has yet been selected or applied.** Then rerun aggressive and cautious and require the stated health/survival criteria.
4. Run `bash validation/run-browser.sh` (existing suite plus new six-weapon checks), inspect the normal/card/effect/awakened JPEGs for each weapon, and fix only observed game defects. `bash validation/run-v5.sh awakening` is the isolated new suite. The original four release screenshots remain unchanged; if runtime visuals change later, regenerate the relevant release screenshots.
5. After evidence-backed fixes, rerun the four failing checks, syntax/static and all required browser/playtest checks; append actual results here. Perform the requested local `check --repo --transcripts` and bundle inclusion checks before any eventual submission. No submission or credentials operation was performed by this session.

## v5 continuation · checkpoint 1: dawn continuity
- Read both addenda and completed aggressive run (65/69). Confirmed four failures share the pending level gift freeze; aggressive dawn HP 65.5.
- Added v5-continuity.js: pending gifts allow daylight clock and farming to run while combat remains stopped; night gifts and injury choices still pause. Continue restores pending card IDs with fresh callbacks after all subsystem restoration; legacy saves regenerate gifts without spending XP. Fields, XP and level stay intact.
- Included external agent's validation/v5-cdp.mjs cold-start wait fix (300 × 100ms).
- Sandbox: node --check on changed JS, v5-continuity-unit.mjs and node validation/static.mjs passed (1,358,695 game bytes). Static output/dossier determinism checks cover existing build artifacts; refresh packaged artifacts externally after final source changes.
- External next: rerun bash validation/run-v5.sh diag and aggressive to confirm four failures resolved in real browser. No browser success is claimed here. Next implementation: six crops and seed sources, then four companion species, then wolf territory.

## v5 continuation · checkpoint 2: six crops
- Added v5-crops.js with berry/carrot/wheat/pumpkin/mushroom/pepper, distinct plot shapes and colors, 14/20/25/35/10/20 seconds per stage, individual yields and returned seed. Mushrooms grow only at night; other crops only by day. Legacy fields default to berries.
- C cycles selected seed; E sows/waters/harvests. Twelve visible wild gathering patches give two seeds once per day; mushroom spores only appear at night. E near a recruited Farmer trades 2 gold for 2 selected seeds. Seed inventories, field species and gathering depletion survive saves.
- Sandbox: continuity unit check, six-crop ecology unit check, syntax and static checks passed. New validation files require explicit force-add because validation/ is ignored; no log/JSON artifacts staged.
- Next: four pet roles / two companion cap, then wolf territory. Ingredient cooking remains pending.

## v5 continuation · checkpoint 3: companions and hunting
- Added four distinct pet textures/roles: rabbit nearby XP, dog 8-damage guard with brief shade distraction, cat finds one gold/part every 24 seconds, crow collects XP at 160px and reports Boss direction. Two-companion maximum, separate taming food costs; deterministic rabbit chance retained.
- Added fleeing deer (+6 meat/+2 hide) and defensive boar (+5 meat/+1 hide); hunting now pays actual meat. Reconnected hunting around the v4 armory melee adapter. Meat is separate from raw crop food, so dog taming consumes hunted resources.
- Pet species, homes and task timers persist; old saves acquire missing wild species while keeping original rabbits and existing companion. No companion progression system added.
- Sandbox: ecology unit checks passed for all taming costs, cap, repeated save migration, dog damage/taunt, cat resource delivery and deer rewards; syntax/static checks passed. Browser rendering, collision/movement and the existing rabbit playtest still require external verification.
- Next required feature: wolf territory. Ingredient cooking and first-wave adjustment follow if time permits.

## v5 continuation · checkpoint 4: wolf territory (required scope complete in source)
- Added shared TerritoryKinds descriptors and Territories controller, with one fixed wolf den away from starting camp, visible boundary/footprints, three guards, outer warning, inner encirclement, bounded chase and return/healing. Wolves use the real weapon hit/projectile and dog targeting paths, while avoiding shade spawning, gold/ember rewards and shelter chewing.
- E dismantles the den in four steps; first damage summons two guards, final removal yields 8 wood/2 parts and remaining pack disperses after 12 seconds. Empty intact dens regenerate one wolf after two days. Den and live wolves persist; knockout preserves wild pack state.
- Wolf drops: meat, hide, deterministic occasional fang. Bench use for fang/hide is the next small integration (not yet implemented in this checkpoint).
- Sandbox: ecology checks cover warning/attack/leash, rewards without night gold, two-day regeneration, save restoration and dismantling; syntax/static checks passed. No browser pass claimed. Required crops, pets and wolf mechanics now authored and committed; external visual/real-input checks remain.

## v5 continuation · checkpoint 5: ingredient kitchen and resource uses
- Added Pantry recipes: crop meal, wheat bread (+70 hunger/+20 HP), mushroom soup (+40 hunger/+10% damage until dawn), pepper+meat spicy roast (+45 hunger/+15% damage until dawn), and plain roasted meat. Kitchen buttons choose ingredients; automatic mode follows selected crop. Existing E cook/wait/collect and Q eat paths remain. Meal buffs use the strongest current food bonus and expire at dawn without stacking.
- Added bench buttons for hide armor (3 hide, +1 armor, once) and fang honing (1 fang/2 parts, +5% weapon damage), connecting wolf/hunting drops to existing persisted card stats. Pantry selection, dishes, buff and armor ownership save with kitchens.
- Sandbox: all ecology/continuity unit checks, changed JS syntax and static checks passed; ingredient costs/outputs, health/hunger, strongest buff, armor and honing covered. External needs real UI cooking/seed/pet/wolf checks plus updated screenshots.

## v5 continuation · checkpoint 6: opening-wave tuning
- Aggressive baseline dawn HP was 65.5, already alive above 60, so selected the narrowest requested change: only first calendar night / first wave count 5→4. Ordinary HP, contact damage, wave 2/3 and nights 2/3 unchanged. Injury replay nights are excluded from the reduction.
- Tightened the main-loop gift boundary so no further combat ticks or placement clicks run after a daytime card offer.
- Sandbox: opening-wave unit check confirms 4/7/9 opening-night waves and unchanged later nights/injury replay. Full ecology/continuity checks, syntax and static passed. Cautious dawn ≥60 and aggressive survival remain explicitly unverified until external full playtests; no simulated HP claim substituted.

## v5 continuation · checkpoint 7: full regression and interaction hardening
- Connected v5 modules to the original class/adapter regression harness. It now passes 62/62, including main-loop pending-gift progression, complete new-state save roundtrip, legacy migration, malformed v5 rejection and saved injury/swap choices. Approximate collision simulation dawn HP is 75.31; this is NOT browser balance acceptance.
- Fixed Farmer seed trades taking priority over nearby ore, walls, fields, furniture or recruitment. Added v5 save validation for crop/pet IDs, resource values, two-pet cap, pending cards, pantry and wolf state.
- Daytime HUD rebuilds can replace nodes between pointer-down and click. Gift and pantry buttons now act on pointer-down (keyboard card selection still supported) so moving daylight does not make controls unclickable.
- Diagnostic now asserts the four repaired behaviors against the same fixture, including visible same-ID pending gifts after Continue and exact mature plots/XP/level. Playtest resolves gifts using the existing real-key helper before ordinary recruitment/harvest; pending growth/save is independently asserted by diagnostic. Extended the separate browser/playtest CDP waits to 30s as well, because their former 5s waits had the same confirmed cold-start issue.
- Sandbox: 62/62 combined logic, ecology unit suite, continuity unit suite, syntax and static checks pass. Browser, real-input balance and six awakening checks remain external; no awakening gameplay code changed.

## v5 continuation · checkpoint 8: crow gold pickup
- Completed the crow's second collection role: four small ground-gold caches are collectible by player at 32px or crow at 160px. Coins visibly glint on the ground and deplete permanently in saves. Cat treasure still returns gold/parts directly. Updated generic companion label to avoid calling a dog/cat/crow a rabbit.
- Sandbox: crow distance/exactly-once/depletion unit check, complete 62/62 regression and static checks passed. No browser render evidence yet.

## v5 continuation · final handoff (2026-12-01)

Implemented and committed independently in .v5-history.git, without push:
- Dawn/pending-gift freeze repair and exact pending choice/XP/level/field restoration, including legacy saves and pending injury choices; external CDP cold-start wait fix included in first commit 45d96bf.
- Six crops with night-only mushrooms, seed foraging/Farmer trades and returned seeds; four distinct pets with two-pet cap; hunting deer/boar and meat; wolf territory with readable boundary, leash, den destruction/alarm, loot, two-day replenishment and persistence.
- Ingredient kitchen, until-dawn food buffs, hide armor/fang honing; crow long-range gold caches; only night 1 wave 1 reduced 5→4.
- README appended controls and verification commands. No new weapon awakening behavior was introduced: the pre-existing six-weapon browser check remains the authority.

Final sandbox verification:
- 37 game JavaScript files pass node --check. All newly added/changed validation scripts pass syntax; both runner shell scripts pass bash -n.
- node validation/v4-logic.mjs: 72/72 class/adapter checks passed, including relevant original v3/v4 cases, v4b cases, pending gifts, full v5/legacy save roundtrips and malformed-state rejection. DOM/tint-dependent v3 checks remain in real-browser suite rather than pretending their service doubles provide rendering evidence.
- node validation/v5-continuity-unit.mjs and node validation/v5-ecology-unit.mjs passed.
- node validation/static.mjs passed: game approximately 1.39 MB (well below 48 MiB), 41 local HTML/CSS references. Existing packaged outputs are byte-identical; out/ must be rebuilt from final source before submission.
- Approximate collision night simulation: cautious dawn 75.31 HP / no knockout. This does not satisfy or replace real-browser cautious ≥60 and aggressive survival acceptance.

External agent must still do, in order:
1. Run `bash validation/run-v5.sh diag` and inspect asserted same-fixture dawn regression (clock/crop progression, ripe stage, visible same pending gifts, XP/level/plots preserved, selection resumes). Then `bash validation/run-browser.sh` for original browser coverage plus six awakenings and new ecology input/screenshots. Or use `bash validation/run-v5.sh all` for the v5 diagnostic, ecology, awakening and both playtest modes, followed by the original browser suite.
2. Run aggressive and cautious full playtests against this exact source; require zero JS exceptions/external requests, all checks passing, cautious dawn ≥60 and aggressive no knockout. Playtest now selects pending gifts via real keys before ordinary daylight interaction; diagnostic separately proves behavior while gifts remain pending. Cold browser startup waits are 30s in every runner transport.
3. Inspect new ecology screenshots in validation/ecology-shots/ (six crops, pet pair, kitchen, wolf tracks), and six awakening shots. Refresh affected submission screenshots/ with actual rendered 1280×720 JPEGs ≤256 KiB; inspect HOME panel scrolling and pointer interactions. No new screenshots are claimed by this sandbox.
4. Review/merge the incremental history commits into submission repo; rebuild deterministic package/dossier twice; run local check --repo --transcripts; include both v5 Codex build sessions in bundle; merge/push/bundle/submit through the established external process, with explicit keypair and credentials kept outside logs/repo. This session made no push or submission.

Deferred to v6 by requested priority: bee/spider nests, bear, inter-species predation and feeding pacification. No additional systems should be added before external regression results are reviewed. If a browser/input failure appears, fix only its demonstrated cause and rerun the affected checks.

## v5c · kitchen recipe pointer repair (2026-12-01)

External failure, copied from `validation/v5-ecology.log` (check 9; preceding eight passed):
```
AssertionError [ERR_ASSERTION]: real recipe button and E start wheat bread
    at check (file:///data/home/makefun/survival/validation/v5-ecology-browser.mjs:6:40)
    at async file:///data/home/makefun/survival/validation/v5-ecology-browser.mjs:32:2
```

Cause found in source and reproduced at the render/state level: the pantry recipe handler already uses `pointerdown`; it is not waiting for a lost click. The recipe lives deep in `.home small`, which has `max-height:172px; overflow:auto`. The browser helper scrolls bread into view before obtaining its coordinates. However, `v3.js` removes/recreates `.v3hud` on every HUD render, even when the base HUD skips rendering and even on the `?shot=cover` route. Its replacement HOME ledger starts at scrollTop 0, so a render between coordinate lookup and mousePressed loses the scrolled recipe position. Finding the button in the DOM does not establish that the later pointer hits it. Acting on pointer-down only solved replacement after pointer-down, not this earlier scroll loss.

The exact kitchen coordinates (1800,1800; player 1800,1825), selected bread and one wheat were also exercised through the actual adapters: no nearby seed forage point, and E cooks bread with cook=4 and wheat=0. The new regression invokes the registered pantry pointer-down handler and main.js KeyE callbacks, then cooks and collects bread. This rules out a recipe cost or E-priority failure for that fixture once bread is selected. Actual browser hit-testing remains for external confirmation; no browser was launched in this sandbox.

Change: new `game/src/v5-kitchen-scroll.js` preserves HOME ledger scrollTop across the complete render chain only while a kitchen is in range. `game/index.html` adds its local script before main.js. No recipe, interaction priority, timing, balance or other gameplay behavior changed. `validation/v4-logic.mjs` exports its existing fixture helpers in one line for the new `validation/v5-kitchen-scroll-unit.mjs`; the latter first reproduces the original scroll reset with DOM services doubled, then checks ordinary/forced render preservation and pointer-down → main KeyE → bread cooking/collection.

Sandbox verification passed:
- `node --check game/src/v5-kitchen-scroll.js`, `node --check validation/v4-logic.mjs`, `node --check validation/v5-kitchen-scroll-unit.mjs`.
- `node validation/v5-kitchen-scroll-unit.mjs`: original render reset reproduced; repaired scroll/selection/KeyE/cook/collect passed; imported original regression harness also passed 72/72.
- `node validation/v5-ecology-unit.mjs` and `node validation/v5-continuity-unit.mjs` passed.
- `node validation/static.mjs` passed: game 1,391,868 bytes, 42 local HTML/CSS references, below 48 MiB; no forbidden constructs or external source references. Existing packaged outputs remain unchanged; this does not mean they were rebuilt from v5c.

External agent must rerun **`bash validation/run-v5.sh all`** in full (diag, ecology, awakening, aggressive, cautious), then **`bash validation/run-browser.sh`**, against this committed source. In particular confirm that real mouse input selects bread after scrolling, E starts it at exactly 4 seconds and consumes wheat, and E collects/Q eats it. Browser input/rendering, screenshots and real playtest outcomes are not claimed here. No push or competition submission performed.

## v5d · ordinary-start HUD crash repair (2026-12-01)

External aggressive failure supplied for this session (verbatim):
```
PLAYTEST ERROR Game did not become ready
FAIL zero JS exceptions during full playthrough :: [{"exceptionId":1,"text":"Uncaught","lineNumber":38,"columnNumber":539,"scriptId":"35","url":"http://127.0.0.1:8080/src/v5-companions.js","stackTrace":{"callFrames":[{"functionName":"EW.HUD.render",...}]}}]
PASS zero external network requests
PLAYTEST 1/3 passed
```

Confirmed cause: base `EW.initV3` in `v3.js` creates `s.pets`, then calls `s.npcs.arrive()` when both `pendingSave` and `capture` are absent. `NPCs.arrive()` announces the first Artisan through `Scene.message()`, which synchronously calls `s.hud.render(true)`. The outer bosses init wrapper has not resumed yet, so `s.bosses` is still undefined. The companions HUD reaches `s.bosses.active` and throws before initialization completes. The HUD constructor's earlier render has no pets and returns safely. Cover capture and saved-start initialization skip this arrival, explaining why those routes did not expose the crash.

The new Node regression uses the shipped initV3, NPC arrival, Scene.message and HUD render adapters with DOM/Phaser services doubled. Before the fix, `node validation/v5-startup-unit.mjs --repro` reproduced the TypeError with `v5-companions.js` and `arrive` in the stack, both without and with the kitchen-scroll wrapper. That flag records the pre-fix expectation; the normal regression command below is for repaired source. Kitchen-scroll invokes its captured render exactly once and has no init wrapper; changing its presence does not change this early render. This establishes a pre-existing initialization-order defect rather than evidence that v5c introduced an extra render. The earlier external v5b successful run alone cannot establish which startup state it exercised.

Runtime change is one optional-access character in `game/src/v5-companions.js`: `s.bosses.active` → `s.bosses?.active`. This is the explicitly requested minimal guard at the confirmed failure point. All new test logic is in `validation/v5-startup-unit.mjs`; no additional runtime file or script wiring is needed. No features, tuning or initialization order changed. The regression also checks exactly one arrival render in this window, completion of bosses/pantry initialization, preserved crow Boss direction/distance text, valid post-init save snapshot, and no arrival render on cover/saved startup.

Audit: reviewed all v5 init/render/save wrappers. Crops, territories and pantry HUD adapters guard their own uninitialized subsystems. Their init wrappers create systems or register input handlers after inner initialization returns; those handlers are not invoked in the synchronous arrival window. The continuity offer/restore renders occur outside fresh-start initialization. Neither the arrival/message/render chain nor the v5 init wrappers invoke Save.snapshot; instrumentation confirmed zero snapshot calls during initialization and render. The direct bosses snapshot access in `bosses.js`, and garden/territories/pantry snapshot accesses, therefore remain unchanged. Post-init snapshot validity is checked by the new regression and full save regression.

Sandbox verification passed:
- `node --check game/src/v5-companions.js`, `node --check game/src/v5-kitchen-scroll.js`, `node --check validation/v5-startup-unit.mjs`.
- `node validation/v5-startup-unit.mjs`: actual ordinary initialization completes with/without kitchen-scroll; cover/saved init, crow scout and post-init save checks pass (also imports the 72/72 original logic harness).
- `node validation/v4-logic.mjs`: 72/72 passed.
- `node validation/v5-continuity-unit.mjs`, `node validation/v5-ecology-unit.mjs`, `node validation/v5-kitchen-scroll-unit.mjs`: all passed, including kitchen scroll, registered recipe selection and KeyE cooking/collection regression.
- `node validation/static.mjs`: passed; game 1,391,869 bytes, 42 local references, below 48 MiB. Existing packaged outputs were checked but not rebuilt from this source.

External agent must rerun against this exact committed source:
1. `bash validation/run-v5.sh aggressive`
2. `bash validation/run-v5.sh cautious`
3. `bash validation/run-browser.sh`

Confirm ordinary no-shot startup reaches gameReady, zero JS exceptions/external requests, and the required full-playthrough results. Browser execution, real input, screenshots and external pass results are not claimed by this sandbox session. No browser/server was launched, no push or competition submission performed. Generated validation logs/JSON and session/history metadata are excluded from the incremental commit.

## v5e · E 键采集抢占资源节点修复（2026-12-01）

外部原始浏览器套件在第 2 项失败，后续检查未运行；失败原文：
```
AssertionError [ERR_ASSERTION]: tree keyboard harvesting yields inventory
    at check (file:///data/home/makefun/survival/validation/browser.mjs:17:52)
    at file:///data/home/makefun/survival/validation/browser.mjs:30:2
```

根因：v5-crops 的 Player.interact 包装器在原交互链之前调用 forage；旧 forage 只找 60px 内首个当日可采点，不比较资源距离。固定树 (963,1075)、玩家 (963,1103) 相距 28px，附近辣椒点也在范围内，首下 E 被采集消耗，三下只能砍树两下。外部诊断所报树 hp 3→1、木材 18→18、最后消息 `Foraged 辣椒 Pepper · +2 seeds · harvest returns 1` 与源码相符。

本轮唯一运行时代码修改在 game/src/v5-crops.js 的 forage：选择 60px 内最近的有效采集点，调用现有 worldMap.nearest 比较最近存活资源节点；节点更近或同距时返回 false，交回原 E 交互链。现有 nearest 同时覆盖树、石、浆果和矿石，不另建距离/存活规则。每日一次、+2 种子、夜间蘑菇、采集距离、冷却、资源采收和全部数值均保留；没有新增功能。

新增 validation/v5-interaction-unit.mjs 使用现有真实游戏类、普通启动入口及 main.js 注册的 KeyE 回调，仅替换 Phaser/DOM 服务。在修复前运行，该测试首先复现首下 E 后树 hp 仍为 3（预期 2）；修复后 9/9 通过：固定树三次 E 每下减血、最终死亡并 +5 木材且辣椒未采；更近的树/石/浆果优先；更近采集点优先；多个采集点按最近有效点选择；同距资源优先；无存活节点时每日采集 +2 且次日恢复；蘑菇夜间限制与冷却不变。

沙箱内验证全部通过：
- `node --check game/src/v5-crops.js`、`node --check validation/v5-interaction-unit.mjs`。
- `node validation/v5-interaction-unit.mjs`：新增交互 9/9，导入原逻辑套件 72/72。
- `node validation/v4-logic.mjs`：72/72。
- `node validation/v5-continuity-unit.mjs`、`node validation/v5-ecology-unit.mjs`、`node validation/v5-kitchen-scroll-unit.mjs`、`node validation/v5-startup-unit.mjs`：全部通过。
- `node validation/static.mjs`：通过；game 1,392,116 字节，42 个本地引用，低于 48MiB，未发现禁用动态执行或外部源引用。既有打包产物未重建，不能视为包含本轮源码。

外部代理仍需对本次提交重跑 **`bash validation/run-browser.sh` 全量**，不能只跑失败项；确认树键盘采集及后续全部检查。按用户提供的外部结果，修复前版本激进/谨慎试玩均已 69/69（黎明 HP 71.39/76.21），这不是本会话执行的结果，也不证明本次变更后的结果。本轮改变 E 交互链路，应再跑 `bash validation/run-v5.sh aggressive` 和 `bash validation/run-v5.sh cautious`，确认完整试玩、零 JS 异常/外部请求及生存指标；建议同时复核 `bash validation/run-v5.sh ecology` 的真实采集输入。本轮未启动浏览器或试玩，不声称任何沙箱外验证通过。仅增量提交运行时修复、新测试和本报告；日志/JSON/历史元数据不纳入提交；没有 push 或比赛提交。

## v6 最终轮开发交付（2026-12-02 CST；本节覆盖早期版本数值）

本轮只进行开发、沙箱内静态与逻辑验证，所有增量提交都写入 `.v6-history.git`。真实 `.git` 未写，未 push，未启动浏览器/监听服务，未打 bundle，未提交 make.fun。截图仍是 v5 的已提交真实渲染图，须由外部代理重新生成并提交；不能把本节中的逻辑检查当作浏览器试玩结果。

### 已实现 1–7

1. 新游戏地图 **3840×3360**，相机缩放 **0.88**；新游戏随机 32 位种子，并在 World 内转为无符号数以符合存档格式。截图路由仍用 **82731**。生成 **580 个成功放置的树/石/浆果节点 + 9 个既有手摆营地节点**；矿石 **58 个随机 + 1 个固定**，另有水晶 **8**、煤 **16**。种子 82731 的资源总数 **672**：树 447、石 85、浆果 57、矿石 59、水晶 8、煤 16。家园周围 240 清空区保留，固定手摆资源保留。建造、怪物刷新与宠物移动边界均使用地图宽高。
2. 河中心为 **2370 + sin(y/345)×142.5**，河宽保留原等级；垫脚石移到新河流，1204 附近有可通行的渡河带并清理随机树。旧池塘在新地图为 **(997.5,650)，半径210**：比例位置 (997.5,1050) 会覆盖原坐标营地，故向北避让400；工作台、火堆、出生点与手摆资源已验证在干地。**旧档仍为2560×2240、河中心1580、池塘(665,700)/140**；另直接对比了原760b0ba的树/石/浆果坐标，逐项一致。
3. 每图 **2–3 个新增湖泊**，独立种子流，椭圆半径 rx 115–180 / ry 85–140，湖面阻挡玩家。E 湖岸菜单喝水 +10 饥饿，或装1生水；厨房1生水→开水，Q饮用 +25饥饿/+5HP。工作台钓竿 **2木+1丝**；抛竿等 **2–5秒**、提示BITE后 **3秒**内E收竿，走离38像素取消，过早收竿无收益。升级钓竿等待时间除以1.5。
4. NPC 的 E 菜单有挖矿/种田浇水/钓鱼/守家；工匠挖矿、农民种田效率×1.5，农民支持卡继续生效。白天按指令移动生产，夜间回防，战斗职业保留原攻击加成。每人每日从箱子吃 **1份食物**，缺粮停工并标记饿；补粮即恢复，读档不重复收费。同日每个生产 NPC **最多2金币**进箱子；五人均派生产任务时 **最多10金币/日**，玩家E箱子手动收取。生产周期：挖矿25秒、钓鱼30秒、田务28秒，职业效率另计；NPC钓鱼每周期存3食物（农民4），采矿每周期存2矿物并敲矿1点。守家不产生产金币。家园新增初始供给箱，J可在箱子附近一次存5食物。白天升级选择期间，NPC、烹饪、钓鱼和新生态服务继续推进；夜间选择继续暂停战斗。
5. 西南边缘的同场景小镇，围栏开口、4个摊位和琥珀色路标。地图坐标由种子决定，HUD可查。商人支持真实金币扣款、购买效果及指定资源回收；买卖无无损刷金套利。
6. 矿物三种：矿石5击得4；水晶6击得2；煤4击得3，工具升级减少所需击数。工作台熔炉建筑 **8木+12石+2零件**；E **1矿石+1煤**，4秒后E取1金锭，熔炉附近J卖 **5金币**。原 **2矿石→3金币** 仍在工作台。厨房自动烧1煤把4秒缩为2秒。水晶3个可切任意一种宝石。每把现有武器一个可换宝石槽，换下旧宝石消耗；红=命中后2.1秒燃烧、每秒3额外伤害，蓝=2秒速度×0.6，绿=实际伤害10%回血，黄=25%概率双倍伤害；附魔只由玩家武器调用，不给NPC/陷阱偷加效果。近战、弹射物和法杖均接入。
7. 新增可采苹果树15、草45、花28、夜生蘑菇18；苹果+4食物，草+2纤维，花+2花瓣，蘑菇+2蘑菇孢子种子，均每日恢复。绳索3纤维或2丝，花茶2花瓣→10HP。松/橡两种砍伐外观、产量一致。环境鸟17只含麻雀/乌鸦/唯一金鸟；金鸟靠近65px给1金羽毛且不重复，宝石商收10金。野乌鸦会在附近的宠物乌鸦周围绕飞。花旁28只蝴蝶，湖/池塘岸每处3只青蛙，可E抓得3食物并次日恢复。

### 钓鱼盲盒与小镇价格

盲盒总权重100%：普通鱼60%（+4食物）、虾25%（+3食物）、海龟12%（+8食物/+1皮）。特殊/杂物合计3%，内部4种等权，即各0.75%：金鱼+10金；宝箱+2水晶/+1红宝石；旧靴子+1零件；漂流杂物+2木/+1矿。每次尝试计数存档，读档不能重掷同一次结果。

| 商人 | 售卖内容与价格（金） | 回收单价（金） |
|---|---|---|
| 材料 | 5木6；5石6；2矿石3；1零件5；2浆果种子2；2小麦种子2 | 木1、石1、矿1、零件2、食物1 |
| 工具 | 采集升级18/次、最多2次；锤子10；钓竿8；钓竿升级12、最多1次 | 不回收 |
| 宝石 | 红/蓝/绿各15；黄18 | 水晶4；金羽毛10 |
| 宠物 | 宠物粮4；项圈12；已驯狗25；已驯乌鸦25 | 不回收 |

宠物粮使一次驯服必定成功，仍限2个伙伴。项圈把狗咬伤害8→12。钓竿升级状态单独存档，重复买普通竿不提供升级效果。旧物资交换、宠物和作物系统继续离线运行。

### 兴趣点、蛛巢与扩展项取舍

每图 **2–4个**兴趣点，独立种子坐标，远处有高亮柱。营地一次给6木/6食物/2零件；遗迹一次永久生命上限+5并显示背景短句；井可喝水，花1金许愿，40%回血10、20%返5金、40%无结果（次数存档）；猎屋一次10木/6食物/2零件并恢复旁边工作台。每图3蛛巢，每次E得2丝，3次拆完，最后一次另+2丝，合计8丝；扰巢10秒有蜘蛛群视觉和110px范围的3伤害/1.5秒，拆毁停止，远离可避开。

固定验证种子 **82731**：小镇中心约 **(341,2977)**；湖泊中心约 **(1923,2199)/(507,1114)/(3363,1109)**；兴趣点：营地 **(1657,2872)**、遗迹 **(2889,2455)**、井 **(1878,1483)**、猎屋 **(3449,1645)**；蛛巢 **(632,505)/(1720,533)/(3091,2788)**。其他种子按算法改变，位置随新状态保存。

**未做/已砍**：蜂巢、蜂蜜、熊、流星雨、流浪商人、暴雨、鹿群迁徙、随机蘑菇圈；这些延伸随机事件触发概率均为0。本版蘑菇为日夜相位资源。没有新增口渴条、矿洞或新场景。蛛群采用范围攻击的轻量巢穴机制，未加入独立蜘蛛战斗AI。

### 本会话验证与外部交接

- `node --check` 全部 game JS（含本地Phaser）及新增验证脚本通过；shell runner `bash -n`通过。
- `node validation/v6-logic.mjs` **25/25**：包含300个种子的湖/小镇/蛛巢/植物/青蛙/兴趣点干地与边界检查、钓鱼闭环、NPC饥饿/切令/产币/读档、四商人交易、三矿/熔炉、4附魔、生态/兴趣点、3840区域建造、旧档、坏档、升级期间S保存、营地避水和防套利。另有购买钓竿升级及宝石默认键的定向存档检查通过。
- `node validation/v4-logic.mjs` **72/72**；旧版夜一近似碰撞模拟黎明HP **75.31**（不是浏览器试玩）。`v5-interaction-unit.mjs` **9/9**，v5 continuity/ecology/kitchen-scroll/startup单测通过。旧回归测试VM把新游戏随机源固定为原验证种子82731，生产环境仍随机；没有修改验证用固定种子值。
- `node validation/static.mjs --source-only`通过：48MiB上限、离线引用、禁用动态执行、截图尺寸/字节等源码检查。仅允许main.js那一个新游戏随机表达式；其他模拟仍由种子驱动。**source-only不检查现有out产物，也不代表新dossier已构建或重复一致**。
- 新增 `validation/run-v6.sh`：diag / ecology / awakening / aggressive / cautious独立阶段；无set-e，all会继续并分别记录退出码。CDP复用300次×100ms冷启动重试；resolveGifts仍轮询最多5秒、排空后沉淀2秒。diag包含新增完整v6浏览器用例；两种试玩在原playtest-v4基础上追加12项v6检查（含24px地形洪泛可达性、横穿基础26.48秒、采集/经济/矿物/存档等）。
- `?shot=cover/night/build/pack/homestead/awakening`保留，新增 **lake/market/wilds/relic**，全用固定82731，静态拍摄也绘制环境生物。
- 外部代理仍须跑 **run-browser.sh全量** 和 **run-v6.sh五个阶段**；复核新地图真实横穿、湖/小镇绕障碍可达、夜一两种玩法黎明HP≥60、零JS异常/外部请求；更新4张1280×720且≤256KiB截图、最终打包两次并验证dossier字节相同、thinking_reproduces未写≤40%、本地check和Force_Last最终提交。上述浏览器/截图/打包/提交步骤本会话未执行，不能声称已通过。

最终源码静态清单：game 57个文件、约1.45MB（远低于48MiB），53个本地引用；48个game JavaScript文件均通过node --check。另在Node服务替身中执行了全部10个截图入口和12项v6试玩断言，均通过；这些仍不代表真实浏览器渲染或实机可达性验证。

## v6b 修复与诊断交接（2026-12-01 UTC；第4轮目标保持 2026-12-02 06:00 CST）

本轮仅向 `.v6-history.git` 增量提交。没有操作真实 `.git`、push、提交 make.fun 或构建 bundle。没有启动浏览器；截图仍为原来的4张v5截图，不能当作本轮渲染验证。README未改，未直接读取两个禁止读取的许可文件。

1. **招募与成熟作物 E：已修复真实根因。** 原来的 `v6-core.js:41–47` 已做严格距离比较，构造草/访客近远及同距案例都通过，不能把故障归因于缺少该比较。用实际种子3384086517、7910812和日志中的访客位置复现：V6最近目标为空、最近旧目标为10px外的访客，但旧 `SeedGarden.forage()` 抢走E，消息恰为两份日志中的 `Foraged 浆果 Berry`，旁边种子点分别约57.48px、43.04px。新增 `game/src/v6-interaction.js:1–14`，让旧采种包装也与共享旧目标比较距离；访客/地块等更近或同距时返回旧交互链，种子更近时继续采种。`game/index.html:4` 仅增加本地脚本接线，NPC代码、招募价格、采收收益未改。新增 `validation/v6b-interaction-unit.mjs`：修复前7/12，修复后12/12；后加入真实键盘回调的升级阻塞复现，总计13/13。

   谨慎日志还有独立的测试状态问题：`V5_DAYLIGHT_STATE` 和收获时仍有3张升级卡。迁移到Boss遗留XP附近可以在先前排空后再次触发选卡，`main.js` 按设计不接E；逻辑测试复现“移动拾XP → E被挡 → 真实Digit1选卡 → E招募并精确扣10金”。`validation/playtest-v4.mjs:176–180、202–205` 在移动到访客/地块后等待拾取结算，并排空新出现的卡，再按E；没有解除游戏的选卡保护。

2. **厨房断言：尚未确诊浏览器命中问题，已准备精确诊断，未猜改游戏/断言。** 旧 `v6-browser.log` 只给出整个布尔式false，无法判断4个值。测试使用 `?shot=cover`；新增 `validation/v6b-kitchen-unit.mjs` 在真实注册的pointer-down和main KeyE回调、相同(1800,2200)夹具下得到 `{dish:"water",cook:2,rawWater:0,coal:0}`，再运行12帧capture更新仍严格等于2，E收集/Q饮用也正确。5/5逻辑测试通过。因此不能无证据改成范围断言，也没有修改烹饪游戏逻辑。

   `validation/v6b-water-probe.mjs` 和 `validation/v6-browser.mjs:1、71` 仅增加 `WATER_PROBE`：点击前、点击后、E后，记录selected/dish/cook/rawWater/coal、capture/paused/choices、实际pointer目标、按钮矩形/滚动位置、最近目标及原cook实际调用。原四项严格断言保留。沙箱外运行diag即可定位。已在会话中请求外部代理返回三行输出；截至本交接尚未收到。若漏点按钮，Node复现的特征是dish=meal、cook=2、rawWater=1、coal=0；这只是鉴别特征，不是对真实浏览器失败的确诊。

3. **夜一约32HP：完成规则对照，未改平衡；真实浏览器差异仍待定位。** 新增 `validation/run-v6b-night.sh`、`v6b-night-harness.mjs`、`v6b-night-diagnostics.mjs` 和 `v6b-night-compare.mjs`。仅从760b0ba读取索引列出的自有JS/HTML；同一1/60控制器、同一近似碰撞积分器记录伤害次数/来源、篝火/进食/卡牌/黎明回血、敌人总数/峰值、击杀、等级与倒地。对3个种子，各运行持续走位与0.44/0.9秒接敌输入间隔，共9组；再把v6几何固定为各自v5几何（含移除额外箱子的碰撞差异），**9/9完整指标逐字段完全一致**。这支持没有发现无附魔状态下weaponHit、宝石包装或update接线导致的战斗数值退化，不代表所有武器和附魔都已穷尽。

   持续走位控制器的正常地图数据如下（全部无倒地、敌人生成21；进食回血均0；黎明回血均15）：

   | 种子 | v5 / v6 HP | v5 / v6 命中 | v5 / v6 吐弹伤害 | v5 / v6 篝火回血 | v5 / v6 击杀 |
   | --- | --- | --- | --- | --- | --- |
   | 82731 | 75.310 / 95.614 | 8 / 6 | 64 / 47 | 24.310 / 27.614 | 20 / 19 |
   | 3384086517 | 106.105 / 97.780 | 7 / 8 | 56 / 64 | 27.105 / 26.780 | 20 / 19 |
   | 7910812 | 66.638 / 67.000 | 9 / 6 | 72 / 48 | 23.638 / 0 | 21 / 16 |

   原72项回归里的75.31来自 `v4-logic.mjs` 的固定文件清单，它**没有加载v6模块**，不能代表扩展地图的实际试玩。种子会改变卡牌、几何和路径；接敌控制器甚至会在两版中均倒地，不能把它当作浏览器试玩等价物。Node没有渲染，不能认定低帧率是根因。新增 `v6b-combat-probe.mjs`，在外部两档试玩打印 `NIGHT_PROBE`，记录实际帧时、慢帧、模拟步数、真实伤害来源/各类回血/生成数/击杀/卡牌。`playtest-v4.mjs:35–40` 新增可选 `PLAYTEST_SEED=82731`（仅测试页的预加载Math.random夹具；生产种子逻辑未改），供固定种子复跑。本轮没有把未知差异归结为环境问题，也没有调任何战斗/回血数值。

4. **旧河坐标：已修测试。** `validation/browser.mjs:22` 只把旧常数表达式改为 `worldMap.riverX(1100)`。Node确认旧探针无水、当前河中心探针有水，游戏水域未改。浏览器全套能否通过仍须外部重跑，沙箱内未声称66项已通过。

5. **篝火点击：已加固测试，外部待复核。** 当前试玩原本已经调用 `findSpot()`，日志的550,300是动态返回值，并非写死的篝火点。预检之后 `click()` 会先移动鼠标并等待150ms，其间跟随相机仍可能移动，旧屏幕点的世界坐标可以改变；现有日志不足以确认这是唯一原因。`validation/playtest-v4.mjs:67–81` 保留动态找点，在真实pointer移动后重新执行placement判定并检查所选配方，再点下；有上限地重新找点，失败会输出 `BUILD_RETRY` 与游戏消息。没有修改45px节点避让或任何放置规则，没有绕过真实点击。

本轮沙箱内验证：49个game JS全部 `node --check` 通过；新增v6b mjs、修改的browser/playtest mjs语法与night runner的`bash -n`通过；`validation/static.mjs --source-only`通过（58个game文件、1,452,138字节、54个本地引用；未构建/检查out）；v6-logic **25/25**、v4-logic **72/72**、v6b-interaction **13/13**、v6b-kitchen **5/5**、夜一同几何完整指标比较 **9/9**。combat probe在Node VM中验证编译及伤害/进食/刷怪观察不改变对应效果。具体夜一原始数据与日志以 `validation/v6b-night-*` 为准。没有覆盖写入原沙箱外失败日志；旧结果JSON不是新浏览器通过证据。

新增修复/诊断提交（本交接文档提交另见git log；完整列表会写入最后生成的codex-last-message.txt）：

d9698b5 — 旧采种让位于更近招募/成熟作物。
40372df — 浏览器水域探针使用当前河坐标。
e84f253 — 移动真实鼠标后重验动态建造点。
eda71ed — 厨房四条件及实际指针派发诊断。
ffe37d1 — 访客/地块迁移后处理新拾取XP产生的卡牌。
f579f40 — v5/v6夜一规则对照及浏览器帧时/伤害探针。
cd61f4f — 冻结厨房输入与配方5项回归。
a495e99 — 外部试玩支持测试专用固定种子。

外部代理续跑清单：

- 优先 `bash validation/run-v6.sh diag`，取三行 `WATER_PROBE` 定位厨房实际失败条件，**再**决定改点击/HUD/游戏或测试；现阶段厨房浏览器失败仍未修完。修复后diag全量重跑，不能停在原26项。
- `bash validation/run-browser.sh` 全套，确认水域首项通过、后续套件执行到底并重新输出四张截图；核对4张均来自当前v6b、1280×720且≤256KiB，当前磁盘截图仍旧。
- `bash validation/run-v6.sh all`（diag/ecology/awakening/aggressive/cautious），确认招募加人且精确扣款、成熟作物+3food、实际点击篝火成功、后半段v6行为/存档/旧档/10个截图路由都执行、无JS异常和外部请求。
- 单独保存两档的 `NIGHT_PROBE`；再用 `PLAYTEST_SEED=82731 bash validation/run-v6.sh cautious` 和aggressive进行受控复跑。若要与v5浏览器对照，在外部单独的760b0ba工作副本中接入相同观察器/控制器，不能改此目录真实.git或把Node数据当浏览器证据。帧率/输入延迟归因必须基于这些实际观测。
- 本轮未处理其他旧试玩预期与v6劳动喂食/切令机制的潜在不匹配；如仍报旧worker断言，先诊断，不能默默豁免。打包、push、make.fun提交继续由外部代理负责，本轮没有执行。

## v6c 测试侧修复交接（2026-12-02 02:08 CST 前完成验证）

本轮基线为 `.v6-history.git` 的 `0cc155e`。所有增量提交仅使用该历史库和明确文件路径。**game 目录改动为 0 行**，未改采集、烹饪、喂食、交互优先级、收益或夜一平衡；没有操作真实 `.git`、push、提交 make.fun 或构建 bundle。README 未改，两个禁止读取的许可文件未直接读取。没有尝试启动浏览器/serve.ts，截图仍是旧 v5 的四张。

1. **厨房漏点：修复测试，游戏不动。** 已读取 `validation/v6-browser.log` 的三行 WATER_PROBE：按钮滚动后 top=480.89，实际点击 y=448.89，selected 保持 auto；之后 E 煮 meal、coal 1→0、rawWater 不变。`validation/v6-browser.mjs:2、8–10、69` 接入新 `v6c-pointer.mjs`：先 instant 滚动，再每 50ms 重新查询当前 DOM/矩形，连续两次稳定才按当前中心点派发真实鼠标事件；最多 12 次，目标缺失/越界/不稳定明确失败。烧水前另外断言 selected===water；原 dish/cook/rawWater/coal 四个严格断言及 WATER_PROBE 保留。新测试模拟滚动和 32px 布局位移，验证点击新中心 y=492.89，以及三种失败边界，4/4。

2. **浏览器树检查：固定节点夹具与随机地图不匹配。** `browser.mjs` 首次 load 是普通新游戏，实际使用随机种子，不是固定 cover。Node 按旧坐标 (963,1075)、落点 y+28、3 次 E 检查 300 个种子，其中 19 个未采完指定树；如种子 15 实际更近的是 (947.83,1126.39) 浆果，种子 25 更近的是 (943.23,1104.79) 另一棵树。固定树本身仍在，不能据此认定游戏采树坏了。`validation/browser.mjs:5、25–32` 改用新 `v6c-gather-fixture.mjs` 动态选干地落点，要求该节点确为最近节点，并避开会先接走 E 的箱子/厨房/工作台/访客/地块/采种等目标；原“节点耗尽且库存增加”断言保留。真实键按住 70ms，键间等待 400ms；冷却仍按原测试惯例清零，未把无等待猜定为唯一根因。

3. **两档岩石/浆果失败：已用实际种子复现箱子抢 E。** 从 NIGHT_PROBE 读得 aggressive=555365197、cautious=302183639。原 gather 已经直接传送，不是走不过河：两种种子都选中 rock=(1340,1210)、berry=(1285,1130)，落点 y+28 在初始箱子 (1275,1230) 的 77px 范围内，地面无水，E 打开/关闭箱子，节点 HP 不变。旧 Kitchen 包装优先于普通采集，这是测试选点歧义。`validation/playtest-v4.mjs:5、51–59` 复用动态安全落点，保留真实 E、增加键间等待，并打印 GATHER_PROBE（种子/目标/玩家坐标/距离/HP/耗尽/升级卡/消息）；断言还要求所选节点确实耗尽。新采集回归 30/30：8 个种子×3 类精确收益、2 个固定树反例、4 个实际种子箱子反例。

4. **激进招募/浇水：测试调整接近方向并有限重试。** aggressive 实际 day-2 访客为 (1296.4108,1198.4277)，原落点 (1296.4108,1208.4277) 离箱子仅 30.39px；连续 E 四次仍无法招募，只反复切箱子。cautious 访客 (1344.8626,1124.5703) 旁无此干扰，一次即可招募。由此不能只盲加 E 次数，也没有证据要修改 V6 植被让位逻辑。新增 `v6c-interaction-tools.mjs` 从目标周围 10/35/60px 干地找接近点，避开箱子/工作台/信标及更近 V6 目标；不清场、不移动地块/访客（旧测试既有的信标旁访客搬移保留）。`playtest-v4.mjs:6、95–101、184` 对播种/浇水/招募按状态检查后发送真实 E，等待 400ms，最多 8 次，成功立即停；遇新升级卡走原真实选卡流程。INTERACTION_PROBE 记录每次尝试与消息。新回归 7/7，包括实际两档精确扣 10 金、近箱地块浇水、草采完后第二次 E 浇水、上限和成功后不多按。

5. **v4 白天经济夹具：补食物还不够，另有箱子和职业任务差异。** 原两条用例在 v6 都新建第二个箱子，但劳动系统使用 `kitchen.chest` 返回的第一个家用箱子；后者空食物，NPC 全 hungry。V6 的 Mage/Archer/Warrior 白天默认 guard 不产币，Farmer 每次工作要积累 28/1.5 秒，Artisan 当前产物为箱中矿物，不再自动赠 2 parts。新 `v6c-worker-cases.mjs` 复用真实家用箱子：上限用例备 5 食物，给 5 种职业明确安排可生产的 fish 任务并放在真实工作点，各 work 100 次，仍严格要求箱中恰 10 金、玩家 0 金、每人 fed 且 income===2；生产用例备 2 食物，Farmer 工作累计 20 秒、Artisan 6×8 秒在真实矿点工作，检查 watered、ore≥2、无免费 sword、parts 保持 v6 初值、食物恰耗 2。legacy 无 labor 分支保留原 parts===2 和工作规则。`v4-cases.mjs:2、13–14` 仅接线，并打印 WORKER_INCOME/PRODUCTION_PROBE。

   走查还复现了后续 `v3-cases.mjs` 的旧劳动断言：改为 v6 喂饱后 Artisan 采矿、Farmer 播种浇水→自然生长→收获进箱子的完整闭环；夜间三战斗职业夹具备 3 食物。legacy 分支仍验证旧规则。另 `browser.mjs:21、74` 把 New Game 建筑数写死为 5 改为与首次新游戏建筑种类清单严格比较，兼容 v6 初始箱子。劳动新回归 13/13，包含实际 cover 入口及 3 个缺粮负对照。未用“给玩家初始 2 parts”掩盖错误期望；最终测试从真实初值 0 开始。

6. **夜一数值保持不动。** 本轮没有修改任何 game 文件，未扩展 v6-interaction/植被规则，也未重调战斗/回血。之前同地形 9 组对照结论保留，本轮没有重跑并冒称新增对照证据。

最终沙箱验证可复跑 `bash validation/run-v6c-logic.sh`，原始输出保存为 `validation/v6c-logic.log`。本轮完整运行 exit=0：game JS `node --check` **49/49**、validation mjs 语法 **40/40**、`static.mjs --source-only` 通过（58 game 文件、1,452,138 字节、54 引用；未校验 out 产物）、v6-logic **25/25**、v4-logic **72/72**、v6b-interaction **13/13**、v6b-kitchen **5/5**、v6c-pointer **4/4**、v6c-gather **30/30**、v6c-interaction **7/7**、v6c-workers **13/13**。DOM/Phaser/物理为服务替身的测试不是浏览器命中或实机可达性证据。已有外部失败日志和 browser/playtest 结果未改写成“通过”；工作区原有结果文件变更未混入修复提交。

本轮功能提交（每行一个 hash；最终验证/交接提交见 codex-last-message.txt）：

11e3576 — 滚动稳定后重测矩形点击厨房配方。
d67a4ba — 浏览器套件动态选择无歧义采集节点。
13c7fc2 — 试玩采集避开箱子并记录落点证据。
5721e46 — 招募/地块选择接近方向，按状态有限重试 E。
a1dc634 — 喂饱劳动夹具并观察实际家用箱子。
ae4fe8a — V6 Artisan 保持 parts 初值，避免旧赠零件预期。
5efb0b6 — 后续旧浏览器劳动用例和初始建筑清单兼容。
2843c24 — 保留固定树反例及真实 cover 劳动入口回归。

### 外部代理/04:30 唤醒续跑清单

本轮已完成上述测试修复，未完成的是**沙箱外浏览器确认和新截图**，原因是本会话按约定不启动受限浏览器/监听服务器。新故障须先读探针，不能以 Node 通过替代外部通过，也不要调夜一数值。

1. `bash validation/run-v6.sh diag`：必须执行完厨房及后续 v6 用例，核对 WATER_PROBE selected=water、点击中心在当前矩形内、dish=water/cook=2/rawWater=0/coal=0，保留零 JS 异常/外部请求检查。
2. `bash validation/run-browser.sh`：确认树/石/浆果都真实 E 耗尽，New Game 和全部 v3/v4 用例执行到底；同时执行 runner 内 awakening/ecology。浏览器总检查数新增了 3 个选点检查，不应写死旧总数。
3. `bash validation/run-v6.sh aggressive`：保存 GATHER_PROBE、INTERACTION_PROBE、WORKER_*_PROBE、NIGHT_PROBE；核对招募 +1 人且只扣一次精确价格、浇水后作物继续自然成长，经济上限仍严格 10。
4. `bash validation/run-v6.sh cautious`：同样全量执行、保留证据。可另用 `PLAYTEST_SEED=555365197` / `302183639` 复现本轮实际失败种子，或按 v6b 清单用 82731 做受控夜一对照。随机种子与测试等待改变会影响实际夜一结果，不能据此改平衡。
5. `node validation/static.mjs --source-only`。四张截图必须由当前 v6c 重新导出，确认 1280×720、各≤256KiB；旧 v5 图不能算新验证。外部代理按既有流程自行构建重复产物后，再跑完整 `node validation/static.mjs` 检查 out/dossier 一致性。打包、make.fun 提交、push 继续留给外部代理，本会话未执行。

若仍失败：保存失败种子、玩家/目标精确坐标、距离、HP/状态、当前消息、升级卡数和实际指针命中。若 INTERACTION_PROBE 根本没出现，先检查是否找不到安全接近点；若节点 HP 不减，先看附近箱子/工作台等旧交互，而非修改采集游戏逻辑。
