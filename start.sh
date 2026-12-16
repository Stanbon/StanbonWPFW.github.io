#!/usr/bin/env bash
set -e

dotnet /app/PortfolioApi.dll &
api_pid=$!
nginx -g 'daemon off;' &
nginx_pid=$!

stop_services() {
    kill "$api_pid" "$nginx_pid" 2>/dev/null || true
}
trap stop_services TERM INT

wait -n "$api_pid" "$nginx_pid"
status=$?
stop_services
wait || true
exit "$status"
