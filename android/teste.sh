#!/usr/bin/env bash
# Abre o APK em um emulador, testa a sala local e tira fotos das telas.
set -x
OUT="$1"; export ANDROID_AVD_HOME="$HOME/.android/avd"; mkdir -p "$ANDROID_AVD_HOME"; cd "$(dirname "$0")/.."; IMG='system-images;android-34;google_apis;x86_64'
M="$(find "$ANDROID_HOME" -type f -name sdkmanager -print -quit)"; BIN="$(dirname "$M")"
yes | "$M" "$IMG" emulator platform-tools > /dev/null
echo no | "$BIN/avdmanager" create avd -n t -k "$IMG" -d pixel_6 --force
"$ANDROID_HOME/emulator/emulator" -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot > "$OUT/emulador.txt" 2>&1 &
ADB="$ANDROID_HOME/platform-tools/adb"; timeout 180 $ADB wait-for-device || { cat "$OUT/emulador.txt"; ls -la "$ANDROID_AVD_HOME" /dev/kvm; exit 1; }
for i in $(seq 90); do [ "$($ADB shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && break; sleep 2; done; sleep 8
$ADB install -r android/build/PenseRapido-*.apk; $ADB logcat -c
$ADB shell am start -W -n br.com.cotidiana.penserapido/.MainActivity; sleep 12
foto() { $ADB exec-out screencap -p > "$OUT/$1.png"; }
foto 1-inicio
sleep 15; foto 2-inicio-depois
S="$($ADB shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1)"; W=${S%x*}; H=${S#*x}; toca() { $ADB shell input tap $((W*$1/100)) $((H*$2/100)); sleep 5; }
toca 17 85; foto 3-apelido; $ADB shell input text Gigi; sleep 2; $ADB shell input keyevent 66; sleep 5; foto 4-robos; $ADB shell input keyevent 4; sleep 3; toca 85 85; foto 5-kids; toca 50 66; sleep 3; toca 50 94; sleep 4; foto 6-partida-kids
$ADB forward tcp:8799 tcp:8799; node android/teste.mjs
$ADB logcat -d | grep -iE 'pense|chromium|AndroidRuntime' | tail -40
$ADB shell pidof br.com.cotidiana.penserapido && echo APP_VIVO
$ADB emu kill
