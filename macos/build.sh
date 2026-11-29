#!/usr/bin/env bash
set -euo pipefail

macos_dir="$(cd "$(dirname "$0")" && pwd)"
repo="$(dirname "$macos_dir")"
build="$macos_dir/.build"

mkdir -p "$build"
(
  cd "$repo/web"
  if [[ ! -x node_modules/.bin/vite ]]; then npm ci; fi
  VITE_IS_MACOS=true VITE_DATA_MODE=local VITE_API_URL=gatherly://app/__gatherly_demo VITE_ASK_API=off \
    npm run build:demo -- --outDir "$build/Web" --emptyOutDir --sourcemap false
)
node "$macos_dir/prepare-web.mjs" "$build/Web"

icon="$build/GatherlyIcon.png"
xcrun swift "$macos_dir/generate-icon.swift" "$icon"
iconset="$build/Gatherly.iconset"
mkdir -p "$iconset"
for size in 16 32 128 256 512; do
  sips -z "$size" "$size" "$icon" --out "$iconset/icon_${size}x${size}.png" >/dev/null
  pixels=$((size * 2))
  sips -z "$pixels" "$pixels" "$icon" --out "$iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$iconset" -o "$build/Gatherly.icns"

(cd "$macos_dir" && xcodegen generate --spec project.yml)
# Signing must run outside Finder-synced folders that can add extended attributes.
products="$(mktemp -d "${TMPDIR:-/tmp}/gatherly-products.XXXXXXXX")"
trap 'rm -rf -- "$products"' EXIT
xcodebuild -quiet -project "$macos_dir/Gatherly.xcodeproj" -scheme Gatherly -configuration Debug \
  -derivedDataPath "$products" -destination 'platform=macOS,arch=arm64' \
  CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= build
rm -rf -- "$build/Gatherly.app"
ditto --noextattr "$products/Build/Products/Debug/Gatherly.app" "$build/Gatherly.app"
[[ "$(plutil -extract CFBundleIconFile raw "$build/Gatherly.app/Contents/Info.plist")" == "Gatherly.icns" ]]
test -s "$build/Gatherly.app/Contents/Resources/Gatherly.icns"
codesign --verify --deep --strict "$build/Gatherly.app"
printf '\nApp: %s\n' "$build/Gatherly.app"
