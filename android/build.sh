#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:?Configure ANDROID_HOME}}"; BT="$SDK/build-tools/35.0.0"; JAR="$SDK/platforms/android-35/android.jar"
VERSION="$(node -p "require('./package.json').version")"; grep -q "android:versionName=\"$VERSION\"" android/AndroidManifest.xml || { echo "Versão do manifesto difere do package.json"; exit 1; }
OUT="$PWD/android/build"; rm -rf "$OUT"; mkdir -p "$OUT/assets" "$OUT/classes" "$OUT/dex"
node perguntas/gerar.mjs; node build.mjs; npm test; node android/prepare.mjs "$OUT/assets"; node --check "$OUT/assets/engine.js"
"$BT/aapt2" compile --dir android/res -o "$OUT/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest android/AndroidManifest.xml -A "$OUT/assets" -o "$OUT/base.apk" "$OUT/res.zip"
javac -Xlint:-deprecation -encoding UTF-8 --release 8 -classpath "$JAR" -d "$OUT/classes" $(find android/src -name '*.java')
(cd "$OUT/classes" && jar cf "$OUT/classes.jar" .)
"$BT/d8" --lib "$JAR" --min-api 26 --output "$OUT/dex" "$OUT/classes.jar"
(cd "$OUT/dex" && zip -q "$OUT/base.apk" classes*.dex); "$BT/zipalign" -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
KEY="${PENSE_KEYSTORE:-$HOME/.android/pense-teste.keystore}"; PASS="${PENSE_KEYSTORE_PASSWORD:-android}"; mkdir -p "$(dirname "$KEY")"
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -keypass "$PASS" -alias pense -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=PenseRapido Teste" -noprompt
"$BT/apksigner" sign --ks "$KEY" --ks-key-alias pense --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --out "$OUT/PenseRapido-$VERSION.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT/PenseRapido-$VERSION.apk"
