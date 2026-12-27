#!/bin/bash
# Arma el APK sin Gradle. La llave de firma vive fuera del repositorio (LLAVE=ruta).
set -euo pipefail
cd "$(dirname "$0")"
JAR="${JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"; LLAVE="${LLAVE:?falta LLAVE=ruta de la llave}"; CLAVE="${CLAVE:?falta CLAVE}"
PAG="${PAG:?falta PAG=ruta de index.html}"; VER="${VER:?falta VER=numero}"
rm -rf build && mkdir -p build/c build/s assets
cp "$PAG" assets/index.html; echo "$VER" > assets/version.txt
aapt2 compile --dir res -o build/res.zip
aapt2 link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml -A assets --min-sdk-version 26 --target-sdk-version 34 --version-code "${COD:-1}" --version-name "1.$VER" build/res.zip
javac -nowarn -Xlint:-options -source 8 -target 8 -cp "$JAR" -d build/s $(find stub -name '*.java')
javac -nowarn -Xlint:-options -source 8 -target 8 -cp "$JAR:build/s" -d build/c $(find src -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=build/classes.dex build/c
(cd build && zip -q -X base.apk classes.dex)
zipalign -f -p 4 build/base.apk build/al.apk
apksigner sign --ks "$LLAVE" --ks-pass "pass:$CLAVE" --min-sdk-version 26 --out EstudioDeDibujo.apk build/al.apk
apksigner verify --min-sdk-version 26 --verbose EstudioDeDibujo.apk | head -4; ls -l EstudioDeDibujo.apk
