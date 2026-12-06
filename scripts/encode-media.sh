#!/usr/bin/env bash
# Batch-encode raw demo MP4s into web-ready H.264 + WebP posters for EventPilot Project Page.
# Usage: bash scripts/encode-media.sh [raw_demos_dir]
set -euo pipefail

RAW_DIR="${1:-raw_demos}"
OUT_DIR="public/media"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg not found. Install ffmpeg first (e.g., apt install ffmpeg / brew install ffmpeg)."
  exit 1
fi

encode_clip() {
  local src="$1"
  local dst_mp4="$2"
  local dst_webp="$3"
  local scale="$4"
  mkdir -p "$(dirname "$dst_mp4")"
  echo "Encoding $src -> $dst_mp4 ($scale)"
  ffmpeg -y -v warning -i "$src" \
    -vf "scale=${scale}:force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2" \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 23 -preset slow \
    -movflags +faststart -an "$dst_mp4"
  ffmpeg -y -v warning -i "$dst_mp4" -vframes 1 -q:v 82 "$dst_webp"
}

# 1. Hero tiles (640x360)
if [ -d "$RAW_DIR/hero" ]; then
  for f in "$RAW_DIR"/hero/*.mp4; do
    [ -e "$f" ] || continue
    base="$(basename "$f" .mp4)"
    encode_clip "$f" "$OUT_DIR/hero/${base}.mp4" "$OUT_DIR/hero/${base}.webp" "640:360"
  done
fi

# 2. Stage / Families / Planning clips (960x540 or 1280x720)
for bucket in stage families planning; do
  [ -d "$RAW_DIR/$bucket" ] || continue
  scale="960:540"
  [ "$bucket" = "planning" ] && scale="1280:720"
  for case_dir in "$RAW_DIR/$bucket"/*; do
    [ -d "$case_dir" ] || continue
    cid="$(basename "$case_dir")"
    for track in rgb event degraded overlay; do
      src="$case_dir/${track}.mp4"
      [ -e "$src" ] || continue
      encode_clip "$src" "$OUT_DIR/$bucket/$cid/${track}.mp4" "$OUT_DIR/$bucket/$cid/${track}.webp" "$scale"
    done
  done
done

echo "Done! Web-ready media written under $OUT_DIR/"
