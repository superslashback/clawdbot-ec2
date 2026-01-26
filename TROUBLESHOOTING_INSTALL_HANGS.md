# Troubleshooting: Install Hangs or Gets Killed at Step 4.2

## Quick Summary

**Problem:** Your clawdbot install freezes, shows "Killed", or never completes during Step 4.2.

**Why it happens:** The EC2 free tier instance (t3.micro) has only 1GB of RAM. Installing clawdbot's dependencies can exceed this, causing Linux to kill the process.

**Good news:** This is fixable with 4GB swap. You only need **one terminal** - just run the commands below and wait.

> **Important:** This entire guide uses a single terminal. No need to juggle multiple browser tabs.

---

## Before You Start: Verify Your Environment

Run these 5 quick diagnostics to understand what's happening. Each command is separate so you can easily copy them on mobile.

### 1. Check available memory

```bash
free -h
```

**Expected output:** You should see a table with `Mem:` and `Swap:` rows. Look at the `available` column under `Mem:` - if it's under 500M, that's your problem.

---

### 2. Check current swap space

```bash
swapon --show
```

**Expected output:** Either nothing (no swap configured - bad!) or a line showing your swap file. If you see `/swapfile` with `1G` or less, you likely need more.

---

### 3. Check disk space

```bash
df -h /
```

**Expected output:** Look at the `Avail` column. You need at least 4-5GB free. If you're running low, that could cause issues too.

---

### 4. Check if npm is still running (or got killed)

```bash
ps aux | grep npm
```

**Expected output:** If install is running, you'll see npm/node processes. If you only see your `grep` command, the process was killed or finished.

---

### 5. Check system logs for "Killed" messages

```bash
dmesg | tail -20
```

**Expected output:** Look for lines containing "Out of memory" or "Killed process". This confirms memory was the issue.

---

## Common Fix: Increase Swap to 4GB

This is the most reliable fix. We'll create a 4GB swap file to give your system breathing room.

### Step 1: Turn off existing swap (if any)

```bash
sudo swapoff -a
```

**Expected output:** No output means success. If you see an error about no swap, that's fine - continue anyway.

---

### Step 2: Remove old swap file (if it exists)

```bash
sudo rm -f /swapfile
```

**Expected output:** No output means success.

---

### Step 3: Create a new 4GB swap file

```bash
sudo fallocate -l 4G /swapfile
```

**Expected output:** No output means success. This may take a moment.

---

### Step 4: Set correct permissions

```bash
sudo chmod 600 /swapfile
```

**Expected output:** No output means success.

---

### Step 5: Format as swap

```bash
sudo mkswap /swapfile
```

**Expected output:** You should see something like:
```
Setting up swapspace version 1, size = 4 GiB (4294963200 bytes)
```

---

### Step 6: Enable the swap

```bash
sudo swapon /swapfile
```

**Expected output:** No output means success.

---

### Step 7: Verify swap is active

```bash
free -h
```

**Expected output:** The `Swap:` row should now show `4.0G` (or close to it) in the `total` column.

---

### Step 8: Retry the install

```bash
curl -fsSL https://clawd.bot/install.sh | bash
```

**Expected output:** Progress messages with colored output and checkmarks, possibly some warnings (those are okay), and eventually a success message. This may take 5-10 minutes on t3.micro - be patient and don't press Ctrl+C!

---

## If Your Connection Drops Mid-Install

Browser tabs with terminal connections can drop, especially on mobile. Here's what to do.

### Check if the install is still running

```bash
ps aux | grep -E "(npm|node)" | grep -v grep
```

**Expected output:**
- **If you see npm/node processes:** The install is still running in the background. Wait for it to finish (check again in a few minutes).
- **If no output:** The install either completed or was killed. Check with `clawdbot --version`.

---

### Check if clawdbot installed successfully

```bash
clawdbot --version
```

**Expected output:**
- **Version number:** Success! Proceed to Step 4.3 in the main guide.
- **Command not found:** Install didn't complete. Re-run Step 8 above.

---

### Before re-running the install

If you need to retry, first kill any stuck processes:

```bash
pkill -f npm; pkill -f node
```

**Expected output:** No output means success (or nothing was running).

Then verify swap is still active (it persists until reboot):

```bash
free -h
```

**Expected output:** Should still show 4GB swap. If not, re-run Steps 1-7.

---

## Still Failing? Collect Debug Info

If you've tried the 4GB swap and it's still failing, gather this info before asking for help.

### Get full system info

```bash
uname -a
```

**Expected output:** Shows your Linux kernel version and architecture.

---

### Get instance type

```bash
curl -s http://169.254.169.254/latest/meta-data/instance-type
```

**Expected output:** Something like `t2.micro` or `t3.micro`.

---

### Get memory state after failure

```bash
free -h && swapon --show
```

**Expected output:** Shows current memory and swap status.

---

### Get recent kernel messages

```bash
dmesg | grep -i -E "(oom|kill|memory)" | tail -10
```

**Expected output:** Any out-of-memory (OOM) killer messages that explain what happened.

---

### Get npm cache location and size

```bash
npm config get cache && du -sh $(npm config get cache)
```

**Expected output:** Shows where npm stores its cache and how much space it's using. A very large cache could contribute to issues.

---

## Quick Reference: The One-Liner Fix

If you just want to copy one block that does everything, here's the full swap setup:

```bash
sudo swapoff -a && sudo rm -f /swapfile && sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile && free -h
```

**Expected output:** Ends with the `free -h` output showing 4GB of swap.

---

## Optional: Monitor Memory in Real-Time (Advanced)

> **Note:** This section requires two terminal tabs and is purely for diagnostic curiosity. The fix above works without this. Skip if you're on mobile or find multiple tabs frustrating.

If you want to watch memory usage during install, open two EC2 Instance Connect sessions:

**Tab 1 - Monitor:**
```bash
watch -n 1 free -h
```

**Tab 2 - Install:**
```bash
curl -fsSL https://clawd.bot/install.sh | bash
```

**What to look for:**
- **Healthy:** Memory fills, swap gets used, install completes
- **Problem:** Swap hits 100%, process gets "Killed"
- **If swap fills:** Try 6GB swap or upgrade to t3.small

---

## You've Got This!

Memory issues on small instances are super common and totally fixable. The 4GB swap solution works for most people. If you're still stuck, the debug info above will help others help you.

Good luck, and welcome to clawdbot!
