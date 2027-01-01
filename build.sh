#!/bin/sh
# Rebuilds engine.js from the VBMicrolensing release. Needs em++ on the path.
set -eu
cd "$(dirname "$0")"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
pip download -q VBMicrolensing==5.7 --no-deps --no-binary :all: -d "$work"
tar xzf "$work"/*.tar.gz -C "$work" --strip-components=1
em++ -O3 engine.cpp "$work/VBMicrolensing/lib/VBMicrolensingLibrary.cpp" -I "$work/VBMicrolensing/lib" \
  --embed-file "$work/VBMicrolensing/data/ESPL.tbl@/ESPL.tbl" \
  -sSINGLE_FILE -sSTACK_SIZE=1MB -sMODULARIZE -sEXPORT_NAME=createEngine -sALLOW_MEMORY_GROWTH -sENVIRONMENT=web,node \
  -sEXPORTED_FUNCTIONS=_binary_light_curve,_finite_source,_malloc,_free -sEXPORTED_RUNTIME_METHODS=HEAPF64 \
  -o engine.js
