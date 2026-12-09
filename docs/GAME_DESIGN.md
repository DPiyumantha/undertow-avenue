# Undertow Avenue: game design

All numbers come from the current code (`game/src/4_game.js` unless noted). Distances are in metres, speeds in m/s.

## Premise

A tsunami has flooded Manhattan. The player drives a small orange rescue boat north up Seventh Avenue from W 34 St, through wreckage and collapsing buildings, with the tsunami wall chasing from behind. The run never ends: the score is how far you get. It is an endless runner with free side-to-side steering, not lanes.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Steer | A / D, ← / → | Drag anywhere (58 px of drag = full lock; the anchor follows your finger) |
| Boost | Shift, W, ↑ | Hold the round Boost button |
| Brake | Space, S, ↓ | none |
| Pause | P, Esc | Pause button |
| Mute | M | Speaker button |
| Start / restart | Space or Enter on the start and result screens | Buttons |

The game pauses itself when the window loses focus or the page is hidden.

## Moment-to-moment

- **Speed:** cruise rises with distance from 23 to 50 m/s (`23 + 27·(1 − e^(−d/3600))`). Boost adds 15 m/s. Braking drops to 62% of cruise.
- **Boost bar:** starts half full and drains at 0.38 per second (a full bar lasts about 2.6 s). It refills from fuel cans (+0.5), near misses (+0.12) and jumping over an obstacle (+0.25).
- **Hull:** 5 bars. Life rings restore 2.
- **The tsunami:** shown on the HUD as "Wave". The gap starts at 62 m. It grows when you go faster than 93% of cruise and shrinks when you are slower (crashes cut your speed). The maximum gap shrinks from 95 m to 62 m as difficulty rises. Under 6 m, the wave takes you.
- **Waves and jumps:** the water surface is real geometry the boat rides. Big rolling waves come down the street at you. Rise up a wave fast enough and the boat goes airborne, which lets it clear obstacles. Hitting a big wave sideways (steering hard) costs 1 hull and throws you sideways.
- **Walls:** steering into building fronts at speed costs 1 hull. Brushing them just slows you. Cross streets are open water.
- **Difficulty:** `1 − e^(−d/2600)`. It raises obstacle density, wave height and frequency, and narrows the guaranteed safe path.

## Hazards

| Hazard | Appears from | Damage | Notes |
|---|---|---|---|
| Floating cars and taxis | start | 1 | Some drift sideways |
| Shipping containers | start | 1 | |
| Wooden crates, hot-dog cart | start | 0 | Slow you a little, get knocked away |
| Drowned buses | about 260 m | 2 | Long |
| Rubble heaps | about 260 m | 2 | Don't float |
| Steel girders, toppled rooftop water tanks | about 260 m | 1 | |
| Falling rubble | 500 m | 2 | A red ring on the water marks the landing spot |
| Toppling building | 420 m | 2 | Falls across one side of the avenue; a message warns which side |
| Big rolling waves | about 0 m, every 250–430 m | 1 if hit sideways | 2.7 m tall rising to 4.3 m; often in pairs after 1,500 m |
| Whirlpools ("into the subway") | 650 m | 2 | Pull the boat in |
| Cross currents | 560 m, about 42% of cross streets | 0 | Push you sideways at the intersection; an arrow warns you |

Spawning always keeps a guaranteed safe line through each row, which wanders smoothly so it is always reachable at the current speed. In testing, an automatic driver following that line survived over 9 km in four minutes, so a path always exists.

## Pickups

| Pickup | Looks like | Effect | Spacing |
|---|---|---|---|
| Life ring | Orange-and-white ring with a white cross | +2 hull | every 520–760 m |
| Fuel can | Red can with a yellow X | +0.5 boost | every 210–330 m |

Both float on the safe line. A row of orange buoys marks the player's best distance. It is a marker, not a pickup.

## The city, changing as you go

Each block is 80 m. The HUD street sign counts W 34 St, W 35 St and so on.
- **W 34–41:** old brick and stone, fire escapes, rooftop water tanks.
- **W 42–47:** Times Square: stacked glowing billboards (all invented brands).
- **W 48–58:** tall glass and stone towers.
- **W 59–65:** Central Park: autumn trees and a stone wall.
- Beyond that, the districts repeat in a fixed shuffled order.

**Light cycle** (`3_render.js`, `SK`; repeats every 5,400 m): golden sunset (0 m), pink storm sunset (950 m), green-grey thunderstorm with lightning (1,900 m), night with lit windows and the boat's searchlight (3,000 m), cold dawn (4,300 m).

## Feedback

Short centred messages ("Big wave. Hit it head-on", "Close call", "Cleared it!", "Cross current →", "Building coming down", "New best!"), camera shake, rain and spray drops on the lens, a red edge flash when hit, speed blur on boost, and a camera swing to watch the tsunami swallow the boat at the end.

The result card shows the distance, the cause of death in plain words ("Hit a drowned bus at 7 Av and W 48 St"), and the top five runs.

## Sound

All synthesised with WebAudio at runtime: an engine whose pitch follows speed, the sea (louder as the tsunami closes in), crashes, splashes, the roar of waves, thunder, building collapses and pickup chimes. There are no audio files. Mute is remembered.

## Saving

localStorage key `undertow-avenue`: `{ "best": 1190, "runs": [{ "m": 1190, "st": 48 }], "mute": false }`. Runs holds the top five by distance, with the street reached.

## Tone

It is a fictional escape and rescue adventure. There are no people in danger on screen, no blood, and no real brands. Keep marketing in that spirit (see the sensitive-events note in the Play Store skill).

## Ideas not built yet (owner's call)

Rooftop rescues (pick up stranded people for points), a daily seeded run, "Challenge a friend" sharing, online leaderboards (Play Games Services), and boat skins.
