#!/usr/bin/env bash
# --------------------------------------------------------------------------
# MCP EC2 Bridge — Installer
# Run on your EC2 instance to set up the MCP server.
# Usage:  bash install.sh
# --------------------------------------------------------------------------
set -euo pipefail

INSTALL_DIR="${MCP_INSTALL_DIR:-$HOME/mcp-ec2-bridge}"
SERVICE_NAME="mcp-ec2-bridge"

echo "╔══════════════════════════════════════════════╗"
echo "║     MCP EC2 Bridge — Installer               ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# --- 1. Check Node.js ---
if ! command -v node &>/dev/null; then
  echo "Error: Node.js is not installed. Install Node.js 18+ first."
  echo "  curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -"
  echo "  sudo dnf install -y nodejs"
  exit 1
fi

NODE_MAJOR=$(node -v | sed 's/v//' | cut -d. -f1)
if (( NODE_MAJOR < 18 )); then
  echo "Error: Node.js 18+ required (found $(node -v))."
  exit 1
fi
echo "✓ Node.js $(node -v)"

# --- 2. Copy project files ---
if [ -d "$INSTALL_DIR" ]; then
  echo "→ Updating existing installation at $INSTALL_DIR"
else
  echo "→ Installing to $INSTALL_DIR"
  mkdir -p "$INSTALL_DIR"
fi

# If running from the repo, copy files; otherwise assume we're already there
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ "$SCRIPT_DIR" != "$INSTALL_DIR" ]; then
  cp -r "$SCRIPT_DIR/package.json" "$INSTALL_DIR/"
  cp -r "$SCRIPT_DIR/src" "$INSTALL_DIR/"
fi

# --- 3. Install dependencies ---
echo "→ Installing npm dependencies..."
cd "$INSTALL_DIR"
npm install --production 2>&1 | tail -1
echo "✓ Dependencies installed"

# --- 4. Generate auth token ---
ENV_FILE="$INSTALL_DIR/.env"
if [ ! -f "$ENV_FILE" ]; then
  TOKEN=$(openssl rand -hex 32)
  cat > "$ENV_FILE" <<EOF
MCP_AUTH_TOKEN=$TOKEN
MCP_PORT=3899
MCP_CMD_TIMEOUT=60000
MCP_MAX_OUTPUT=100000
EOF
  echo "✓ Generated auth token"
  echo ""
  echo "╔══════════════════════════════════════════════╗"
  echo "║  SAVE THIS — your auth token:                ║"
  echo "╠══════════════════════════════════════════════╣"
  echo "  $TOKEN"
  echo "╚══════════════════════════════════════════════╝"
  echo ""
else
  echo "✓ .env already exists, keeping existing token"
  TOKEN=$(grep MCP_AUTH_TOKEN "$ENV_FILE" | cut -d= -f2)
fi

# --- 5. Create systemd user service ---
SYSTEMD_DIR="$HOME/.config/systemd/user"
mkdir -p "$SYSTEMD_DIR"

cat > "$SYSTEMD_DIR/$SERVICE_NAME.service" <<EOF
[Unit]
Description=MCP EC2 Bridge Server
After=network.target

[Service]
Type=simple
WorkingDirectory=$INSTALL_DIR
EnvironmentFile=$INSTALL_DIR/.env
ExecStart=$(which node) $INSTALL_DIR/src/index.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
EOF

systemctl --user daemon-reload
systemctl --user enable "$SERVICE_NAME"
systemctl --user start "$SERVICE_NAME"

echo "✓ Systemd service created and started"

# --- 6. Enable lingering (survive logout) ---
if command -v loginctl &>/dev/null; then
  sudo loginctl enable-linger "$(whoami)" 2>/dev/null || true
  echo "✓ User lingering enabled (service persists after logout)"
fi

# --- 7. Ensure SSM Agent is running (for AWS MCP access) ---
if command -v amazon-ssm-agent &>/dev/null || systemctl list-units --type=service | grep -q amazon-ssm-agent; then
  if sudo systemctl is-active --quiet amazon-ssm-agent 2>/dev/null; then
    echo "✓ SSM Agent is running (enables AWS MCP access without extra ports)"
  else
    sudo systemctl enable amazon-ssm-agent 2>/dev/null || true
    sudo systemctl start amazon-ssm-agent 2>/dev/null || true
    echo "✓ SSM Agent started (enables AWS MCP access without extra ports)"
  fi
else
  echo "→ SSM Agent not found. Install it for AWS MCP support (no extra ports needed):"
  echo "  sudo dnf install -y amazon-ssm-agent && sudo systemctl enable --now amazon-ssm-agent"
fi

# --- 8. Firewall reminder ---
EC2_IP=$(curl -s --connect-timeout 3 http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo "<your-ec2-public-ip>")
PORT=$(grep MCP_PORT "$ENV_FILE" | cut -d= -f2)

echo ""
echo "══════════════════════════════════════════════════"
echo "  Setup complete!"
echo ""
echo "  Server running on port ${PORT:-3899}"
echo ""
echo "  Make sure your EC2 Security Group allows"
echo "  inbound TCP on port ${PORT:-3899}"
echo ""
echo "  Add to your Claude Code settings:"
echo ""
echo "  {"
echo "    \"mcpServers\": {"
echo "      \"ec2\": {"
echo "        \"url\": \"http://$EC2_IP:${PORT:-3899}/sse\","
echo "        \"headers\": {"
echo "          \"Authorization\": \"Bearer $TOKEN\""
echo "        }"
echo "      }"
echo "    }"
echo "  }"
echo ""
echo "  Or with mcp-remote (if URL config not supported):"
echo ""
echo "  {"
echo "    \"mcpServers\": {"
echo "      \"ec2\": {"
echo "        \"command\": \"npx\","
echo "        \"args\": [\"-y\", \"mcp-remote\","
echo "          \"http://$EC2_IP:${PORT:-3899}/sse\","
echo "          \"--header\","
echo "          \"Authorization: Bearer $TOKEN\"]"
echo "      }"
echo "    }"
echo "  }"
echo ""
echo "  ─── Alternative: AWS MCP (no extra ports) ───"
echo ""
echo "  If you have AWS credentials configured locally,"
echo "  you can use AWS SSM instead (no port 3899 needed)."
echo "  See aws-mcp-setup.md for details."
echo "══════════════════════════════════════════════════"
