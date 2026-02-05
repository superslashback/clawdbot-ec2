# Clawdbot EC2 Setup Guide

**Run your own AI assistant on AWS that you can chat with via WhatsApp - starting at $0/month.**

This guide is written for people with **only an Android phone** - no laptop required.

## What You'll Get

- A personal AI assistant running 24/7 in the cloud
- Chat with it through WhatsApp - just like texting a friend
- Take notes, brainstorm ideas, get help with writing, ask questions

## Cost

| Component | Cheapest | Best Experience |
|-----------|----------|-----------------|
| **AWS EC2** | $0/month (t3.micro, free tier) | ~$15/month (t3.small) |
| **AI Model** | $0/month (free tier options) | $20/month (Claude Pro) |
| **Total** | **$0/month** | ~$35/month |

> **Free tier note:** AWS t3.micro is free for 12 months. Multiple AI providers offer free tiers - see options below.

## Quick Start (Cheapest Path)

For the absolute cheapest setup ($0/month), use **Google AI Studio (Gemini)**:
- **500 requests/day** with Gemini 2.5 Flash (10x more than alternatives)
- High-quality reasoning and generation
- No credit card required
- Just need a Google account

[**→ Start with CLAWDBOT_EC2_SETUP_GUIDE.md**](CLAWDBOT_EC2_SETUP_GUIDE.md)

During setup, select **Google** as your model provider and follow the Gemini setup instructions in Part 1.

---

## Free AI Model Options

<details open>
<summary><b>🥇 Google AI Studio - Gemini (Recommended)</b></summary>

**Free Tier Limits (January 2026):**

| Model | Requests/Day | Best For |
|-------|--------------|----------|
| **Gemini 2.5 Flash** | 500/day | General use, fast responses |
| Gemini 2.5 Flash-Lite | 1,000/day | High-throughput tasks |
| Gemini 2.5 Pro | 100/day | Complex reasoning |

**Signup:** https://aistudio.google.com (Google account required, no credit card)

**Why Gemini is the best free option:**
- 10x more daily requests than most alternatives
- High-quality reasoning comparable to paid models
- Google account = instant access
- 1 million token context window

**Important notes:**
- Free tier NOT available in EU/UK/Switzerland (requires paid tier)
- Data may be used for training (check Google's current policies)
- No built-in web search - install `bird` and `blogwatcher` skills

**Clawdbot setup:** See [Part 1, Option C in the Setup Guide](CLAWDBOT_EC2_SETUP_GUIDE.md#option-c-google-ai-studio-gemini---free)

</details>

<details>
<summary><b>🥈 Groq (Fastest Inference)</b></summary>

**Free Tier Limits:**

| Model | Requests/Day | Tokens/Day |
|-------|--------------|------------|
| **Llama 3.3 70B** | 1,000/day | 100K |
| Llama 3.1 8B | 14,400/day | 500K |
| Llama 4 Scout 17B | 1,000/day | 500K |
| Qwen3-32B | 1,000/day | 500K |

**Signup:** https://console.groq.com (no credit card)

**Why Groq:**
- Fastest inference speeds (custom LPU chips)
- Good variety of open-source models
- Generous token limits

**Clawdbot setup:**
- Currently requires manual environment variable configuration
- `export GROQ_API_KEY=your-key-here`
- May not be listed in onboard menu

</details>

<details>
<summary><b>🥉 DeepSeek (Best Value After Trial)</b></summary>

**Free:** 5 million tokens on signup (~$8 value, valid 30 days)
**After trial:** $0.28/M input, $0.42/M output (95% cheaper than GPT-4)

**Signup:** https://platform.deepseek.com (no credit card for trial)

**Why DeepSeek:**
- Extremely cheap after trial expires
- Strong reasoning with DeepSeek V3
- Good for heavy users on a budget

**Clawdbot setup:** See [Part 1, Option D in the Setup Guide](CLAWDBOT_EC2_SETUP_GUIDE.md#option-d-deepseek---free-trial) (coming soon)

</details>

---

## Upgrade Options

<details>
<summary><b>Claude Pro ($20/month) - Best Quality</b></summary>

For the best AI quality, use Claude with a Pro subscription:
- Flat $20/month, unlimited within fair use
- Access to Claude Opus 4.5, Sonnet 4.5, Haiku 4.5
- Best reasoning and writing quality

**Setup:**
1. Subscribe at https://claude.ai
2. During clawdbot onboard, select "Anthropic"
3. Choose "Anthropic token" method
4. Run `claude setup-token` on your local machine
5. Paste the token into clawdbot

</details>

<details>
<summary><b>Anthropic API (Pay-Per-Use)</b></summary>

For flexible pay-as-you-go pricing:
- Pay only for what you use
- Good for variable usage patterns
- Requires credit card and billing setup

**Setup:**
1. Create account at https://console.anthropic.com
2. Add payment method
3. Create API key (starts with `sk-ant-`)
4. During clawdbot onboard, select "Anthropic API key"

</details>

<details>
<summary><b>Upgrade to t3.small (~$15/month)</b></summary>

If t3.micro feels slow or you see memory errors:
1. Stop your EC2 instance
2. Change instance type to t3.small (2GB RAM)
3. Start instance again

See "Part 7: Upgrade Instance" in the setup guide.

</details>

---

## Important: Web Search Limitations

**Clawdbot uses Brave Search API** for web search - not the AI model's built-in search.

| Model Source | Has Built-in Web Search |
|--------------|------------------------|
| Claude Code CLI | Yes (Anthropic's WebSearch) |
| Clawdbot Gateway | No - needs Brave API key |

To enable web search in Clawdbot:
```bash
clawdbot configure --section web
# Enable web_search and add Brave Search API key
```

Get a Brave Search API key at: https://brave.com/search/api/

---

## Remote Management via MCP

Manage your OpenClaw/Clawdbot EC2 instance from Claude Code without SSH:

| Method | Description | Guide |
|--------|-------------|-------|
| **AWS MCP** (recommended) | Uses AWS SSM — no extra ports needed | [aws-mcp-setup.md](mcp-ec2-bridge/aws-mcp-setup.md) |
| **MCP EC2 Bridge** | Direct HTTP/SSE bridge — simpler setup | [mcp-ec2-bridge/README.md](mcp-ec2-bridge/README.md) |

**AWS MCP** uses official AWS MCP servers (`awslabs.aws-api-mcp-server`, `awslabs.ec2-mcp-server`) to interact with your instance through the AWS API. No extra ports or services needed — just IAM credentials and SSM Agent (pre-installed on Amazon Linux).

**MCP EC2 Bridge** is a standalone Node.js MCP server that runs on your EC2, exposing tools over HTTP. Simpler to set up but requires opening port 3899.

## Guides

| Guide | Who It's For |
|-------|--------------|
| [**CLAWDBOT_EC2_SETUP_GUIDE.md**](CLAWDBOT_EC2_SETUP_GUIDE.md) | Everyone - Android-friendly, step-by-step |
| [DEV_SETUP.md](DEV_SETUP.md) | Developers who want a full dev environment |
| [TMUX_GUIDE.md](TMUX_GUIDE.md) | Anyone who needs to manage terminal sessions |
| [**aws-mcp-setup.md**](mcp-ec2-bridge/aws-mcp-setup.md) | Remote EC2 management via AWS MCP |
| [mcp-ec2-bridge/README.md](mcp-ec2-bridge/README.md) | Remote EC2 management via direct MCP bridge |

## Requirements

- An Android phone with Chrome and WhatsApp
- An AWS account (free to create)
- One of: Google AI Studio account (free, recommended), Groq account (free), or Claude Pro subscription ($20/month)

## Time

30-45 minutes for first-time setup.

---

## Architecture Diagrams

These diagrams show how Clawdbot works - where it lives and how it communicates.

### Where Things Live

[![View Infrastructure Diagram](https://img.shields.io/badge/View_Fullscreen-Interactive_Diagram-blue?style=for-the-badge&logo=mermaid)](https://mermaid.live/edit#pako:eNqFk11rgzAUhv_KIfeF4e7GGKRpmIJtxTrLMGOkmlXBJhJjO7fuvw9rZ2frulyEfLzPm5Nzkk8Uq0SgO_SWq12ccm0gGDMJAFBWq7XmRQoTEjGElwuYcMOBCGmEZuilVfWUdhgxZNeF0NusVBpcXp9Je_LQa5zDTJuK5-DpbMuNAJKrKrmAeiAlVsQQJRY4sjRcxmJQ32Ow29xiwz-UBDeT1TtYN9btn1zTyDhiiOR8l6yUgUduxI7X1wnSElUigKimc51_joD70egBCBnWCJlcblws9ha6yWFwVkvPns9oxNCzqjRgmWiVJeClSvYzuMSvxHXoLIgYWqbclLgoABdFJxryntIA_9YvhN4KXZ4bL6gfUj9iaCrKkq8F-KoymVxf9cazwPbnnnN4itKkWhVZPPBUiIufJvRUBOwM2XbXOyR_f0zHpo2nZGh_irMD2ukPQGWs68KIBEwlpcgbhhw_zrGme4aw50DM8_xg2YaGvr4Bn2v3Uw==)

This diagram shows the "nesting" of systems - like Russian dolls, each layer contains the next:

```mermaid
flowchart TB
    subgraph DC["AWS Data Center"]
        subgraph HV["Hypervisor Layer"]
            subgraph VPC["Virtual Private Cloud"]
                subgraph EC2["EC2 Instance"]
                    subgraph AL["Amazon Linux 2023"]
                        CB["Clawdbot Gateway"]
                        CC["Claude Code CLI"]
                        CB <--> CC
                    end
                end
            end
        end
    end

    subgraph PHONE["Your Android Phone"]
        WA_CLIENT["WhatsApp App"]
    end

    subgraph META["WhatsApp Servers"]
        WA_SERVER["Message Routing"]
    end

    subgraph ANTHROPIC["Anthropic Cloud"]
        CLAUDE["Claude AI"]
    end

    WA_CLIENT <-->|"Your messages"| WA_SERVER
    WA_SERVER <-->|"Encrypted tunnel"| CB
    CB <-->|"API calls"| CLAUDE

    classDef hardware fill:#4A5568,stroke:#718096,stroke-width:2px,color:#FFFFFF
    classDef cloud fill:#2B5F7C,stroke:#4A90A4,stroke-width:2px,color:#FFFFFF
    classDef app fill:#3D6B3D,stroke:#7ED321,stroke-width:2px,color:#FFFFFF
    classDef phone fill:#8B6914,stroke:#F5A623,stroke-width:2px,color:#FFFFFF
    classDef external fill:#6B3D5C,stroke:#E91E63,stroke-width:2px,color:#FFFFFF
    classDef ai fill:#4B3D6B,stroke:#9013FE,stroke-width:2px,color:#FFFFFF

    class DC hardware
    class HV,VPC,EC2,AL cloud
    class CB,CC app
    class PHONE,WA_CLIENT phone
    class META,WA_SERVER external
    class ANTHROPIC,CLAUDE ai
```

**What this shows:**
- **AWS Data Center** - Physical servers in Amazon's buildings
- **Hypervisor** - Software that creates virtual computers from physical hardware
- **VPC** - Your private network space in AWS (like your own neighborhood)
- **EC2 Instance** - Your virtual computer
- **Amazon Linux** - The operating system running on your virtual computer
- **Clawdbot Gateway** - The app that connects WhatsApp to Claude
- **Claude Code CLI** - Development tool for working with Claude (optional)

### How Messages Flow

[![View Message Flow Diagram](https://img.shields.io/badge/View_Fullscreen-Interactive_Diagram-blue?style=for-the-badge&logo=mermaid)](https://mermaid.live/edit#pako:eNqFkV1rgzAUhv_KIfcK-7zYxSA4WQtdK9pOxOzCmrMqdUlItDLW_ffhko7ZlTVX-XjeJ-ckH6SUHMkdeW1kX1aFbmEWMwEAYLr1RheqgmyxyhnJZMfIiz0aRjRZzMOcESq4ljWHqJICRwSNopyRtCpaQ5UCqtRfAXieN4B2GwVn4uj2dEKXyZFqjm0v9XakS8L4OYyT31iCeofa_GCn9DRNbHMagkZ23IVG6ke6DFOa5YwETdHztWz_V86Xk3gRTYPv12krLVVdjoTBjK4eQuvrOAKdnhLSKALPu98zcuFDJjswKDgU8IbGFBtkZH9o2vJu4TKXPjxZEDg29Q418iHimrERt3CRKx-o2YItamBtnRa1c0de-44CjUZJwc0Z9Y0PyVC9RtW8n6n81narscR6h1AI0w8fsh8ehHx-ARYJzpM=)

This shows the journey of a message - from your phone to Claude and back:

```mermaid
flowchart LR
    subgraph YOU["You"]
        PHONE["Android Phone"]
        APP["WhatsApp App"]
        PHONE --- APP
    end

    subgraph WHATSAPP["WhatsApp Network"]
        SERVERS["WhatsApp Servers"]
    end

    subgraph AWS["Your Cloud Server"]
        GATEWAY["Clawdbot"]
    end

    subgraph ANTHROPIC["Anthropic"]
        CLAUDE["Claude AI"]
    end

    APP -->|"1. You send a message"| SERVERS
    SERVERS -->|"2. Message delivered"| GATEWAY
    GATEWAY -->|"3. Ask Claude"| CLAUDE
    CLAUDE -->|"4. Claude responds"| GATEWAY
    GATEWAY -->|"5. Send reply"| SERVERS
    SERVERS -->|"6. You receive answer"| APP

    classDef userNode fill:#3D6B3D,stroke:#7ED321,stroke-width:2px,color:#FFFFFF
    classDef whatsappNode fill:#25D366,stroke:#128C7E,stroke-width:2px,color:#FFFFFF
    classDef serverNode fill:#2B5F7C,stroke:#4A90A4,stroke-width:2px,color:#FFFFFF
    classDef aiNode fill:#4B3D6B,stroke:#9013FE,stroke-width:2px,color:#FFFFFF

    class PHONE,APP userNode
    class SERVERS whatsappNode
    class GATEWAY serverNode
    class CLAUDE aiNode
```

**The 6-step journey:**
1. **You send a message** - Type in WhatsApp on your phone
2. **Message delivered** - WhatsApp's servers route it to your Clawdbot
3. **Ask Claude** - Clawdbot sends your question to Claude AI
4. **Claude responds** - Claude thinks and generates an answer
5. **Send reply** - Clawdbot sends the response back through WhatsApp
6. **You receive answer** - The reply appears in your WhatsApp chat

> **Tip:** Click the blue "View Fullscreen" badges above to interact with the diagrams - you can zoom, pan, and see full details.

---

## Sources

- [Free LLM API Resources](https://github.com/cheahjs/free-llm-api-resources) - Maintained list of free LLM options
- [Google AI Studio](https://aistudio.google.com) - Gemini free access (recommended)
- [Groq Console](https://console.groq.com) - Fast inference with free tier
- [DeepSeek Pricing](https://api-docs.deepseek.com/quick_start/pricing) - Ultra-low-cost API
- [Gemini API Rate Limits](https://ai.google.dev/gemini-api/docs/rate-limits) - Official rate limit documentation

---

*Built with help from Claude. Guide validated and maintained by the community.*
