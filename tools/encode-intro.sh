#!/usr/bin/env bash
# Encodes rendered frames into 4K masters + optimized web versions.
# usage: tools/encode-intro.sh <landFramesDir> <portraitFramesDir> <mastersOutDir>
set -euo pipefail
L=$1; P=$2; M=$3; W=public/video
mkdir -p "$M" "$W"
master() { ffmpeg -y -loglevel error -framerate 60 -i "$1/f%05d.jpg" -c:v libx264 -preset slow -crf 14 -profile:v high -level 5.2 -pix_fmt yuv420p -r 60 -movflags +faststart "$2"; }
web() { ffmpeg -y -loglevel error -i "$1" -vf "scale=$2:flags=lanczos" -c:v libx264 -preset slow -crf 27 -maxrate 6M -bufsize 12M -profile:v high -pix_fmt yuv420p -r "$4" -movflags +faststart -an "$3"; }
[ -d "$L" ] && { master "$L" "$M/talk-with-santa-intro-3840x2160-60fps.mp4"; web "$M/talk-with-santa-intro-3840x2160-60fps.mp4" 1920:1080 "$W/intro-1080p.mp4" 60; ffmpeg -y -loglevel error -ss 1.2 -i "$W/intro-1080p.mp4" -frames:v 1 -q:v 4 "$W/intro-poster.jpg"; }
[ -d "$P" ] && { master "$P" "$M/talk-with-santa-intro-2160x3840-60fps.mp4"; web "$M/talk-with-santa-intro-2160x3840-60fps.mp4" 1080:1920 "$W/intro-portrait-1080.mp4" 30; ffmpeg -y -loglevel error -ss 1.2 -i "$W/intro-portrait-1080.mp4" -frames:v 1 -q:v 4 "$W/intro-portrait-poster.jpg"; }
ls -lh "$M" "$W"
