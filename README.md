# Light curve simulator

**[Open the simulator](https://zhimingson.github.io/light-curve-simulator/)**

When a star passes in front of a more distant star, its gravity bends and magnifies the distant star's
light. The distant star (the *source*) brightens and fades over days or weeks. The nearer star is the
*lens*, and the plot of brightness against time is a *light curve*.

A planet orbiting the lens can add a short bump or dip to that curve. So can a second, fainter star beside
the source, with no planet at all. This page draws both cases side by side so you can see when they look
alike. Every light curve is simulated.

- [The four graphs](#the-four-graphs)
- [How to read them, step by step](#how-to-read-them-step-by-step)
- [Planet or binary source?](#planet-or-binary-source)
- [What each setting does](#what-each-setting-does)
- [Things to try](#things-to-try)
- [Limits](#limits)

## The four graphs

![Planet graphs on the left and binary-source graphs on the right, over the full season](docs/full-season.png)

The left column is the **planet** and the right column is the **binary source**. Each has a light curve on
top and its residuals below. All four have time along the bottom, in days, with day 0 in the middle of a
70.5-day observing season. The two columns choose their vertical scales separately, so compare the numbers
on the axes, not only the heights.

### Top graph: the light curve

It shows how bright the target looks over time. **1 is its normal brightness**, before and after the event.
A value of 2 means twice as bright.

| On the graph | What it is |
|---|---|
| Grey dots | The simulated measurements, including noise |
| Solid line (orange or blue) | The true brightness, without noise. A real astronomer never sees this line |
| Dashed black line | The best fit to the grey dots by one lens star and one source star, with no planet and no second source |

Where the solid and dashed lines separate, something more than a single lens is going on. That separation
is called the *anomaly*.

### Bottom graph: the residuals

It shows what is left after the dashed line is subtracted from the top graph, so small anomalies are easier
to see. The vertical axis is in **error bars**: a value of 5 means the measurement is five times its own
uncertainty above the single-lens fit.

| On the graph | What it is |
|---|---|
| Grey dots | Each measurement minus the single-lens fit |
| Solid line | The true curve minus the single-lens fit: the anomaly without noise |

- **Near 0:** the single lens explains the data. With Gaussian noise, about 95% of dots fall between -2 and 2.
- **Above 0:** the target is brighter than a single lens predicts.
- **Below 0:** it is fainter than a single lens predicts.

## How to read them, step by step

1. **Start with the big hump in a top graph.** Its centre is when the source passed closest to the lens.
   A tall hump means a close pass, and a wide one means a slow event.
2. **Look for a place where the solid line leaves the dashed one.** In the picture above that happens near
   day 13 on both sides.
3. **Check the same day in the graph below.** A real anomaly is a run of many dots that move away from 0
   together. One or two stray dots are noise.
4. **Press "Zoom to anomaly"** and look at its shape: how many bumps, any dips, how wide, how sharp.
5. **Read the Δχ² above the graphs.** It adds the whole anomaly up into one number.

![The same four graphs after pressing Zoom to anomaly](docs/zoomed.png)

Here the planet makes a small bump, a dip and a larger bump. The binary source makes one smooth bump.

### What Δχ² means

Δχ² ("delta chi-squared") says how much worse the best single lens fits the data than the true model does.
It is roughly the sum of the squared heights of the solid line in the bottom graph, over every measurement.

- **Near 0:** the anomaly can't be told from noise, even though a planet or second star is really there.
- **Above 160:** the page calls it detectable. This is the cut used by
  [Penny et al. 2019](https://arxiv.org/abs/1808.02490) for the Roman Space Telescope.

A large Δχ² says that *something* besides a single lens is there. **It does not say whether that is a planet
or a second source.** That depends on the shape.

### Using the graphs

- **Zoom:** drag sideways across a graph. Both graphs in that column zoom together. Double-click, or press
  "Full season", to zoom out.
- **Read exact values:** move the pointer over a graph, and the numbers appear in the legend below it.
- **Hide a line:** click its name in the legend. Click again to bring it back.
- **See individual error bars:** zoom in to about a day at the default cadence. They appear in the top graph.
- **Get the numbers:** "Copy data as CSV" copies the day, brightness, error, true brightness and single-lens fit.

## Planet or binary source?

These are clues, not proof. Telling the two apart can be hard, and sometimes the data can't do it.

| Clue | Planet | Binary source |
|---|---|---|
| Dips | Can really dim the light for a while | Only ever adds its own smooth hump, so it can't cause a true dip |
| Number of features | One or several bumps and dips | One extra hump, from the second star's own pass |
| Shape | Can have sharp, sudden jumps | Smooth and symmetric in time |

**Watch for false dips.** The dashed line is fitted to all the data, so a strong bump drags it upward. The
residuals beside the bump then fall slightly below 0 even for a binary source, as they do around day 6 in the
first picture. A broad, shallow dip like that comes from the fit. A short, deep dip next to a bump suggests a planet.

The hardest case is a planet that makes one smooth bump, because a second source can make nearly the same one.

## What each setting does

**Both columns**

| Setting | Effect on the graphs |
|---|---|
| Timescale | How long the event lasts. Larger values make a wider hump |
| Impact u₀ | How closely the source passes the lens, in Einstein radii (the natural size of the lens's effect). Smaller values make a taller hump |
| Peak time | Moves the hump left or right |
| Source size ρ | The size of the source star, in Einstein radii. Larger values blur sharp features |
| Source flux share | How much of the measured light comes from the source. Below 1, unrelated starlight waters down the whole event |
| Cadence | Minutes between measurements. Larger values give fewer dots and a smaller Δχ² |
| Error bars | Choose the precision yourself, or calculate it from the star's magnitude for the Roman telescope. "2.7× photon noise" is a more pessimistic version |
| Precision | The size of one error bar at normal brightness. Larger values spread the dots out |
| Source magnitude | The source's brightness. Larger numbers are *fainter* stars, with larger error bars |
| Noise | Gaussian (random), Gaussian with slow drifts that can imitate weak anomalies, or none |
| Noise seed | Picks a different set of random noise without changing the event |

**Planet**

| Setting | Effect on the graphs |
|---|---|
| Separation s | Distance from the star to the planet, in Einstein radii. Planets near 1 are usually easiest to detect |
| Mass ratio q | Planet mass divided by star mass. 0.001 is about Jupiter and the Sun. Smaller values usually make shorter anomalies. From 0.03 up, the page calls it a stellar companion |
| Angle α | The direction of the source's path relative to the line from star to planet. It decides when the source meets the planet's effect, or whether it misses it |

**Binary source**

| Setting | Effect on the graphs |
|---|---|
| Flux ratio | Brightness of the second star divided by the first. Larger values make a taller extra hump |
| Separation | Distance between the two source stars, in Einstein radii. Larger values can move the extra hump further from the main one |
| Angle | Where the second star sits. At 0° it follows behind and peaks later. At 180° it leads and peaks earlier. In between, it also passes closer to the lens or further from it |

## Things to try

Press "Reset settings" before each one.

1. **Lose the signal in noise.** Change the precision from 1.4 to 5. Nothing about either event has changed,
   but Δχ² drops from about 38,000 to 3,100 for the planet and from about 11,500 to 930 for the binary source.
2. **Shrink the second star.** Set the flux ratio to 0.001. The blue bump almost disappears in the top graph but
   still shows in the residuals, with a Δχ² of about 800.
3. **Make a planet that dims the light.** Set the separation s to 0.7 and the angle α to 315. The residuals now
   dip to about -4 near day 6.
4. **Blur the planet.** Set the source size ρ to 0.05. The planet's two separate bumps merge into one, which is
   harder to tell from a second source.
5. **Draw ordinary events.** Press "Random pilot event" a few times. Many show no visible anomaly, which is normal:
   often the source passes too far from the planet's effect, or the second star is too faint.

## Limits

- The single-lens fit, and so Δχ², is only approximate when the event looks nothing like a single lens.
- The page compares each event with a single lens only. It doesn't fit a planet to the binary source, or the reverse.
- It leaves out the orbital motion of the stars and planet, the Earth's or telescope's motion, and the darker edges of stars.

## Running it yourself

Download the repository and open `index.html` in a browser. It needs no server, build or internet connection.

Magnifications come from [VBMicrolensing 5.7](https://github.com/valboz/VBMicrolensing) by Valerio Bozza and
collaborators (LGPL-3.0), compiled unmodified to WebAssembly in `engine.js`. `build.sh` rebuilds it. Charts use
[uPlot 1.6.32](https://github.com/leeoniya/uPlot) (MIT).
