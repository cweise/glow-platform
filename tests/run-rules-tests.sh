#!/bin/sh
set -e

# Rules-Tests gegen den Firestore-Emulator.
#
# Warum dieser Umweg: die standalone firebase-CLI ist ein pkg-Binary und stellt
# ihren Kindprozessen einen eigenen `node`-Shim in den PATH. Der laedt ESM-
# Dateien per require() und scheitert mit ERR_REQUIRE_ESM. Deshalb loesen wir
# den echten node-Pfad hier — im normalen Shell-PATH — auf und uebergeben ihn
# absolut an emulators:exec.
NODE="$(command -v node)"

exec firebase emulators:exec \
  --only firestore \
  --project demo-glow-platform \
  "$NODE tests/firestore-rules.test.mjs"
