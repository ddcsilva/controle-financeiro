#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mkdir -p .local
(
    cd ControleFinanceiro-UI
    if [[ ! -x node_modules/.bin/ng || package-lock.json -nt node_modules/.package-lock.json ]]; then
        npm ci --ignore-scripts --no-fund --no-audit
    fi
    export NG_CLI_ANALYTICS=false
    export NG_BUILD_MAX_WORKERS="${NG_BUILD_MAX_WORKERS:-3}"
    npm run build -- --configuration production --progress=false
)
export DOTNET_PROCESSOR_COUNT=2
dotnet build ControleFinanceiro.Local --verbosity quiet
cd ControleFinanceiro.Local
exec dotnet bin/Debug/net10.0/ControleFinanceiro.Local.dll
