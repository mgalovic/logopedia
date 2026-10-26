#!/bin/bash
# Double-click to start the recording studio (opens in the browser). Close this window to stop it.
cd "$(dirname "$0")/.." || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
node tools/studio.mjs
