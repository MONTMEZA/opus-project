export PGHOST=/dev/shm/sr2c5b/sock O=/dev/shm/sr2c5b
ICI=/home/user/opus-project/docs/travail-2c-5/migration-2c-5b/second-regard; MIG=$ICI/..
e() { psql -U supabase_admin -X -q -d $1 -v ON_ERROR_STOP=1 -f $ICI/empreinte.sql > $O/$2; }
l() { psql -U supabase_admin -X -q -d $1 -v ON_ERROR_STOP=1 -f $ICI/lignes.sql > $O/$2; }
joue() { ( time psql -U postgres -X -q -d $1 -v ON_ERROR_STOP=1 -f $2 ) 2>&1; echo "code ${PIPESTATUS[0]}"; }
clone() { dropdb -U supabase_admin --if-exists --force $2; createdb -U supabase_admin -O postgres -T $1 $2; }
