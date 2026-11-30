#!/usr/bin/env bash
# Sets up the Google Search Console MCP (AminForou/mcp-gsc) for Claude Code on your own machine.
# Usage: scripts/setup-gsc-mcp.sh /path/to/client_secret.json
set -euo pipefail
SECRET="${1:?Pass the path to your downloaded OAuth client JSON}"
mkdir -p "$HOME/.config/gsc"
cp "$SECRET" "$HOME/.config/gsc/client_secret.json"
chmod 600 "$HOME/.config/gsc/client_secret.json"
[ -d "$HOME/mcp-gsc" ] || git clone https://github.com/AminForou/mcp-gsc.git "$HOME/mcp-gsc"
python3 -m venv "$HOME/mcp-gsc/.venv"
"$HOME/mcp-gsc/.venv/bin/pip" install -q -r "$HOME/mcp-gsc/requirements.txt"
claude mcp add gsc \
  -e GSC_OAUTH_CLIENT_SECRETS_FILE="$HOME/.config/gsc/client_secret.json" \
  -- "$HOME/mcp-gsc/.venv/bin/python" "$HOME/mcp-gsc/gsc_server.py"
echo "Done. Start 'claude', ask it to list your Search Console properties, and sign in when the browser opens."
