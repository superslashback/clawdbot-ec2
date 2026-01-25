# Clawdbot EC2 Setup Guide

**Run your own AI assistant on AWS that you can chat with via WhatsApp.**

This guide is written for people with **only an Android phone** - no laptop required. If you can follow instructions and tap buttons, you can do this.

## What You'll Get

- A personal AI assistant (powered by Claude) running 24/7 in the cloud
- Chat with it through WhatsApp - just like texting a friend
- Take notes, brainstorm ideas, get help with writing, ask questions

## Cost

- **AWS:** ~$0-5/month (t3.micro is free-tier eligible for 12 months)
- **Claude:** $20/month flat (Claude Pro) OR pay-per-use with Anthropic API

## Guides

| Guide | Who It's For |
|-------|--------------|
| [**CLAWDBOT_EC2_SETUP_GUIDE.md**](CLAWDBOT_EC2_SETUP_GUIDE.md) | Everyone - Android-friendly, step-by-step |
| [DEV_SETUP.md](DEV_SETUP.md) | Developers who want a full dev environment |

## Requirements

- An Android phone with Chrome and WhatsApp
- An AWS account (free to create)
- A Claude Pro subscription ($20/month) OR Anthropic API account

## Time

30-45 minutes for first-time setup.

---

## Architecture Diagrams

These diagrams show how Clawdbot works - where it lives and how it communicates.

### Where Things Live

[![View Infrastructure Diagram](https://img.shields.io/badge/View_Fullscreen-Interactive_Diagram-blue?style=for-the-badge&logo=mermaid)](https://mermaid.live/view#pako:eNqVVetu2jAUfhUr_ZtKEC4FNE0yThhItEXAqKZ1mtzYLVaDHTlOKb28-46TEAJlrTAiwud858u58-qEinGn59xHah0uqTZo3r-VCE6S3j1oGi-RT37fOvhmhnxqKCJcGq5vnT85ag85XAByuIm5fhKJ0mhMNwfQPfhiYpkXQpuURmiixRM1HJFIpeyD0Z5hQDwwhCcaycRQGfKj-D0bPLZRrOiLkmgsZPqMvJrX-K-dPaQPJiSia3anDPoBzq3p5nMLklukDOJQ9jEeffEK9O38_DsYHsdwyT4qPgj3BOUl-3FQy8nw-ioAH3-pVCMsmVaCoclSyf0M3uC_4HlwNQfozZKaBMcxgm8JOsZ9GcxxFT-DNuA6OSSeBdNFMAXgJU8S-sDRVKVGyIdPufHVfDi9noyyVpRmqVUswiOtQsb4px_sioBHx2jL8LLkvxXpWOX-gMNvOz9Lg_y6NQhkqDex4QyZVEoeWRtSDE5RU0DhyQiFNIoyyty1rQthRJPE5_cIZo6tqeboXkRR76yJW612x02MVo-8d3ZR79S67eJ6vhbMLHte_OyGKlK6dzbIzgFjaLNS0Hn91uCClHRN3K3h5ml0FEqZkzX8dr_h73wL_IZXP40stq1W0HX67W69WdINWrjtNU6j48-wiyQsj5zRutfaRRt060H7REYqtoXo23BLrm6t3hgEX3JV2GBvlsWtiocLFxafC9vLxeO8WFU16buE2KRXhdnYuru2zdJYBdjZc3ddus1LFVKOkJt3IoTquM6K6xUVzOm9OmbJV_avgFH9CJrsuqBa0LuIJxYQa7GiekNsyIArugmgCQ-VZFVVXkzLwrURVY3H7Ac0kZC8lHY6hAwGIC3eMYcIdmTZAaWElXpM8_7uOjQ1araRodMzOuWuk8YMFrYvKCyQVS58_wfbvhLk)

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

[![View Message Flow Diagram](https://img.shields.io/badge/View_Fullscreen-Interactive_Diagram-blue?style=for-the-badge&logo=mermaid)](https://mermaid.live/view#pako:eNqVlN1u4jAQhV_FMreASsJPm4uV3CQslboUAS2qlr0w8dBEhDiynaWo8O61caChWy2qERL2OfNlZjzkDUecAfbwMuWbKKZCofvxPEN6yWLxImgeo-eHx99z_MyLOf5jJbNGg4dhqM9JxgRPGBrFPIMzBxmNtD6LqZIkz5H-_gtAjUbDGO0xZGyefXr6bECmk0-oIagNF6sz3CQcP4XjSdU2AfEXhDzZvsKT2cQWJ5Cf8oKVQWfon2Qazsiz9vkp3bAFV_9HDqeD8cPozj90R8WC50l0BvTvyWMQWl7BAJG7r4C6aN2eH7s5bjWRzhBJLSKK1iAlfdG93h2Ltv5yU8Y4TfTLGhGDNNE1ATMhZTE2pNyUIW4TEblCNinjtXlaq_1dOtvN0oUEyJxnTF5Ad5q6sTp7AXm6vZB511YrIAKdNqKZ3JgL2dk5sRFRSqUMYIkKCWKoRxgtkzT1am7QvXWDulSCr8Cr9cLAdVrltrFJmIo9J3-tRzzlwqv1D-sTcWPGh-Z5hep0ArfbPVFbzrXfC79HlYexqjJvO_2ef2K2yc0VaX-PSZMKr31raj_xbq5abv9yjhWi_UPWzdQdm1pVj3dUbU9VP973R6FVtZwemzGu4zWINU0Y9t6wimFt3kCMipVWDtsnKhK6SEEaQy6SNRVb32SufWWrtFVCpEevKvU7pOu4hgJCJVXFYeajlTTJ4HR6fe37_b4-LZ8xhVf1ATssLWY656-U_b6OaaH4ZJtF2FOigDouckYVBAnV74K1Pdy_AytMrkI)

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

*Built with help from Claude. Guide validated and maintained by the community.*
