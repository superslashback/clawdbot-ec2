# Managing OpenClaw on EC2 via AWS MCP Servers

Connect Claude Code to your EC2 instance through AWS APIs — no SSH needed. Works from Claude Code CLI (Mac/Linux), Claude Code on the web, or any MCP-compatible client.

## How It Works

```
Claude Code (anywhere)  →  AWS MCP Server  →  AWS SSM API  →  EC2 (OpenClaw)
                           (uses IAM creds)    (no SSH/ports)
```

AWS Systems Manager (SSM) lets you run commands on your EC2 instance through the AWS API. The AWS MCP servers expose this as tools that Claude Code can call directly.

## Prerequisites

- EC2 instance running OpenClaw (Amazon Linux 2023 recommended)
- SSM Agent running on the instance (pre-installed on Amazon Linux 2023)
- IAM credentials with SSM + EC2 permissions
- `uv` / `uvx` installed (`curl -LsSf https://astral.sh/uv/install.sh | sh`)

## Quick Setup

### 1. Ensure SSM Agent is running on your EC2

SSH into your instance and verify:

```bash
sudo systemctl status amazon-ssm-agent
# Should show "active (running)"

# If not running:
sudo systemctl enable amazon-ssm-agent
sudo systemctl start amazon-ssm-agent
```

Your EC2 instance also needs an IAM Instance Role with `AmazonSSMManagedInstanceCore` policy attached.

### 2. Create IAM credentials for Claude Code

Create an IAM user (or use SSO) with these permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ssm:SendCommand",
        "ssm:GetCommandInvocation",
        "ssm:ListCommandInvocations",
        "ssm:DescribeInstanceInformation",
        "ec2:DescribeInstances",
        "ec2:StartInstances",
        "ec2:StopInstances",
        "ec2:RebootInstances"
      ],
      "Resource": "*"
    }
  ]
}
```

Configure credentials locally:

```bash
aws configure
# Enter your Access Key ID, Secret Access Key, and region
```

### 3. Add AWS MCP servers to Claude Code

**Option A — CLI command (recommended):**

```bash
# Full AWS API access (includes SSM RunCommand)
claude mcp add aws-api \
  -s user \
  -e AWS_REGION=us-east-1 \
  -- uvx awslabs.aws-api-mcp-server@latest

# EC2-specific management (start/stop/describe instances)
claude mcp add ec2 \
  -s user \
  -e AWS_REGION=us-east-1 \
  -e ALLOW_WRITE=true \
  -- uvx awslabs.ec2-mcp-server@latest
```

**Option B — Edit settings directly:**

Add to `~/.claude/settings.json`:

```json
{
  "mcpServers": {
    "aws-api": {
      "command": "uvx",
      "args": ["awslabs.aws-api-mcp-server@latest"],
      "env": {
        "AWS_REGION": "us-east-1"
      }
    },
    "ec2": {
      "command": "uvx",
      "args": ["awslabs.ec2-mcp-server@latest"],
      "env": {
        "AWS_REGION": "us-east-1",
        "ALLOW_WRITE": "true"
      }
    }
  }
}
```

**Option C — Project-level (`.mcp.json` in repo root):**

Already configured in this repo — just clone and open with Claude Code.

### 4. Use it

Once configured, Claude Code can manage your OpenClaw instance directly:

**Run commands on EC2 via SSM:**
> "Run `systemctl status openclaw` on my EC2 instance i-0abc123def456"

> "Check the OpenClaw logs on EC2: `journalctl -u openclaw --tail 50`"

> "Update OpenClaw on my EC2: `cd ~/openclaw && git pull && npm install`"

**Manage the EC2 instance:**
> "List my running EC2 instances"

> "Stop my EC2 instance i-0abc123def456"

> "What's the public IP of my OpenClaw instance?"

## Example SSM Commands for OpenClaw Management

| Task | SSM Command |
|------|-------------|
| Check status | `systemctl status openclaw` |
| View logs | `journalctl -u openclaw --tail 100` |
| Restart OpenClaw | `systemctl restart openclaw` |
| Update OpenClaw | `cd ~/openclaw && git pull && npm install && systemctl restart openclaw` |
| Check Node version | `node --version` |
| Check disk space | `df -h` |
| Check memory | `free -h` |

## Two Approaches Compared

| Feature | AWS MCP (this guide) | MCP EC2 Bridge (../mcp-ec2-bridge) |
|---------|---------------------|-------------------------------------|
| Transport | AWS API (SSM) | Direct HTTP/SSE |
| Auth | IAM credentials | Bearer token |
| Extra ports | None needed | Port 3899 |
| Setup complexity | Moderate (IAM setup) | Simple (run installer) |
| Works from web Claude | Yes (if AWS creds available) | Yes (if port open) |
| Dependency | AWS CLI + uvx | Node.js |

Use **AWS MCP** if you already have AWS credentials configured. Use **MCP EC2 Bridge** for a simpler, self-contained setup.

## Troubleshooting

**"Instance not found in SSM"**
- Verify SSM Agent is running: `sudo systemctl status amazon-ssm-agent`
- Verify the instance has an IAM role with `AmazonSSMManagedInstanceCore`
- Check the instance is in the same region as your `AWS_REGION`

**"Access Denied"**
- Verify your IAM user/role has the SSM and EC2 permissions listed above
- Check `aws sts get-caller-identity` returns the expected account

**"uvx not found"**
- Install uv: `curl -LsSf https://astral.sh/uv/install.sh | sh`
- Restart your terminal or run `source ~/.bashrc`
