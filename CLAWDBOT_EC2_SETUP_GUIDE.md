# Clawdbot EC2 Setup Guide (Android-Friendly)

> **What this does:** Sets up a personal AI assistant (Clawdbot) on AWS that you can chat with via WhatsApp. It runs 24/7 and uses Claude AI.
>
> **Time needed:** 30-45 minutes for first-time setup
>
> **Monthly cost:** ~$0-5 (t3.micro is free-tier eligible for 12 months; storage ~$1/month) + Claude access (see options below)

---

<details>
<summary><b>Prerequisites Checklist</b></summary>

Before starting, confirm you have:

- [ ] **AWS Account** - Already created and verified (you can sign into console.aws.amazon.com)
- [ ] **AI Model Access** - One of:
  - **Google AI Studio (FREE, recommended)** - Just need a Google account at aistudio.google.com
  - Claude Pro subscription ($20/month flat) at claude.ai
  - Anthropic API account (pay-per-use) at console.anthropic.com
  - DeepSeek account (5M free tokens) at platform.deepseek.com
- [ ] **WhatsApp** - Installed on your Android phone with an active number
- [ ] **Chrome Browser** - On your Android phone

</details>

---

## Part 1: Choose Your AI Model

Clawdbot supports multiple AI providers. Choose based on your budget:

<details>
<summary><b>Option A: Claude Pro Subscription (Flat $20/month)</b></summary>

If you have a Claude Pro or Claude Max subscription at claude.ai, you can use OAuth login. **No API key needed.**

**Pros:** Flat monthly cost, no usage surprises
**Cons:** Requires browser-based login during setup

**What you need:** Your claude.ai login credentials (email/password or Google/SSO)

Skip to Part 2 - you'll authenticate during clawdbot setup.

</details>

<details>
<summary><b>Option B: Anthropic API Key (Pay-Per-Use)</b></summary>

If you prefer pay-as-you-go pricing, create an API key.

**Pros:** Only pay for what you use, might be cheaper for light usage
**Cons:** Costs can vary, need to monitor usage

#### Step 1.1: Create Anthropic Account

1. On your phone, open Chrome
2. Go to: `https://console.anthropic.com`
3. Sign up for an account (or sign in if you have one)
4. You may need to add a payment method

#### Step 1.2: Create an API Key

1. Once logged in, go to: `https://console.anthropic.com/settings/keys`
2. Tap **"Create Key"**
3. Give it a name like `clawdbot-ec2`
4. Tap **"Create Key"**
5. **IMPORTANT:** Copy the key immediately - it starts with `sk-ant-`
6. Save it somewhere safe (email it to yourself or paste in a secure note)

> ⚠️ **SECURITY WARNING:** This API key is like a password.
> - **Don't share it** with anyone or post it online
> - **Don't paste it on command line** directly - it gets saved to bash history
> - **Don't commit it to git** - add `.env` to your `.gitignore`
> - **If exposed:** Immediately delete the key in your Anthropic console and create a new one

#### Step 1.3: Add Credits (If Needed)

New Anthropic accounts may have free credits. If not:
1. Go to: `https://console.anthropic.com/settings/billing`
2. Add a payment method
3. Add credits ($5-10 is enough to start)

</details>

<details>
<summary><b>Option C: Google AI Studio - Gemini (FREE, Recommended)</b></summary>

**The best free option.** Google AI Studio provides generous free tier access to Gemini models:

| Model | Free Requests/Day | Best For |
|-------|-------------------|----------|
| **Gemini 2.5 Flash** | 500/day | General use (recommended) |
| Gemini 2.5 Flash-Lite | 1,000/day | High-volume, simpler tasks |
| Gemini 2.5 Pro | 100/day | Complex reasoning |

**Pros:** Completely free, no credit card required, high daily limits
**Cons:** No built-in web search (need to install skills), not available in EU/UK/Switzerland

#### Step 1.4: Create Google AI Studio Account

1. On your phone, open Chrome
2. Go to: `https://aistudio.google.com`
3. Sign in with your Google account (or create one)
4. Accept the terms of service

#### Step 1.5: Get Your API Key

1. Once signed in, look for **"Get API key"** button (top-left or in sidebar)
2. Tap **"Create API key"**
3. Select **"Create API key in new project"** (recommended)
4. Wait a few seconds for the key to generate
5. **IMPORTANT:** Copy the API key immediately - it starts with `AIza`
6. Save it somewhere safe (email it to yourself or paste in a secure note)

> ⚠️ **SECURITY WARNING:** This API key is like a password.
> - **Don't share it** with anyone or post it online
> - **Don't paste it on command line** directly - it gets saved to bash history
> - **Don't commit it to git** - add `.env` to your `.gitignore`
> - **If exposed:** Immediately delete the key in Google AI Studio and create a new one

#### Step 1.6: Verify Your Key (Optional)

You can test your key works by visiting the API key management page:
1. Go to: `https://aistudio.google.com/apikey`
2. Your key should be listed there
3. You can see usage stats and manage keys from this page

**Important regional note:** Free tier is NOT available for apps serving users in EU, UK, or Switzerland. If you're in these regions, you'll need to set up billing or use a different provider.

Skip to Part 2 - you'll enter the API key during clawdbot setup (Part 4, Step 4.3).

</details>

<details>
<summary><b>Option D: DeepSeek - Free Trial</b></summary>

DeepSeek offers 5 million free tokens on signup (~$8 value, valid 30 days).

**Pros:** Strong reasoning model, extremely cheap after trial ($0.28/M tokens)
**Cons:** 30-day trial limit, then requires payment

#### Step 1.7: Create DeepSeek Account

1. Go to: `https://platform.deepseek.com`
2. Sign up for an account
3. You'll receive 5 million free tokens automatically
4. Navigate to API Keys section to create a key

*Detailed clawdbot configuration for DeepSeek coming in a future guide update.*

</details>

---

## Part 2: Launch Your EC2 Instance

You'll do this from your phone's browser.

<details>
<summary><b>Step 2.1: Open EC2 Console</b></summary>

1. Open Chrome on your Android
2. Go to: `https://console.aws.amazon.com/ec2`

   > ⚠️ **If you have the AWS Console Android app installed:** Uninstall it first, or use a different browser. The app will intercept this link but cannot create EC2 instances - you need the full web console.

3. Sign in if prompted
4. **Important:** Check the region in the top-right corner. Pick one close to you:
   - US East (N. Virginia) - `us-east-1`
   - US West (Oregon) - `us-west-2`
   - Europe (Ireland) - `eu-west-1`

   > Remember your region! You'll need it later.

</details>

<details>
<summary><b>Step 2.2: Launch Instance</b></summary>

1. Tap the hamburger menu (☰) if on mobile view
2. Tap **"Instances"** in the left sidebar
3. Tap **"Launch instances"** (orange button)

</details>

<details>
<summary><b>Step 2.3: Configure Instance</b></summary>

Fill in these settings exactly:

**Name and tags:**
```
clawdbot-server
```

**Application and OS Images (Amazon Machine Image):**
- Keep **Amazon Linux 2023** selected (it's the default)
- Should show "Free tier eligible"

**Instance type:**
```
t3.micro
```
> Free tier eligible. We'll upgrade later if needed.

> **Check Your Free Tier Status BEFORE Launching:**
>
> Not all AWS accounts qualify for the free tier. Check your eligibility:
>
> 1. **Go to:** `https://console.aws.amazon.com/billing/home#/freetier`
>    - Or navigate: AWS Console → Billing and Cost Management → Free Tier
> 2. **Look for:** "Free Tier usage" section showing your remaining benefits
> 3. **Check if t3.micro shows as free tier eligible** for your account
>
> **If you're NOT free tier eligible** (account older than 12 months, or organization account):
> - t3.micro costs approximately **$8/month** (varies by region)
> - This is still very affordable for a 24/7 personal assistant
> - You can estimate costs at: `https://calculator.aws.amazon.com`
>
> **Common reasons for no free tier:**
> - Account is over 12 months old (free tier expires after first year)
> - Using an AWS Organizations member account
> - Already exhausted free tier hours this month

> ⚠️ **Memory Note:** t3.micro has only 1GB RAM, which barely meets clawdbot's minimum requirements. You may experience slowness during installation or heavy use. If you see "JavaScript heap out of memory" errors or the gateway crashes unexpectedly, consider upgrading to t3.small (~$15/month) which has 2GB RAM.

**Key pair (login):**
- Select **"Proceed without a key pair"**
- (We'll use EC2 Instance Connect instead - no keys needed!)

**Network settings:**
- Tap **"Edit"**
- Keep VPC and subnet as default
- **Auto-assign public IP:** Enable
- **Firewall (security groups):** Create security group
- **Security group name:** `clawdbot-sg`
- **Description:** `Clawdbot access`

**Inbound security group rules:**
Keep the default SSH rule:
| Type | Port | Source |
|------|------|--------|
| SSH  | 22   | 0.0.0.0/0 |

> This allows SSH from anywhere, which is fine since we use Instance Connect (session-based, no permanent keys).

**Configure storage:**
- Change from `8` GiB to **`20`** GiB
- Keep `gp3` type

**Advanced details (expand this section):**
- Scroll down to **"User data"** (at the very bottom)
- Paste this script exactly:

> **Copy-paste tips:**
> - Select all the code below (triple-click to select line-by-line)
> - If copying from mobile: long-press, drag handles to select entire script
> - After pasting, scroll through to verify no formatting issues (curly quotes, extra spaces)
> - Common issue: smart quotes (`"` → `"`) - if you see curly quotes, re-copy from a desktop browser

```bash
#!/bin/bash
set -e

# Log output for debugging
exec > >(tee /var/log/user-data.log) 2>&1
echo "Starting setup at $(date)"

# System updates
dnf update -y

# Install Node.js 22 (Amazon Linux 2023 native package - more reliable than NodeSource)
# chkconfig provides the 'alternatives' command for managing Node versions
dnf install -y chkconfig nodejs22 nodejs22-npm

# Set Node 22 as default (npm follows automatically, no separate alternative needed)
alternatives --set node /usr/bin/node-22

# Create workspace directory
mkdir -p /home/ec2-user/clawd
chown ec2-user:ec2-user /home/ec2-user/clawd

echo "Base setup complete at $(date)"
echo "Run 'clawdbot' installation manually after connecting"
```

</details>

<details>
<summary><b>Step 2.4: Launch!</b></summary>

1. Review the **Summary** panel (on the right on desktop, at the bottom on mobile)
2. Tap **"Launch instance"**
3. Wait for "Success" message
4. Tap **"View all instances"**

</details>

<details>
<summary><b>Step 2.5: Wait for Instance to Start</b></summary>

1. Your instance will show "Pending" status
2. Wait 2-3 minutes until it shows **"Running"**
3. Wait another 3-5 minutes for the User Data script to complete
4. Note your **Instance ID** (starts with `i-`) - you'll need it

**✓ Part 2 Success Criteria:**
- Instance state shows "Running" in EC2 console
- Instance has a Public IPv4 address assigned
- Status checks show "2/2 checks passed"

</details>

---

## Part 3: Connect to Your Instance

We'll use EC2 Instance Connect - it works directly in your browser, no SSH keys needed!

> **CRITICAL: Two Different Shells in AWS Console**
>
> AWS has two shell icons that look similar but connect to **completely different machines**:
>
> | Feature | EC2 Instance Connect ✓ | AWS CloudShell ✗ |
> |---------|------------------------|------------------|
> | **How to access** | EC2 → Instances → Select → Connect → Connect | Square icon with `>` in top-right navbar |
> | **What it connects to** | YOUR EC2 instance | AWS-managed container (NOT your EC2) |
> | **If you install clawdbot here** | Installs correctly ✓ | Installs on wrong machine! ✗ |
>
> **Always use: EC2 → Instances → [your instance] → Connect → Connect**
>
> If you accidentally use CloudShell (the navbar icon), any installation will be on the wrong machine and won't work.

<details>
<summary><b>Step 3.1: Open Connection</b></summary>

1. In the EC2 Instances list, tap your instance's checkbox
2. Tap **"Connect"** button at the top
3. Select the **"EC2 Instance Connect"** tab
4. Keep username as `ec2-user`
5. Tap **"Connect"**

A new browser tab opens with a terminal. You're now inside your server!

> **Tip:** If you're on a phone, rotate to landscape mode for better terminal viewing.

> **Copy/Paste Tip:** On mobile or laptop, use **right-click > Copy** and **right-click > Paste** (or long-press on mobile). Keyboard shortcuts like Ctrl+C may send control characters to the terminal instead of copying.

</details>

<details>
<summary><b>Step 3.2: Verify Setup Complete</b></summary>

In the terminal, first check if the user data script is still running:

```bash
cloud-init status --wait
```

**Expected output when ready:**
```
status: done
```

> **Timing note:** On t3.micro, this can take 5-10 minutes (swap is slower than RAM). If it takes longer than 15 minutes, something may have failed - check the log with `cat /var/log/user-data.log`.
>
> **If you see `status: running`:** The script is still working. Wait and run the command again.
>
> **If you see `status: error`:** Check `cat /var/log/cloud-init-output.log` for details.

When done, verify Node.js:

```bash
node --version
```

You should see something like `v22.x.x`

If you see "command not found", check the user data log:

```bash
cat /var/log/user-data.log
```

**Look for the last line:** It should say "Base setup complete at ..." If you see error messages instead, the script failed.

> **Note:** Instance Connect sessions timeout after 60 minutes. This is normal—your gateway keeps running in the background. Simply refresh the browser and reconnect.

**✓ Part 3 Success Criteria:**
- `cloud-init status` shows `status: done`
- `node --version` returns `v22.x.x` or similar
- Terminal responds to commands

</details>

---

## Part 4: Install Clawdbot

Now we'll install and configure Clawdbot.

<details>
<summary><b>Step 4.1: Add Swap Space (Required for t3.micro)</b></summary>

If you're on **t3.micro** (1GB RAM), you MUST add swap space or the installer will be killed by the out-of-memory (OOM) killer. Skip this step if you're on t3.small or larger.

```bash
sudo fallocate -l 4G /swapfile
```

```bash
sudo chmod 600 /swapfile
```

```bash
sudo mkswap /swapfile
```

```bash
sudo swapon /swapfile
```

```bash
free -h
```

**Expected output:** The `Swap:` row should show `4.0Gi` in the `total` column.

> **Why 4GB?** The installer compiles native modules which can spike memory usage. 4GB swap provides enough headroom for reliable installation on t3.micro.

</details>

<details>
<summary><b>Step 4.2: Install Clawdbot</b></summary>

Run the official installer:

```bash
curl -fsSL https://clawd.bot/install.sh | bash
```

This takes 2-3 minutes on t3.small, or **5-10 minutes on t3.micro** (swap is slower than RAM). Wait for it to complete.

> **t3.micro users - what to expect:**
> - **No output for several minutes** is normal (native modules compiling)
> - **Don't press Ctrl+C** - it will corrupt the installation
> - If you see `Killed`: Swap wasn't set up correctly. Re-run Step 4.1, verify `free -h` shows 4GB swap, then retry.
>
> **If your browser tab disconnects:** Don't panic. Reconnect and run `clawdbot --version`. If it returns a version number, the install completed successfully. If "command not found", check if the install is still running with `ps aux | grep npm` before retrying.

</details>

<details>
<summary><b>Step 4.3: Run the Setup Wizard</b></summary>

Start the onboarding wizard:

```bash
clawdbot onboard
```

The wizard will guide you through setup. When it asks about the model/auth provider:

#### If you chose Option A (Claude Pro subscription):

1. Select **Anthropic** when prompted for model provider
2. Select **Anthropic token** auth method
3. A URL will appear - you may need to open it in your phone's browser
4. Log into your claude.ai account
5. Authorize the connection
6. Return to the terminal - it should show success

#### If you chose Option B (Anthropic API Key):

1. Select **Anthropic** when prompted for model provider
2. Select **Anthropic API key** auth method
3. Paste your Anthropic API key (the `sk-ant-...` key from Part 1)
4. Follow the remaining prompts

#### If you chose Option C (Google AI Studio / Gemini) - RECOMMENDED FREE:

1. Select **Google** when prompted for model provider:
   ```
   ◆ Model/auth provider
     ○ OpenAI
     ○ Anthropic
     ○ MiniMax
     ○ Qwen
     ○ Synthetic
     ○ Venice AI
     ● Google              ← SELECT THIS
     ○ Copilot
     ...
   ```

2. When prompted for authentication, choose **API key** method

3. Paste your Google AI Studio API key (the `AIza...` key from Step 1.5)

4. When prompted for default model, select **Gemini 2.5 Flash** (recommended):
   ```
   ◆ Default model
     ○ gemini-2.5-pro          ← 100 req/day, complex tasks
     ● gemini-2.5-flash        ← 500 req/day, RECOMMENDED
     ○ gemini-2.5-flash-lite   ← 1,000 req/day, simpler tasks
   ```

5. **IMPORTANT - Install skills for web search:**
   When prompted about skills, install these (Gemini has no built-in web search):
   - `bird` - for X/Twitter trending topics
   - `blogwatcher` - for RSS/blog monitoring
   - `summarize` - for content summarization

> **Tip for mobile:** When pasting, long-press in the terminal and select "Paste"

After authentication, follow the remaining prompts (workspace location, etc.)

</details>

<details>
<summary><b>Step 4.4: Start the Gateway</b></summary>

After onboarding completes, start Clawdbot:

```bash
clawdbot gateway
```

You should see messages about the gateway starting. Keep this terminal open for now.

**✓ Part 4 Success Criteria:**
- `clawdbot --version` returns a version number
- Swap is active: `free -h` shows ~4Gi swap
- Setup wizard completed without errors

</details>

---

## Part 5: Connect WhatsApp

Now let's connect your WhatsApp to Clawdbot.

<details>
<summary><b>Step 5.1: Start WhatsApp Pairing</b></summary>

If the gateway is running, you must stop it first before pairing:

```bash
# Stop the gateway if it's running
pkill -f "clawdbot gateway"

# Start the WhatsApp pairing process
clawdbot channels login
```

When prompted:
1. Select **"Link with phone number"** option
2. Enter your phone number in E.164 format

**Phone Number Format (E.164):**

Enter your phone number as digits only, starting with country code:

| Country | Your Number | Enter As | Notes |
|---------|-------------|----------|-------|
| USA/Canada | +1 (202) 555-1234 | `12025551234` | |
| UK | +44 **0**20 7123 4567 | `442071234567` | Drop the leading 0 after country code |
| India | +91 98765 43210 | `919876543210` | |
| Brazil | +55 11 9876-5432 | `5511987654321` | |

**Common mistakes to avoid:**
- ❌ `440207123456` - UK with leading 0 kept (wrong)
- ❌ `+1 202 555 1234` - spaces included (wrong)
- ❌ `202-555-1234` - missing country code (wrong)
- ✓ `12025551234` - correct: country code + number, digits only

**Quick rules:**
- No plus sign, no spaces, no dashes—just digits
- Country code first, then the number (drop any leading 0 in area code)
- WhatsApp also accepts format with `+` (e.g., `+12025551234`)

> **Tip:** Unsure of your country code? Search "country code [your country]" or check your phone's WhatsApp settings.

</details>

<details>
<summary><b>Step 5.2: Link with Phone Number (Recommended for Single Device)</b></summary>

> **WhatsApp version note:** "Link with phone number" requires WhatsApp 2.23.x or later. To check: WhatsApp → Settings → Help → App info. Update from your app store if needed.

> **WhatsApp Linking Notes:**
> - You can link up to **4 devices** (including this bot). If you hit the limit, unlink one in WhatsApp → Linked Devices.
> - The 8-digit pairing code is valid for about **20-30 minutes**. If it expires, just run the command again.
> - If you enter the wrong code too many times (5+), WhatsApp blocks retries for 1-12 hours.
> - If your phone is offline for **14+ days**, the linked device auto-logs out. Just re-pair.

Since you're doing this on your phone, use the **phone number method** instead of scanning a QR code:

1. When the pairing screen appears, look for **"Link with phone number"** option
2. Select your country and enter your phone number
3. An **8-digit code** will appear on screen

Now, on the same phone:

4. Open the **WhatsApp app**
5. Tap the three dots (⋮) menu
6. Tap **"Linked Devices"**
7. Tap **"Link a Device"**
8. Tap **"Link with phone number instead"** (below the camera)
9. Enter the **8-digit code** from the terminal

</details>

<details>
<summary><b>Step 5.3: Verify Connection</b></summary>

After entering the code, you should see a success message in the terminal.

**Verify WhatsApp is connected:**
```bash
clawdbot channels status
```
Expected output: `whatsapp: connected` ✓

**Test with a message:**
- Open any WhatsApp chat
- Type: `hello clawdbot`

> **Response timing:**
> - **First message:** May take 30-60 seconds (connection initializing)
> - **Self-messages:** Have ~5 minute delay due to WhatsApp limitations
> - **Messages from others:** Near-instant response
>
> **For fastest testing:** Have someone else send you a WhatsApp message.

You should get a response from Claude!

**If no response after 2 minutes:**
1. Check gateway is running: `pgrep -f 'clawdbot gateway'`
2. Check WhatsApp status: `clawdbot channels status`
3. Check logs: `clawdbot logs --tail 20`

> **If it shows disconnected:** Just run `clawdbot channels login` again to re-pair.

</details>

<details>
<summary><b>Step 5.4: Run Gateway in Background</b></summary>

Now let's run the gateway so it stays running even after you disconnect.

> **Choose ONE method below** (don't use both):
> - **Option 1 (Daemon)**: Best for 24/7 operation, auto-restarts on reboot
> - **Option 2 (nohup)**: Simple, but requires manual restart after reboot
>
> ⚠️ Running both causes port conflict: `EADDRINUSE: address already in use`

```bash
# Option 1: Install as system service (recommended for 24/7 operation)
clawdbot onboard --install-daemon

# --- OR ---

# Option 2: Use nohup for simple background running (skip if you used Option 1)
nohup clawdbot gateway > ~/clawdbot.log 2>&1 &
```

**CRITICAL:** After installing the daemon, enable lingering so the service survives logout:

```bash
sudo loginctl enable-linger "$USER"
```

**Verify it worked:**
```bash
loginctl show-user "$USER" | grep Linger
```
Expected output: `Linger=yes`

> **Why this matters:** Without lingering, your gateway stops when you close the browser. With lingering enabled, user services keep running even after you disconnect.
>
> **If Linger=no:** Try running the enable-linger command again with the explicit username: `sudo loginctl enable-linger ec2-user`

Verify the service is running:
```bash
systemctl --user status clawdbot-gateway.service
```

**✓ Part 5 Success Criteria:**
- `clawdbot channels status` shows `whatsapp: connected`
- Gateway is running (daemon or manual)
- Test message received a response from Claude

</details>

---

## Part 6: Daily Operations

<details>
<summary><b>Check If Clawdbot Is Running</b></summary>

Connect to your instance (Part 3), then:

```bash
clawdbot status
```

Or check for the process:

```bash
pgrep -f "clawdbot gateway"
```

</details>

<details>
<summary><b>View Recent Logs</b></summary>

```bash
tail -100 ~/clawdbot.log
```

Or if using daemon mode:

```bash
clawdbot logs
```

</details>

<details>
<summary><b>Restart Clawdbot</b></summary>

```bash
# Stop it
pkill -f "clawdbot gateway"

# Start it again
nohup clawdbot gateway > ~/clawdbot.log 2>&1 &
```

</details>

<details>
<summary><b>Manage Gateway Service (If Using Daemon Mode)</b></summary>

If you installed clawdbot as a daemon service:

```bash
# Check service status
systemctl --user status clawdbot-gateway.service

# Stop service
systemctl --user stop clawdbot-gateway.service

# Start service
systemctl --user start clawdbot-gateway.service

# Restart service
systemctl --user restart clawdbot-gateway.service

# View service logs
journalctl --user -u clawdbot-gateway.service -f
```

</details>

<details>
<summary><b>Check Health</b></summary>

```bash
clawdbot health
```

If it shows "no auth configured", re-run `clawdbot onboard` to set up authentication.

</details>

---

## Part 7: Upgrade Instance (If Too Slow)

If t3.micro feels slow, upgrade to t3.small (~$15/month):

<details>
<summary><b>Step 7.1: Stop the Instance</b></summary>

1. Go to EC2 Console → Instances
2. Select your instance
3. Tap **"Instance state"** → **"Stop instance"**
4. Wait for state to show "Stopped"

</details>

<details>
<summary><b>Step 7.2: Change Instance Type</b></summary>

1. With instance selected, tap **"Actions"** → **"Instance settings"** → **"Change instance type"**
2. Select **`t3.small`**
3. Tap **"Apply"**

</details>

<details>
<summary><b>Step 7.3: Start the Instance</b></summary>

1. Tap **"Instance state"** → **"Start instance"**
2. Wait for "Running" status
3. Reconnect via Instance Connect (wait 2-3 minutes for full boot)

**Verify gateway status:**
```bash
# If you used the daemon method (Option 1):
systemctl --user status clawdbot-gateway.service

# If it shows "active (running)" → You're done! Gateway auto-started.
# If it shows "inactive" → Start it manually:
systemctl --user start clawdbot-gateway.service
```

```bash
# If you used nohup (Option 2):
pgrep -f 'clawdbot gateway'

# If no output → Gateway isn't running. Start it:
nohup clawdbot gateway > ~/clawdbot.log 2>&1 &
```

**Verify WhatsApp reconnected:**
```bash
clawdbot channels status
```
Expected: `whatsapp: connected` (may take 30-60 seconds after gateway starts)

> **Note:** Your public IP address may change after stopping/starting. This doesn't affect WhatsApp (it connects outbound).

</details>

---

## Part 8: Panic Button (Emergency Shutdown)

If something goes wrong or you want to stop all charges:

<details>
<summary><b>Stop Instance (Pause - ~$1/month for storage only)</b></summary>

1. EC2 Console → Instances
2. Select your instance
3. **Instance state** → **Stop instance**

Your data is saved. Restart anytime.

</details>

<details>
<summary><b>Terminate Instance (Delete Everything - $0/month)</b></summary>

**This deletes everything permanently!**

> ⚠️ **What you'll lose:**
> - WhatsApp pairing (must re-pair from scratch)
> - All clawdbot configuration and conversation history
> - Any files you created on the instance
> - Your swap file and all installed packages
>
> **This cannot be undone.** If you just want to pause, use "Stop instance" instead (Option A).

1. EC2 Console → Instances
2. Select your instance
3. **Instance state** → **Terminate instance**
4. Confirm termination

> **Stop vs Terminate:**
> - **Stop** = Pause the instance. Data preserved. ~$1/month for storage.
> - **Terminate** = Delete everything. $0/month. Must redo entire setup.

</details>

<details>
<summary><b>Check For Charges</b></summary>

**AWS charges:** `https://console.aws.amazon.com/billing/`

**Anthropic charges:** `https://console.anthropic.com/settings/billing`

> **Tip: Set up a billing alert** to catch unexpected costs:
> 1. AWS Console → Billing → Budgets → Create budget
> 2. Choose "Cost budget" with $5 threshold
> 3. Add your email for alerts
> This notifies you before charges exceed your expected amount.

</details>

---

## Part 9: Tips for Productivity

<details>
<summary><b>Taking Notes</b></summary>

Send messages to Clawdbot like:
- "Remember that my TikTok content pillars are fitness, nutrition, and mindset"
- "Save this newsletter idea: weekly roundup of AI tools"
- "What notes have I saved about newsletters?"

</details>

<details>
<summary><b>Getting Content Ideas</b></summary>

- "Search the web for trending TikTok topics in fitness"
- "What are the top newsletter formats for creators in 2025?"
- "Give me 5 hook ideas for a TikTok about morning routines"

</details>

<details>
<summary><b>Drafting Scripts</b></summary>

- "Write a 60-second TikTok script about the benefits of cold showers"
- "Make it more casual and funny"
- "Shorter - aim for 30 seconds"

</details>

---

## Troubleshooting

<details>
<summary><b>Quick Diagnosis: Bot Not Responding?</b></summary>

If your bot doesn't respond to WhatsApp messages, follow this decision tree:

```
1. Is the gateway running?
   └─ Check: pgrep -f 'clawdbot gateway'
   └─ If NO output → Gateway isn't running. Start it:
      • Daemon: systemctl --user start clawdbot-gateway.service
      • Manual: clawdbot gateway
   └─ If YES (shows PID) → Continue to step 2

2. Is WhatsApp connected?
   └─ Check: clawdbot channels status
   └─ If "disconnected" → Re-pair: clawdbot channels login
   └─ If "connected" → Continue to step 3

3. Is the AI provider working?
   └─ Check: clawdbot health
   └─ If auth errors → Re-run: clawdbot onboard (re-enter API key)
   └─ If OK → Continue to step 4

4. Check logs for errors:
   └─ Run: clawdbot logs --tail 50
   └─ Look for: "error", "failed", "timeout"
```

**Most common causes (in order of likelihood):**
1. Gateway not running (closed browser without daemon)
2. WhatsApp disconnected (idle >14 days or phone offline)
3. API key invalid or exhausted quota
4. Instance was stopped/restarted without linger enabled

</details>

<details>
<summary><b>Install Hangs or Gets Killed at Step 4.2</b></summary>

**Problem:** Install freezes, shows "Killed", or never completes.

**Why:** The t3.micro has 1GB RAM. If swap wasn't set up correctly in Step 4.1, the OOM killer terminates the process.

### Verify Your Environment

Run these diagnostics (each command separately for mobile copy-paste):

**1. Check swap is active:**

```bash
free -h
```

Expected: `Swap:` row shows `4.0Gi`. If it shows `0B`, re-run Step 4.1.

**2. Check disk space:**

```bash
df -h /
```

Expected: At least 4-5GB free in the `Avail` column.

**3. Check system logs for kill messages:**

```bash
dmesg | tail -20
```

Look for "Out of memory" or "Killed process" messages.

### If Connection Dropped Mid-Install

**Check if install is still running:**

```bash
ps aux | grep -E "(npm|node)" | grep -v grep
```

- If you see processes: Install is still running. Wait and check again.
- If no output: Check if it completed with `clawdbot --version`.

**Before retrying, kill stuck processes:**

```bash
pkill -f npm; pkill -f node
```

Then verify swap is still active with `free -h` before running the installer again.

### Still Failing? Collect Debug Info

Gather this info before asking for help:

```bash
curl -s http://169.254.169.254/latest/meta-data/instance-type
```

```bash
free -h && swapon --show
```

```bash
dmesg | grep -i -E "(oom|kill|memory)" | tail -10
```

</details>

<details>
<summary><b>"Connection refused" or Instance Connect doesn't work</b></summary>

- Wait 5 minutes after launch for the instance to fully start
- Check that the instance state is "Running"
- Verify security group allows SSH (port 22) from 0.0.0.0/0

</details>

<details>
<summary><b>"node: command not found"</b></summary>

The startup script may still be running. Check status:

```bash
cat /var/log/user-data.log
```

Wait for "Base setup complete" message.

</details>

<details>
<summary><b>"clawdbot: command not found"</b></summary>

The installer adds clawdbot to your PATH. Try:

```bash
source ~/.bashrc
```

Or run the installer again:

```bash
curl -fsSL https://clawd.bot/install.sh | bash
```

</details>

<details>
<summary><b>WhatsApp Pairing Fails</b></summary>

1. Make sure the gateway is NOT running when you pair
2. Stop it: `pkill -f "clawdbot gateway"`
3. Try pairing again: `clawdbot channels login`
4. Use the phone number method if QR doesn't work
5. Check connection status: `clawdbot channels status`

</details>

<details>
<summary><b>Clawdbot Doesn't Respond to Messages</b></summary>

1. Check it's running: `pgrep -f "clawdbot gateway"`
2. Check health: `clawdbot health`
3. Check logs: `tail -50 ~/clawdbot.log`
4. Look for "no auth configured" - re-run `clawdbot onboard` if needed
5. Check Anthropic billing - you may be out of credits

</details>

<details>
<summary><b>Authentication Issues</b></summary>

**If using Claude Pro (OAuth):**

Re-run the login flow:
```bash
clawdbot models auth login --provider anthropic
```

**If using API Key:**

Update your API key by re-running onboarding:
```bash
clawdbot onboard
```

Or set it in your shell profile (safer - avoids bash history):
```bash
echo 'export ANTHROPIC_API_KEY="sk-ant-your-new-key"' >> ~/.bashrc
source ~/.bashrc
clawdbot gateway
```

> ⚠️ **Don't** run `export ANTHROPIC_API_KEY="sk-ant-..."` directly on the command line - it gets saved to bash history.

**Check auth status:**
```bash
clawdbot health
clawdbot models status
```

**Diagnose configuration issues:**
```bash
clawdbot doctor
```

</details>

<details>
<summary><b>Ran Out of Storage</b></summary>

Check disk usage:
```bash
df -h
```

If `/` is over 90%, clean up:
```bash
rm -rf ~/.npm/_cacache
```

</details>

<details>
<summary><b>Gateway Crashes or Restarts Unexpectedly</b></summary>

If clawdbot crashes with "JavaScript heap out of memory" errors:

1. Check available memory: `free -h`
2. If memory is low, upgrade to t3.small (Part 7) for 2GB RAM
3. Check logs for OOM messages: `dmesg | grep -i "out of memory"`

</details>

<details>
<summary><b>Gateway Stops After Disconnecting</b></summary>

If the gateway stops when you disconnect from EC2 Instance Connect:

1. Enable lingering: `sudo loginctl enable-linger "$USER"`
2. Verify lingering: `loginctl show-user "$USER" | grep Linger`
3. Restart the service: `systemctl --user start clawdbot-gateway.service`

If lingering wasn't enabled, you need to reconnect and start the service again.

</details>

<details>
<summary><b>WhatsApp Self-Messages Are Delayed</b></summary>

If you message your own WhatsApp number to test clawdbot:

- Self-messages ARE delivered to linked devices like clawdbot
- BUT they have significant delay (~5 minutes)
- External messages (from other phone numbers) are near-instant

**For faster testing:** Have someone else send you a WhatsApp message instead of messaging yourself.

</details>

<details>
<summary><b>WhatsApp "Restart After Pairing" Message</b></summary>

If you see this during WhatsApp setup:
```
WhatsApp asked for a restart after pairing (code 515); creds are saved. Restarting connection once…
✅ Linked after restart; web session ready.
```

This is **normal behavior** - not an error. WhatsApp's servers request a WebSocket reconnection after new device pairing. Clawdbot handles this automatically.

</details>

<details>
<summary><b>Network Connectivity Issues</b></summary>

If the gateway runs but messages don't work, check network connectivity:

**1. Test DNS resolution:**
```bash
nslookup api.anthropic.com
```
Expected: Shows IP address. If "server can't find", DNS is broken.

**2. Test API endpoint:**
```bash
curl -s -o /dev/null -w "%{http_code}" https://api.anthropic.com
```
Expected: `200` or `401` (auth required). If timeout or connection refused, network issue.

**3. Test WhatsApp connectivity:**
```bash
curl -s -o /dev/null -w "%{http_code}" https://web.whatsapp.com
```
Expected: `200`. If timeout, WhatsApp servers may be blocked or down.

**Common network causes:**
- VPC without internet gateway (rare for default VPC)
- Security group blocking outbound (default allows all outbound)
- Region-specific API restrictions

</details>

---

<details>
<summary><b>Appendix A: Library Computer Setup (Alternative)</b></summary>

> **Security Warning:** Signing into AWS from a public computer is risky. Only do this if absolutely necessary, and **sign out completely** when done.

If you have temporary access to a library computer:

1. Use a **private/incognito browser window**
2. Follow Parts 2-5 as written (larger screen makes it easier)
3. When done:
   - Sign out of AWS completely
   - Sign out of Anthropic console
   - Close all incognito windows
   - Clear browser history if possible
4. Later, you can manage everything from your Android phone

</details>

---

## Appendix B: Manual Onboard Options Reference

When you run `clawdbot onboard`, you can choose between **QuickStart** (auto-configured defaults) or **Manual** mode for full control. This appendix documents all Manual mode options.

<details>
<summary><b>Onboarding Mode Selection</b></summary>

```
◆ Onboarding mode
  ○ QuickStart          ← Uses sensible defaults, minimal questions
  ● Manual              ← Configure port, network, Tailscale, and auth options
```

Choose **Manual** if you need custom network settings, specific ports, or non-default authentication.

</details>

<details>
<summary><b>Gateway Type</b></summary>

```
◆ What do you want to set up?
  ● Local gateway (this machine)   ← Run clawdbot on this EC2 instance
  ○ Remote gateway (info-only)     ← Just get connection info for another machine
```

For EC2 setup, always choose **Local gateway**.

</details>

<details>
<summary><b>Workspace Directory</b></summary>

```
◆ Workspace directory
  /home/ec2-user/clawd  [accept default or specify custom path]
```

The default `/home/ec2-user/clawd` works fine. Only change if you have specific requirements.

</details>

<details>
<summary><b>Model/Auth Provider</b></summary>

```
◆ Model/auth provider
  ○ OpenAI
  ○ Anthropic (Claude Code CLI + API key)  ← For Claude Pro or API ($20/mo or pay-per-use)
  ○ MiniMax
  ○ Qwen
  ○ Synthetic
  ○ Venice AI
  ● Google              ← RECOMMENDED FREE: 500 req/day with Gemini 2.5 Flash
  ○ Copilot
  ○ OpenRouter
  ○ Vercel AI Gateway
  ○ Moonshot AI
  ○ Z.AI (GLM 4.7)
  ○ OpenCode Zen
  ○ Skip for now
```

**Recommended:** Select **Google** for the best free tier (500 requests/day with Gemini 2.5 Flash). Select **Anthropic** if you have Claude Pro or prefer pay-per-use.

</details>

<details>
<summary><b>Google Auth Method</b></summary>

If you select Google, you'll see:

```
◆ Google auth method
  ● API key (aistudio.google.com)  ← Recommended, paste your AIza... key
  ○ OAuth (google-gemini-cli plugin)
  ○ Back
```

**Recommended:** Use **API key** method - it's simpler and more reliable. The OAuth/plugin method has known issues with tool calls (GitHub issue #756).

</details>

<details>
<summary><b>Google Model Selection</b></summary>

```
◆ Default model
  ○ gemini-2.5-pro           ← 100 req/day, complex reasoning
  ● gemini-2.5-flash         ← 500 req/day, RECOMMENDED balance
  ○ gemini-2.5-flash-lite    ← 1,000 req/day, simpler tasks
```

**Recommendation:** `gemini-2.5-flash` for most users. Good balance of capability and generous daily limit.

</details>

<details>
<summary><b>Anthropic Auth Method</b></summary>

```
◆ Anthropic auth method
  ● Anthropic token (paste setup-token)  ← For Claude Pro ($20/mo subscription)
  ○ Anthropic API key                    ← For pay-per-use
  ○ Back
```

- **Token method:** Use your Claude Pro/Max subscription. Run `claude setup-token` on your local machine to get the token.
- **API key method:** Use pay-per-use billing with an `sk-ant-...` key from console.anthropic.com.

</details>

<details>
<summary><b>Setup Token (If Using Token Method)</b></summary>

```
◆ Token provider
  ● Anthropic (only supported)

◆ Paste Anthropic setup-token
  sk-<...>  [paste the token from claude setup-token]

◆ Token name (blank = default)
  default  [press Enter for default name]
```

To get your setup token, run this on your local machine (not EC2):
```bash
claude setup-token
```

Copy the `sk-...` token and paste it in the onboard wizard.

</details>

<details>
<summary><b>Default Model</b></summary>

```
◆ Default model
  ○ Keep current (default: anthropic/claude-opus-4-5)
  ○ anthropic/claude-haiku-4-5      ← Fastest, cheapest
  ○ anthropic/claude-sonnet-4-5    ← RECOMMENDED: Fast + capable balance
  ○ anthropic/claude-opus-4-5      ← Highest quality, slower
```

**Recommendation:** `claude-sonnet-4-5` for most users. Fast responses, excellent quality, reasonable cost.

</details>

<details>
<summary><b>Network Configuration</b></summary>

```
◆ Gateway port
  18789  [accept default unless port conflict]

◆ Gateway bind
  ● Loopback (127.0.0.1)  ← Most secure, only local connections
  ○ LAN (0.0.0.0)         ← Allow connections from any IP
  ○ Tailnet (Tailscale IP) ← Bind to Tailscale VPN IP
  ○ Auto (Loopback → LAN)  ← Try loopback first, fall back to LAN
  ○ Custom IP              ← Specify exact IP address
```

For EC2, **Loopback** is recommended—Clawdbot connects outbound to WhatsApp, so no inbound access is needed.

</details>

<details>
<summary><b>Gateway Authentication</b></summary>

```
◆ Gateway auth
  ○ Off (loopback only)           ← No auth (only safe with loopback bind)
  ● Token (Recommended default)   ← Defense in depth with auto-generated token
  ○ Password                      ← Manual password entry
```

**Recommendation:** Use **Token** auth even with loopback—defense in depth costs nothing.

```
◆ Gateway token (blank to generate)
  [leave blank and press Enter to auto-generate a secure token]
```

</details>

<details>
<summary><b>Tailscale Integration (Optional)</b></summary>

```
◆ Tailscale exposure
  ● Off (No Tailscale exposure)  ← Keep simple, no VPN needed
  ○ Serve                        ← Expose on your Tailscale network
  ○ Funnel                       ← Expose publicly via Tailscale
```

Unless you're using Tailscale VPN, select **Off**.

</details>

<details>
<summary><b>Channel Configuration</b></summary>

```
◆ Configure chat channels now?
  ● Yes
  ○ No (configure later)
```

Select **Yes** to set up WhatsApp immediately.

```
◆ Select a channel
  ○ Telegram (Bot API)
  ● WhatsApp (QR link)       ← Most common choice
  ○ Discord (Bot API)
  ○ Google Chat (Chat API)
  ○ Slack (Socket Mode)
  ○ Signal (signal-cli)
  ○ iMessage (imsg)
  ○ [many more plugins...]
  ○ Finished                 ← Select when done adding channels
```

After selecting a channel, follow the channel-specific prompts (phone number, QR code, etc.).

</details>

<details>
<summary><b>Known Issues During Onboard</b></summary>

**JavaScript heap out of memory during channel setup:**

If you see `FATAL ERROR: CALL_AND_RETRY_LAST Allocation failed - JavaScript heap out of memory` during WhatsApp channel setup on t3.micro:

1. **Quick fix:** Set higher heap limit before running onboard:
   ```bash
   export NODE_OPTIONS="--max-old-space-size=768"
   clawdbot onboard
   ```

2. **Permanent fix:** Upgrade to t3.small (2GB RAM) - see Part 7.

The WhatsApp plugin loads encryption libraries that spike memory usage during initialization.

</details>

<details>
<summary><b>Model-Specific Skill Recommendations</b></summary>

When prompted to install skills, your choice depends on which AI model you're using:

#### Claude (Pro or API)

Skip these skills - Claude has **built-in web search**:
- `bird` (X/Twitter) - use "search the web for trending X topics" instead
- `blogwatcher` (RSS) - use web search to find recent posts
- `summarize` - Claude can summarize content natively

Claude's WebSearch tool is built into Claude Code infrastructure, so these skills are redundant.

#### Google Gemini (Free Tier Users - IMPORTANT)

**You MUST install these skills** - Gemini has NO built-in web search:

| Skill | Purpose | Why Essential |
|-------|---------|---------------|
| `bird` | X/Twitter trending topics | **No web search** - this is your only real-time data source |
| `blogwatcher` | RSS/blog monitoring | **No web search** - monitor news without manual checking |
| `summarize` | Content summarization | Enhances long document handling |

**How to install during onboard:**
```
◆ Install recommended skills?
  ● Yes  ← Select this

◆ Select skills to install:
  [x] bird
  [x] blogwatcher
  [x] summarize
  [ ] himalaya        ← Optional: email client
  [ ] nano-pdf        ← Optional: PDF processing
```

**Why this matters:** Without these skills, your Gemini-powered assistant cannot access real-time information from the web. It will only know information from its training data.

#### DeepSeek / Groq / Other Models

**Install the same skills as Gemini** - most alternative providers lack built-in web search:

| Skill | Purpose | Why needed |
|-------|---------|------------|
| `bird` | X/Twitter trending topics | No built-in web search |
| `blogwatcher` | RSS/blog monitoring | No built-in web search |
| `summarize` | Content summarization | Enhances capability |

These skills provide CLI utilities that fetch real-time data, compensating for the lack of native web search.

#### Light vs Heavy Skills (t3.micro considerations)

**Safe to install (light):**
- `bird`, `blogwatcher`, `summarize`, `himalaya`, `nano-pdf`

**Avoid on t3.micro (heavy or Mac-only):**
- `openai-whisper` - audio transcription, CPU intensive
- `video-frames` - video processing, memory intensive
- `apple-notes`, `apple-reminders`, `things-mac` - macOS only
- `camsnap`, `peekaboo` - require display/camera

#### API Key Prompts During Onboard

You may see prompts for API keys even if you skipped skill installation:

```
◆  Set GOOGLE_PLACES_API_KEY for goplaces?
│  ○ Yes / ● No

◆  Set GOOGLE_PLACES_API_KEY for local-places?
│  ○ Yes / ● No
```

**What Google Places API does:**
- Business lookups (restaurants, stores, services)
- Address, phone, hours, ratings queries
- "Find coffee shops near [location]" type searches
- Place details and reviews

**Cost:** Google provides ~$200/month free credit, but requires billing account setup.

**Who needs it:**
- Location-based apps or assistants
- Business directory queries
- Travel/local recommendation features

**Who can skip it:**
- Content creators (newsletter writing, trending topics)
- General Q&A and chat use cases
- Users who don't need place/business lookups

Select **No** for both `goplaces` and `local-places` unless you specifically need location-based queries.

</details>

<details>
<summary><b>Package Management on Amazon Linux 2023</b></summary>

When skills require dependencies, prefer the native package manager over Homebrew:

```bash
# Preferred - native package manager
sudo dnf install <package>

# Alternative - Homebrew (if dnf doesn't have it)
brew install <package>
```

**Why prefer dnf:**
- Pre-installed, no setup needed
- Optimized for Amazon Linux
- Lower resource overhead on t3.micro

**Homebrew works but:**
- Requires separate installation (~10-15 min on t3.micro with swap)
- Adds disk usage (~1-2GB for base)
- Same 2GB swap is sufficient if needed

Install Homebrew only if you hit a package that dnf doesn't provide:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

</details>

<details>
<summary><b>Bot Identity Setup Options</b></summary>

After onboarding, the bot asks "Who am I? Who are you?" to personalize its behavior. This writes to an identity file. You can do this setup:

**Option 1: Via TUI (Interactive)**
```bash
clawdbot tui
```
Answer the bot's questions conversationally. Best for detailed, back-and-forth identity building.

**Option 2: Edit Identity File Directly**
```bash
nano ~/.clawdbot/agents/main/identity.md
```
Write or paste your identity description directly. Good if you've pre-written your background.

**Option 3: Defer Until Later**

The bot works without identity setup - it just won't have personalized context. Skip for now and return when you have time for a thorough introduction.

**Tip:** A detailed identity helps the bot understand your goals, communication style, and context. Worth spending 10-15 minutes on when you're ready, not rushing through in 2 minutes.

</details>

---

## Quick Reference Card

| Task | Command |
|------|---------|
| Connect to server | EC2 Console → Instances → Select → Connect → EC2 Instance Connect |
| Check if running | `pgrep -f "clawdbot gateway"` or `clawdbot status` |
| View logs | `tail -100 ~/clawdbot.log` or `clawdbot logs` |
| Start gateway | `nohup clawdbot gateway > ~/clawdbot.log 2>&1 &` |
| Start as service | `clawdbot onboard --install-daemon` |
| Manage service (daemon) | `systemctl --user [start|stop|status] clawdbot-gateway.service` |
| Stop gateway | `pkill -f "clawdbot gateway"` |
| Health check | `clawdbot health` |
| Diagnose issues | `clawdbot doctor` |
| Re-pair WhatsApp | Stop gateway first, then `clawdbot channels login` |
| WhatsApp status | `clawdbot channels status` |
| Update config | `clawdbot onboard` |
| Emergency stop | EC2 Console → Instance state → Stop instance |
| Delete everything | EC2 Console → Instance state → Terminate instance |

---

*Last updated: 2026-01-25*
*Guide version: 2.4 - Added Google AI Studio (Gemini) free tier instructions*
