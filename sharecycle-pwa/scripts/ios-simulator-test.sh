#!/bin/bash
# Builds the app, starts it in the simulator and lets it test its own native features
# (ios-selftest.js). Mac with Xcode only: npm run ios:test
set -u
cd "$(dirname "$0")/.."
ID=eu.kuehbandner.sharecycle OUT=$(mktemp -d) WEB=ios/App/App/public
say() { [ -z "${GITHUB_ACTIONS:-}" ] || echo "::notice title=$1::$(tr -d '\r' | cut -c1-300 | tail -25 | paste -sd '|' -)"; }

npm run ios:sync > "$OUT/sync.log" 2>&1 || { tail -20 "$OUT/sync.log"; exit 1; }
trap 'npx cap copy ios > /dev/null 2>&1' EXIT # takes the test script out of the project again
cp scripts/ios-selftest.js "$WEB/" && sed -i '' 's#</body>#<script src="/ios-selftest.js"></script></body>#' "$WEB/index.html"

echo "App wird gebaut …"
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath build CODE_SIGNING_ALLOWED=NO build > "$OUT/build.log" 2>&1 \
  || { grep -E "error:" "$OUT/build.log" | head; echo "Protokoll: $OUT/build.log"; exit 1; }

LIST=$(xcrun simctl list devices available | grep iPhone)
SIM=$( (grep "Pro Max" <<< "$LIST"; echo "$LIST") | head -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl boot "$SIM" 2> /dev/null; xcrun simctl bootstatus "$SIM" > /dev/null
xcrun simctl uninstall "$SIM" $ID 2> /dev/null # start without old data
xcrun simctl install "$SIM" build/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl privacy "$SIM" grant calendar $ID

echo "App wird im Simulator getestet …"
# A freshly booted simulator sometimes refuses the first launch, so try up to three times.
for try in 1 2 3; do
  xcrun simctl launch --console-pty "$SIM" $ID > "$OUT/run.log" 2>&1 &
  for _ in $(seq 45); do grep -q "SELFTEST done" "$OUT/run.log" && break; kill -0 $! 2> /dev/null || break; sleep 2; done
  grep -q SELFTEST "$OUT/run.log" && break
  say "Launch $try" < "$OUT/run.log"; sleep 10
done
tr -d '\r' < "$OUT/run.log" | grep -oE "SELFTEST .*" | sed 's/SELFTEST //' | awk '!seen[$0]++' > "$OUT/result.log"
cat "$OUT/result.log"; say Simulator < "$OUT/result.log"
xcrun simctl io "$SIM" screenshot "$OUT/shot.png" > /dev/null 2>&1 && echo "Bild: $OUT/shot.png"
if grep -q "^done" "$OUT/result.log" && ! grep -q "^FAIL" "$OUT/result.log"; then echo "Alles in Ordnung."; exit 0; fi
echo "Nicht bestanden. Protokoll: $OUT/run.log"; say Log < "$OUT/run.log"; exit 1
