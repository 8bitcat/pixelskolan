# Appvärdena för bygget i WSL (kopierat från sifferkriget/ios-linux 2026-12-14; Pixelskolan har bara en variant).
#   . ios-linux/variant.sh [sk]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-ps}
case "$VARIANT" in
  ps) APPNAMN=Pixelskolan; BUNDLE=io.eightbitcat.pixelskolan; APPID=6821125548; NAMN="Pixelskolan"; SCHEMA=pixelskolan ;;
  *) echo "okänd variant «$VARIANT» (bara ps)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
