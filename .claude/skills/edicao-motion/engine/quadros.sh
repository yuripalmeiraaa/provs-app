#!/usr/bin/env bash
# Extrai quadros de um vídeo para usar com M.video(). uso: quadros.sh entrada.mp4 pasta [fps=30] [largura=1080]
set -euo pipefail
mkdir -p "$2"; ffmpeg -v error -i "$1" -vf "fps=${3:-30},scale=${4:-1080}:-2" -q:v 2 "$2/%05d.jpg"
echo "$(ls "$2" | wc -l) quadros em $2"
