# MCP EC2 Bridge

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io/) server that runs on your EC2 instance, giving Claude Code remote access to execute commands, read/write files, and manage your instance — no SSH required from the client side.

## How It Works

```
┌──────────────┐         HTTP/SSE          ┌──────────────────┐
│  Claude Code │  ◄───────────────────────► │  MCP EC2 Bridge  │
│  (your PC)   │   (port 3899, token auth)  │  (your EC2)      │
└──────────────┘                            └──────────────────┘
```

Claude Code connects to the MCP server over HTTP. The server exposes tools that let Claude run commands, read/write files, search code, and check system health on your EC2 instance.

## Tools Available

| Tool | Description |
|------|-------------|
| `execute_command` | Run any shell command |
| `read_file` | Read file contents (with optional line range) |
| `write_file` | Create or overwrite files |
| `list_directory` | List files in a directory |
| `search_files` | Search file contents with regex (uses ripgrep if available) |
| `system_info` | Get instance info (CPU, memory, disk, uptime) |
| `file_info` | Get file metadata (size, permissions, dates) |

## Quick Start

### 1. Install on your EC2 instance

SSH into your EC2 instance, then:

```bash
# Clone and run the installer
git clone https://github.com/superslashback/clawdbot-ec2.git
cd clawdbot-ec2/mcp-ec2-bridge
bash install.sh
```

The installer will:
- Install npm dependencies
- Generate a secure auth token
- Create and start a systemd user service
- Print your Claude Code configuration

### 2. Open EC2 Security Group

Add an inbound rule to your EC2 Security Group:
- **Type:** Custom TCP
- **Port:** 3899
- **Source:** Your IP (recommended) or `0.0.0.0/0`

### 3. Configure Claude Code

Add the MCP server to your Claude Code settings (`~/.claude/settings.json` or project `.claude/settings.json`):

**Option A — Direct URL (Claude Code 1.x+):**
```json
{
  "mcpServers": {
    "ec2": {
      "url": "http://<your-ec2-public-ip>:3899/sse",
      "headers": {
        "Authorization": "Bearer <your-token>"
      }
    }
  }
}
```

**Option B — Via mcp-remote (if URL config not supported):**
```json
{
  "mcpServers": {
    "ec2": {
      "command": "npx",
      "args": [
        "-y", "mcp-remote",
        "http://<your-ec2-public-ip>:3899/sse",
        "--header",
        "Authorization: Bearer <your-token>"
      ]
    }
  }
}
```

### 4. Use it

Open Claude Code and your EC2 tools will be available. Try:

> "Run `uptime` on my EC2 instance"
> "List the files in ~/my-project on EC2"
> "Show me the system info for my EC2 instance"

## Manual Setup (without installer)

```bash
cd mcp-ec2-bridge
npm install

# Create .env
cp .env.example .env
# Edit .env and set MCP_AUTH_TOKEN (generate with: openssl rand -hex 32)

# Start
npm start
```

## Configuration

All config is via environment variables (or `.env` file):

| Variable | Default | Description |
|----------|---------|-------------|
| `MCP_AUTH_TOKEN` | (required) | Bearer token for authentication |
| `MCP_PORT` | `3899` | Port to listen on |
| `MCP_CMD_TIMEOUT` | `60000` | Command timeout in ms |
| `MCP_MAX_OUTPUT` | `100000` | Max output size in bytes |

## Managing the Service

```bash
# Check status
systemctl --user status mcp-ec2-bridge

# View logs
journalctl --user -u mcp-ec2-bridge -f

# Restart
systemctl --user restart mcp-ec2-bridge

# Stop
systemctl --user stop mcp-ec2-bridge
```

## Security Notes

- **Always use a strong auth token** — the installer generates a 256-bit random token
- **Restrict your Security Group** — limit inbound on port 3899 to your IP only
- **For production use**, put this behind HTTPS (e.g., with Caddy or nginx reverse proxy)
- The server runs as your EC2 user and has the same permissions — commands execute as that user
