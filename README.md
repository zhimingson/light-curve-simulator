# Light curve simulator

An interactive page that compares the microlensing light curve of a planet with that of a binary source.
Open `index.html` in a browser. It needs no server or build.

Every light curve is simulated. Magnifications come from
[VBMicrolensing 5.7](https://github.com/valboz/VBMicrolensing) by Valerio Bozza and collaborators (LGPL-3.0),
compiled unmodified to WebAssembly in `engine.js`. `build.sh` rebuilds it. Charts use
[uPlot 1.6.32](https://github.com/leeoniya/uPlot) (MIT).
