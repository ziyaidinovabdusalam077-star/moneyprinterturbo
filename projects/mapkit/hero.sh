#!/usr/bin/env bash
# Files for web/hero.js: three.js and the KayKit characters (CC0, Kay Lousberg). Env DATA. Usage: hero.sh [Rogue Knight Mage Barbarian Rogue_Hooded]
set -euo pipefail
mkdir -p "$DATA/three" "$DATA/hero"
[ -s "$DATA/three/build/three.module.js" ] || (cd "$DATA/three"; npm pack three@0.188.0 --silent; tar xzf three-*.tgz --strip-components=1; rm three-*.tgz)
R=https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/main
curl -fsSL -o "$DATA/hero/LICENSE.txt" "$R/LICENSE.txt"
for n in "${@:-Rogue}"; do [ -s "$DATA/hero/$n.glb" ] || curl -fsSL -o "$DATA/hero/$n.glb" "$R/addons/kaykit_character_pack_adventures/Characters/gltf/$n.glb"; done
