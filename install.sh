#!/usr/bin/env bash
# Compatibilidad temporal: delega en bin/kaku-herdr-apply.
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec "$ROOT_DIR/bin/kaku-herdr-apply" "$@"
