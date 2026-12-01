#!/bin/sh
# Télécharge les photos du site actuel dans dist/img au moment du déploiement
B="https://le-de.cdn-website.com/5d6e7f48a96a47e6801d28db21e56706/dms3rep/multi/opt"
mkdir -p dist/img
g(){ curl -sfL -m 40 -o "dist/img/$1.jpg" "$B/$2-1920w.jpg" || echo "skip $1"; }
g abe1 "ABE+1"; g abe2 "ABE+2-b29b0bda"; g abe3 "ABE3"; g abe5 "ABE5"
g andy3 "andy+3"; g andy5 "ANDY5"; g p18 "18"; g p19 "19"; g andy3b "ANDY+3"
exit 0
