# Startet die Store-Version im Emulator (läuft nur bei GitHub, siehe test-builds.yml)
set -e
adb install test.apk
adb logcat -c
adb shell am start -W -n at.gallab.billard/.MainActivity
sleep 30
adb exec-out screencap -p > bild1.png
adb logcat -d | grep -iE 'AndroidRuntime|Capacitor|Ads|UserMessaging' | tail -80
adb shell pidof at.gallab.billard
