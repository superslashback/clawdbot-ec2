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
| **AI Model** | $0/month (OpenRouter free) | $20/month (Claude Pro) |
| **Total** | **$0/month** | ~$35/month |

> **Free tier note:** AWS t3.micro is free for 12 months. OpenRouter's free tier has no expiration but is limited to 50 requests/day.

## Quick Start (Cheapest Path)

For the absolute cheapest setup ($0/month), use **OpenRouter's free tier**:
- 50 requests/day (resets daily)
- Access to Llama 3.3 70B, DeepSeek R1, Gemma 3
- No credit card required

[**→ Start with CLAWDBOT_EC2_SETUP_GUIDE.md**](CLAWDBOT_EC2_SETUP_GUIDE.md)

During setup, select **OpenRouter** as your model provider.

---

## Free AI Model Options

<details>
<summary><b>OpenRouter (Recommended Free Option)</b></summary>

**Limits:** 50 requests/day, resets daily
**Models:** Llama 3.3 70B, DeepSeek R1, Gemma 3, Mistral Small 3.1
**Signup:** https://openrouter.ai (no credit card)

Best for: Daily casual use, testing, budget-conscious users

**Clawdbot setup:**
- Select "OpenRouter" as model provider during onboard
- Create free account at openrouter.ai
- Copy API key to clawdbot

</details>

<details>
<summary><b>Google AI Studio (Gemini)</b></summary>

**Limits:** Gemini 3 Flash: 20 req/day | Gemma models: 14,400 req/day
**Signup:** https://aistudio.google.com (Google account required)

Best for: Higher daily limits with Gemma models

**Note:** Data may be used for training outside UK/EU. Check Google's current data policies.

**Clawdbot setup:**
- Select "Google" as model provider during onboard
- Get API key from AI Studio console

</details>

<details>
<summary><b>Groq (Fastest Free Option)</b></summary>

**Limits:** Llama 3.3 70B: 1,000 req/day | Llama 3.1 8B: 14,400 req/day
**Signup:** https://console.groq.com (free account)

Best for: Fast responses, high volume with smaller models

**Clawdbot setup:**
- May need to configure manually via environment variable
- `export GROQ_API_KEY=your-key`

</details>

<details>
<summary><b>DeepSeek (Cheapest Paid)</b></summary>

**Free:** 5 million tokens on signup (valid 30 days)
**After:** ~$0.28-0.42 per million tokens (extremely cheap)
**Signup:** https://platform.deepseek.com

Best for: Heavy users who want near-free pricing long-term

Processing 1M input + 1M output tokens costs only ~$0.70 total.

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

## Guides

| Guide | Who It's For |
|-------|--------------|
| [**CLAWDBOT_EC2_SETUP_GUIDE.md**](CLAWDBOT_EC2_SETUP_GUIDE.md) | Everyone - Android-friendly, step-by-step |
| [DEV_SETUP.md](DEV_SETUP.md) | Developers who want a full dev environment |

## Requirements

- An Android phone with Chrome and WhatsApp
- An AWS account (free to create)
- One of: OpenRouter account (free), Google AI Studio account (free), or Claude Pro subscription ($20/month)

## Time

30-45 minutes for first-time setup.

---

## Architecture Diagrams

These diagrams show how Clawdbot works - where it lives and how it communicates.

### Where Things Live

[![View Infrastructure Diagram](https://img.shields.io/badge/View_Fullscreen-Interactive_Diagram-blue?style=for-the-badge&logo=mermaid)](https://mermaid.live/view#pako:eNqVVWtv2jAU_SuW-zWVIDwK0TQpOGEg0RYBo5rWaXITQ6wGO3KcAn38910nEELLWmFEhH3PObkvX15wIEOGHbyI5TqIqNJo1rsXCFaaPSwVTSLkkd_32L2bIo9qiggTmql7_KdAHSEHc0AOtglTTzyVCo3o9h30CD4fG-U5VzqjMRor_kQ1QySWWfiBdET0iQ1EeKKhSDUVATuJP-K4IxPFij5LgUZcZBtk1-zGf3lmkR5QSEzX4YPU6Ac4t6bbzxmkYGQhxCHNYzT84hXo2-XldyCexjARfjR8ODw6KDf5j3e1HA9ub3zw8ZfMFHJFqCQP0TiS4jiDd-5f8Ny_mQH0LqI6dZMEwbcEndK-9mduFT-FNmAqfS889SdzfwLAa5amdMnQRGaai-Wn2u7NbDC5HQ_zVhQ6UjLhwYlWISP3p-cfiuAOT8mW4eXJf92lY1X4Aw6_HvwsCcV2T_BFoLaJZiHSmRAsNhyyuzi7mgLKHQ9RQOM4lyxc27sQxDRNPbZAcOfCNVUMLXgcOxdNt9Vqd6xUK_nInIureqfWbe-2l2se6sixk40VyFgq56Kfr3eKgcnKTs7utfpXpJRrut2a2zxPjkIpC7GG1-41vINvvtew6-eJJabVdnKdXrtbb5Zy_ZbbthvnybENzCIBw6NQNO61DtH63brfPlOR8n0heibcUqtbqzf6_pdaFTWYm2Vxq8eDuQWDz4LpZbmjolhVM-lZhJikVw_za2sd2jZPYxVg7p516NJ9XqqQ8gpZRSdCqNjCK6ZWlIfYecE6YivzVxBS9QiWfDunitOHmKUGkCi-oupLTMiA23UTQFMWSBFWTUUxjQpTmlctdmg-YIm5YOVpp0NIvw-nu3fMIIKDWL7AKGCknrK8vVmYZlpOtyLAjlYZs3CWhDCwPU5hgKz2hwkVJpANdmoW3sITiM9Sgr1uYSWzZYSdBY1T9vYPCB8fuA)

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

[![View Message Flow Diagram](https://img.shields.io/badge/View_Fullscreen-Interactive_Diagram-blue?style=for-the-badge&logo=mermaid)](https://mermaid.live/view#pako:eNqVlGFv2jAQhv-K5X4NqCRA23yYlCZhrdRRBLSoGvvgxkcTEeLIdgas7X_fGQcaumpVjUDY73tP7i6XPNNEcKA-XeRinaRManIznhcEl6oenyQrU_Jwe_dzTh9ENae_rGTW6Op2GON5UHApMk5GqSjgyBGMRqjPUqZVUJYEv_8CSKvVMkZ7DAWfF--uPrsKppN3qCHotZDLI9wkHt_H40nTNgH5G6Q62D7CB7OJLU6SMBcVr4OO0N-DaTwLHtAX5mzNH4X-P3I4vRrfjq7DXXd0KkWZJUfA8Ca4i2LLqziQ4PojIBaN7fn2MqedNsEMiUKRMLICpdgT9vplX7T115s6xm2TH9ZIOOQZ1gTchNTF2JB6U4d4bRKoJbFJGa_N01rt_9rZbdcuIkGVouDqE3SvjY3F7CWU-faTzPu2WgkJYNqEFWptbsiLnRMbkeRMqQgWpFIghzjCZJHluX_iRf1LL3KUlmIJ_slZHHlup9621hnXqe-WGycRuZD-yWC33hHXZnxYWTaobi_y-v0DteOeh2fx16hqN1ZN5mVvcBYemN3g4jTofo3Jsgave2lqP_AuTjve4PMcG0T7QDpm6vZNbar7e9RsT1Pf3++3QptqPT02Y-rQFcgVyzj1n6lOYWXeQJzJJSq77T2TGXvMQRlDKbMVk9vQZI6+ulVoVZDg6DWlQS_ou56hgNRZU3G5+aCSZwUcTs_Pw3AwwNP6GlPY6DfYbqFYYM4fKa+vDmWVFpNtkVBfywocWpWcaYgyhu+C1f6wZIUpZEP9U4du8RcD_wiBesehUlRPKfUXLFfw+hdx7rsW)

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
- [OpenRouter](https://openrouter.ai) - Free tier with multiple models
- [Google AI Studio](https://aistudio.google.com) - Gemini free access
- [DeepSeek Pricing](https://api-docs.deepseek.com/quick_start/pricing) - Ultra-low-cost API

---

*Built with help from Claude. Guide validated and maintained by the community.*
