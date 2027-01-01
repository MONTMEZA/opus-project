#!/usr/bin/env bash
# serveur.sh arret | reel | faux "2026-12-30 10:00:00"   — MA grappe, par pg_ctl seulement
R=/dev/shm/sr2c5b; B=/usr/lib/postgresql/16/bin
runuser -u postgres -- $B/pg_ctl -D $R/data -m fast -w stop >/dev/null 2>&1
case $1 in
 reel) runuser -u postgres -- $B/pg_ctl -D $R/data -l $R/serveur.log -w start >/dev/null ;;
 faux) runuser -u postgres -- env TZ=UTC LD_PRELOAD=/usr/lib/x86_64-linux-gnu/faketime/libfaketimeMT.so.1 FAKETIME="@$2" FAKETIME_DONT_FAKE_MONOTONIC=1 DONT_FAKE_MONOTONIC=1 FAKETIME_NO_CACHE=0 $B/pg_ctl -D $R/data -l $R/serveur.log -w start >/dev/null ;;
esac
[ "$1" = arret ] || psql -h $R/sock -U supabase_admin -d postgres -Atc "select 'serveur : ' || now() || ' ; Paris ' || (now() at time zone 'Europe/Paris')"
