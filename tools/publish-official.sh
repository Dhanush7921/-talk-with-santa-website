#!/usr/bin/env bash
# Builds the Santa site for https://tierraautomation.in/santa/ and copies it into a local
# clone of Dhanush7921/tierra-automation-site (which GitHub Pages serves on the custom domain).
# usage: tools/publish-official.sh /path/to/tierra-automation-site
set -euo pipefail
DEST=${1:?path to tierra-automation-site clone}
BASE_PATH=/santa/ npx vite build --outDir dist-official --emptyOutDir
rm -f dist-official/robots.txt dist-official/CNAME dist-official/.nojekyll   # the official root owns these
rm -rf "$DEST/santa" && mkdir -p "$DEST/santa" && cp -R dist-official/. "$DEST/santa/"
echo "Copied to $DEST/santa — commit and push that repo to deploy."
