#!/bin/bash
# Double-click this file on a Mac to start the prototype.
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "Node.js is not installed. Install the LTS version from https://nodejs.org (one-time),"
  echo "then double-click start.command again."
  read -n 1 -s -r -p "Press any key to close…"
  exit 1
fi
( sleep 1.5; open "http://localhost:4321/vault" ) &
node server.js
