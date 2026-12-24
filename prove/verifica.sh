#!/bin/bash
# Da lanciare prima di ogni aggiornamento: unità e integrazione, poi interfaccia vera nel browser.
cd "$(dirname "$0")"; F=0
node prova_unita.js > /tmp/v1 2>&1 || F=1; grep "NO \|su " /tmp/v1
for t in test9 test10 test13 test14 test15 test16 test17 test18 test19 test20 test21 test22 test23 test24 test25 testoff; do python3 $t.py > /tmp/v_$t 2>&1; if grep -q "Traceback" /tmp/v_$t || ! grep -q "ERR \[\]\|ERRORI \[\]" /tmp/v_$t; then echo "NO  $t"; tail -5 /tmp/v_$t; F=1; else echo "ok  $t"; fi; done
[ $F = 0 ] && echo "TUTTO A POSTO" || echo "NON AGGIORNARE"
