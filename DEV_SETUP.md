# Developer EC2 Setup: Clawdbot + Claude Code

> **Use case:** Development environment for iterating on projects (e.g., sentiment-analyzer-gsk) using Claude Code, plus a general-purpose AI agent via WhatsApp.
>
> **Instance:** t3.small recommended ($15/month) - t3.micro works but will feel sluggish during builds
>
> **Access:** SSH + EC2 Instance Connect

---

## Quick Start (If You're Impatient)

```bash
# 1. Launch instance with this user data (see Part 2 for full instructions)
# 2. Connect via Instance Connect or SSH
# 3. Run:
cd ~ && curl -fsSL https://clawd.bot/install.sh | bash
clawdbot onboard
```

---

## Part 1: Prerequisites

- [ ] AWS account with EC2 access
- [ ] Claude Pro subscription (for clawdbot) OR Anthropic API key (for Claude Code CLI)
- [ ] GitHub account (for `gh` CLI authentication)
- [ ] SSH key pair (optional - can use Instance Connect instead)

---

## Part 2: Launch EC2 Instance

### Instance Configuration

| Setting | Value |
|---------|-------|
| **AMI** | Amazon Linux 2023 (default) |
| **Instance type** | `t3.small` (or `t3.medium` for heavier workloads) |
| **Key pair** | Create new or use existing (or "Proceed without" for Instance Connect only) |
| **Storage** | 30 GiB gp3 |
| **Security group** | SSH (22) from your IP or 0.0.0.0/0 |

### User Data Script

Paste this in **Advanced details → User data**:

```bash
#!/bin/bash
set -euo pipefail

# Log everything for debugging
exec > >(tee /var/log/user-data.log) 2>&1
echo "Starting user data script at $(date)"

# System updates
dnf update -y

# Install development essentials
dnf install -y \
    git \
    docker \
    vim \
    tmux \
    htop \
    jq \
    unzip \
    gcc \
    gcc-c++ \
    make \
    openssl-devel \
    zlib-devel

# Start Docker
systemctl enable docker
systemctl start docker
usermod -aG docker ec2-user

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
    -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Install Node.js 22 via NodeSource
curl -fsSL https://rpm.nodesource.com/setup_22.x | bash -
dnf install -y nodejs

# Install GitHub CLI
dnf install -y 'dnf-command(config-manager)'
dnf config-manager --add-repo https://cli.github.com/packages/rpm/gh-cli.repo
dnf install -y gh

# Install Claude Code CLI (for ec2-user)
sudo -u ec2-user bash -c 'npm install -g @anthropic-ai/claude-code'

# Create workspace directories
mkdir -p /home/ec2-user/{projects,clawdbot-workspace}
chown -R ec2-user:ec2-user /home/ec2-user/projects
chown -R ec2-user:ec2-user /home/ec2-user/clawdbot-workspace

# Set up shell conveniences for ec2-user
cat >> /home/ec2-user/.bashrc << 'BASHRC'

# Aliases
alias ll='ls -alF'
alias la='ls -A'
alias l='ls -CF'
alias gs='git status'
alias gd='git diff'
alias gl='git log --oneline -20'
alias dc='docker-compose'
alias dps='docker ps'
alias dlogs='docker logs -f'

# Prompt with git branch
parse_git_branch() {
    git branch 2> /dev/null | sed -e '/^[^*]/d' -e 's/* \(.*\)/ (\1)/'
}
export PS1='\[\033[01;32m\]\u@\h\[\033[00m\]:\[\033[01;34m\]\w\[\033[33m\]$(parse_git_branch)\[\033[00m\]\$ '

# Claude Code config
export ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}"

# Node
export PATH="$HOME/.npm-global/bin:$PATH"
BASHRC

chown ec2-user:ec2-user /home/ec2-user/.bashrc

echo "User data script completed at $(date)"
```

### Launch and Wait

1. Click **Launch instance**
2. Wait for instance to reach **Running** state
3. Wait additional 3-5 minutes for user data script to complete
4. Verify setup by checking `/var/log/user-data.log` after connecting

---

## Part 3: Connect to Instance

### Option A: EC2 Instance Connect (No Keys)

1. EC2 Console → Instances → Select instance
2. Click **Connect**
3. Choose **EC2 Instance Connect** tab
4. Click **Connect**

### Option B: SSH (If You Created a Key Pair)

```bash
ssh -i /path/to/your-key.pem ec2-user@<public-ip>
```

---

## Part 4: Initial Configuration

### 4.1 Verify Installation

```bash
# Check versions
node --version      # Should be v22.x
git --version       # Should be 2.40+
docker --version    # Should be 24.x or 25.x
gh --version        # Should be 2.x
claude --version    # Claude Code CLI
```

If `claude` command not found, install it:
```bash
npm install -g @anthropic-ai/claude-code
```

### 4.2 Authenticate GitHub CLI

```bash
gh auth login
```

Choose:
- GitHub.com
- HTTPS
- Authenticate with a web browser (opens a code you enter at github.com/login/device)

### 4.3 Configure Git

```bash
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
git config --global init.defaultBranch main
git config --global pull.rebase true
```

### 4.4 Set Up Claude Code CLI

Create your Anthropic API key at https://console.anthropic.com/

```bash
# Option A: Environment variable (temporary)
export ANTHROPIC_API_KEY="sk-ant-..."

# Option B: Persist in bashrc
echo 'export ANTHROPIC_API_KEY="sk-ant-..."' >> ~/.bashrc
source ~/.bashrc
```

Test it:
```bash
claude "Hello, can you see me?"
```

---

## Part 5: Install Clawdbot

### 5.1 Run the Installer

```bash
curl -fsSL https://clawd.bot/install.sh | bash
```

### 5.2 Run Onboarding

```bash
clawdbot onboard
```

This interactive wizard will:
- Set up your workspace
- Configure Claude authentication (use your Claude Pro session cookie)
- Connect channels (WhatsApp, etc.)

### 5.3 Get Claude Session Cookie

Since you're on a real terminal (not Android), this is easier:

1. Open Chrome/Firefox on your local machine
2. Go to https://claude.ai and sign in
3. Open DevTools (F12) → Application → Cookies → claude.ai
4. Copy the value of `sessionKey`
5. Paste when clawdbot onboard asks for it

### 5.4 Pair WhatsApp

During onboarding, or separately:

```bash
clawdbot pair whatsapp
```

Scan the QR code with WhatsApp → Linked Devices → Link a Device

### 5.5 Start the Gateway (Daemon Mode)

```bash
clawdbot gateway --daemon
```

Or run in tmux for persistence:
```bash
tmux new -s clawdbot
clawdbot gateway
# Ctrl+B, D to detach
# tmux attach -t clawdbot to reattach
```

---

## Part 6: Clone Your Projects

### Clone sentiment-analyzer-gsk

```bash
cd ~/projects
gh repo clone <your-username>/sentiment-analyzer-gsk
cd sentiment-analyzer-gsk
```

### Development Workflow with Claude Code

```bash
# Start Claude Code in your project
cd ~/projects/sentiment-analyzer-gsk
claude

# Or run a specific task
claude "Review the codebase and suggest improvements to error handling"
```

---

## Part 7: Persistent Sessions with tmux

tmux keeps your sessions alive even if SSH disconnects.

### Basic tmux Usage

```bash
# Create named sessions
tmux new -s dev          # Development work
tmux new -s clawdbot     # Clawdbot gateway

# Detach: Ctrl+B, then D
# List sessions: tmux ls
# Reattach: tmux attach -t dev

# Split panes
# Ctrl+B, % = vertical split
# Ctrl+B, " = horizontal split
# Ctrl+B, arrow = switch panes
```

### Recommended Session Layout

```bash
# Terminal 1: Clawdbot gateway
tmux new -s clawdbot
clawdbot gateway
# Ctrl+B, D

# Terminal 2: Development
tmux new -s dev
cd ~/projects/sentiment-analyzer-gsk
# Ctrl+B, D
```

---

## Part 8: Docker-Based Development (Optional)

If your project uses Docker:

```bash
# Your user is already in docker group (may need to re-login)
newgrp docker

# Test
docker run hello-world

# Docker Compose
cd ~/projects/sentiment-analyzer-gsk
docker-compose up -d
```

---

## Part 9: Keeping Costs Down

### Stop When Not Using

```bash
# From your local machine, or AWS Console
aws ec2 stop-instances --instance-ids i-xxxxx
```

Storage continues to cost ~$2.40/month (30GB gp3), but compute stops.

### Start When Needed

```bash
aws ec2 start-instances --instance-ids i-xxxxx
```

> **Note:** Public IP changes on stop/start unless you use an Elastic IP ($0 when attached to running instance, $3.65/month when not).

### Right-Size Your Instance

| Workload | Instance | Monthly Cost |
|----------|----------|--------------|
| Light dev, clawdbot only | t3.micro | ~$7.60 |
| Regular dev work | t3.small | ~$15.20 |
| Heavy builds, multiple services | t3.medium | ~$30.40 |

Change instance type: Stop → Actions → Instance Settings → Change Instance Type → Start

---

## Part 10: Maintenance

### Update Clawdbot

```bash
clawdbot update
```

### Update Claude Code CLI

```bash
npm update -g @anthropic-ai/claude-code
```

### Update System Packages

```bash
sudo dnf update -y
```

### Refresh Claude Cookie

When clawdbot stops responding (cookie expired):

1. Get fresh cookie from claude.ai (DevTools method)
2. Update clawdbot config:
```bash
clawdbot config set claude.sessionKey "new-cookie-value"
clawdbot restart
```

Or re-run onboarding:
```bash
clawdbot onboard --reconfigure
```

---

## Part 11: Troubleshooting

### Check User Data Script Logs

```bash
sudo cat /var/log/user-data.log
```

### Docker Permission Denied

```bash
# Re-add yourself to docker group and reload
sudo usermod -aG docker $USER
newgrp docker
```

### Claude Code "API Key Invalid"

```bash
# Verify key is set
echo $ANTHROPIC_API_KEY

# Test API directly
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model":"claude-sonnet-4-20250514","max_tokens":10,"messages":[{"role":"user","content":"Hi"}]}'
```

### Clawdbot Gateway Won't Start

```bash
# Check for existing process
pgrep -f clawdbot

# Kill if stuck
pkill -f clawdbot

# Check logs
cat ~/.clawdbot/logs/gateway.log

# Try verbose mode
clawdbot gateway --verbose
```

### Disk Space Issues

```bash
# Check usage
df -h

# Find large files
du -sh ~/projects/* | sort -h

# Clean Docker
docker system prune -a

# Clean npm cache
npm cache clean --force
```

---

## Quick Reference

| Task | Command |
|------|---------|
| Start Claude Code | `claude` or `claude "prompt"` |
| Start Clawdbot | `clawdbot gateway` |
| Clawdbot as daemon | `clawdbot gateway --daemon` |
| Pair WhatsApp | `clawdbot pair whatsapp` |
| Update Clawdbot | `clawdbot update` |
| GitHub auth | `gh auth login` |
| Clone repo | `gh repo clone owner/repo` |
| New tmux session | `tmux new -s name` |
| Attach to tmux | `tmux attach -t name` |
| Detach from tmux | `Ctrl+B, D` |
| Check instance costs | AWS Console → Billing |

---

## File Locations

| What | Where |
|------|-------|
| Projects | `~/projects/` |
| Clawdbot config | `~/.clawdbot/` |
| Clawdbot workspace | `~/clawdbot-workspace/` or `~/clawd/` |
| Clawdbot logs | `~/.clawdbot/logs/` |
| User data log | `/var/log/user-data.log` |
| Bash config | `~/.bashrc` |

---

*Last updated: 2026-01-24*
