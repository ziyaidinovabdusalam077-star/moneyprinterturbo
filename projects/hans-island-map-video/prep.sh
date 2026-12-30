# Sourced by mapkit/build.sh: maritime lines, characters, satellite maps of the island
M=ne_10m_admin_0_boundary_lines_maritime_indicator.geojson; [ -s "$DATA/$M" ] || curl -fsSL -o "$DATA/$M" "$NE/$M"
bash "$K/hero.sh" Rogue Barbarian
$PY "$K/satmap.py" isl -67.2 -65.7 80.74 80.91 2200 8200 .8 1.2 S2B_19XEK_20200708_7
$PY "$K/satmap.py" rock -66.62 -66.30 80.808 80.845 1640 7000 .82 1.25 S2B_19XEK_20200708_7
