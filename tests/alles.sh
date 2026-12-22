#!/bin/sh
# Startet den Server und lässt alle Tests gleichzeitig laufen: WRANGLER=<Pfad> sh tests/alles.sh
cd "$(dirname "$0")/.."; D=$(mktemp -d); export NO_PROXY=localhost WRANGLER_SEND_METRICS=false
${WRANGLER:-npx wrangler} dev --port 8799 --inspector-port 9399 --persist-to "$D/daten" >"$D/server" 2>&1 & P=$!
i=0; until curl -s --noproxy '*' -o /dev/null localhost:8799; do i=$((i+1)); [ $i -gt 60 ] && cat "$D/server" && exit 1; sleep 0.5; done
node tests/sim.test.js >"$D/1" 2>&1 & a=$!
node tests/raetsel.test.js >"$D/2" 2>&1 & b=$!
node tests/sprache.test.js >"$D/3" 2>&1 & c=$!
node tests/online.test.js http://localhost:8799 >"$D/4" 2>&1 & d=$!
NODE_PATH=${NODE_PATH:-$(npm root -g)} node tests/ui.test.js http://localhost:8799 >"$D/5" 2>&1 & e=$!
f=0; for p in $a $b $c $d $e; do wait $p || f=1; done
cat "$D/1" "$D/2" "$D/3" "$D/4" "$D/5"; pkill -P $P; kill $P 2>/dev/null; rm -r "$D"; [ $f = 0 ] && echo ALLES OK; exit $f
