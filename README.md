# Sora 2 + Suno v5 Content Agent

Automated content creation workflow that orchestrates **Sora 2** video generation and **Suno v5** music creation with automated publishing to **YouTube** and **Instagram**.

## 🎯 Overview

This agent implements a human-in-the-loop workflow for creating and publishing short-form video content:

1. **Task Intake** - Receive content requests via webhook
2. **Human Generation** - Create video in Sora 2 app and music in Suno v5 Studio
3. **Media Processing** - Automatically merge audio and video
4. **Multi-Platform Publishing** - Upload to YouTube Shorts and Instagram Reels
5. **Completion Reporting** - Send results back to the agent

## 🏗️ Architecture

```
flowchart LR
  A[NanoSutra Core Agent] -->|POST task JSON| Z1[Zap #1 Task Intake]
  Z1 -->|Branch: Sora| H1[Notify Human: Sora prompt + script]
  H1 -->|Generate in Sora 2 app| V1[(Drive/Dropbox Sora Inbox)]
  Z1 -->|Branch: Suno| H2[Notify Human: Suno style + lyrics]
  H2 -->|Generate in Suno v5 Studio| A1[(Drive/Dropbox Suno Inbox)]
  V1 --> Z2[Zap #2 Media Prep]
  A1 --> Z2
  Z2 -->|merge audio+video| Z3[CloudConvert/Transloadit]
  Z3 --> P1[Zap #3a Publish to YouTube]
  Z3 --> P2[Zap #3b Publish to Instagram]
  P1 --> A2[POST back to Agent]
  P2 --> A2
```

## 🚀 Quick Start

### 1. Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/sora-suno-agent)

Or manually:

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/sora-suno-agent.git
cd sora-suno-agent

# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### 2. Configure Environment Variables

In your Vercel dashboard, add these environment variables:

```env
ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/YOUR_WEBHOOK_ID/
NOTIFICATION_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/YOUR_NOTIFICATION_ID/
```

### 3. Set Up Zapier Workflows

#### Zap #1: Task Intake

**Trigger:** Webhooks by Zapier → Catch Hook
- Use the webhook URL: `https://your-agent.vercel.app/api/webhook`

**Actions:**
- **Path 1 (Sora):** Send Slack/Email with Sora instructions
- **Path 2 (Suno):** Send Slack/Email with Suno instructions

#### Zap #2: Media Prep

**Trigger:** Google Drive → New File in Folder
- Watch both "Sora Inbox" and "Suno Inbox" folders

**Filter:** Wait until both video (mp4) and audio (wav/mp3) exist

**Action:** CloudConvert → Merge Audio & Video
- Or use Transloadit, FFmpeg, or similar service

#### Zap #3a: Publish to YouTube

**Trigger:** New processed file ready

**Action:** YouTube → Upload Video
- Title: From task JSON
- Description: From task JSON
- Tags: From task JSON
- Category: People & Blogs (22)
- Visibility: Public
- Playlist: Healing Airwaves
- Made for Kids: No

#### Zap #3b: Publish to Instagram

**Trigger:** New processed file ready

**Action:** Instagram for Business → Create Media
- Caption: From task JSON
- Media Type: Reel
- Cover Frame: 0 seconds

#### Zap #4: Report Back

**Action:** Webhooks by Zapier → POST
- URL: `https://your-agent.vercel.app/api/complete`
- Payload:
```json
{
  "task_id": "{{task_id}}",
  "status": "published",
  "platforms": ["youtube", "instagram"],
  "youtube": {
    "published": true,
    "video_url": "{{youtube_url}}",
    "video_id": "{{youtube_id}}",
    "is_shorts": true
  },
  "instagram": {
    "published": true,
    "media_id": "{{instagram_id}}",
    "permalink": "{{instagram_url}}"
  },
  "runtime_s": 28
}
```

## 📝 API Reference

### POST /api/webhook

Create a new content task.

**Request Body:**
```json
{
  "task_id": "HA-2025-10-04-001",
  "goal": "healing_airwaves_short",
  "sora": {
    "script": "Neck tight? Try this one breath...",
    "style": "clean clinic daylight, friendly tone",
    "aspect_ratio": "9:16",
    "cameo": true,
    "duration": 25
  },
  "suno": {
    "prompt": "calm lo-fi with tanpura drone and soft bansuri motifs",
    "tempo_bpm": 72,
    "key": "D Dorian",
    "duration": 30
  },
  "publish": {
    "platforms": ["youtube", "instagram"],
    "youtube": {
      "title": "One-Breath Neck Reset (Save This!)",
      "description": "A 20s reset you can do at your desk. #HealingAirwaves",
      "tags": ["ayurveda", "posture", "breath", "desk"],
      "visibility": "public",
      "playlist": "Healing Airwaves"
    },
    "instagram": {
      "caption": "One-Breath Neck Reset 🌿 Save this for later! #HealingAirwaves #Ayurveda",
      "hashtags": ["ayurveda", "posture", "breath", "wellness"],
      "type": "reel"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "task_id": "HA-2025-10-04-001",
  "message": "Task received and processing initiated"
}
```

### POST /api/complete

Receive completion notification from Zapier.

**Request Body:**
```json
{
  "task_id": "HA-2025-10-04-001",
  "status": "published",
  "platforms": ["youtube", "instagram"],
  "youtube": {
    "published": true,
    "video_url": "https://youtube.com/shorts/XXXX",
    "video_id": "XXXX"
  },
  "instagram": {
    "published": true,
    "media_id": "12345",
    "permalink": "https://instagram.com/p/XXXX"
  }
}
```

### GET /api/status

Check agent health and configuration.

**Response:**
```json
{
  "agent": "Sora 2 + Suno v5 Content Agent",
  "version": "1.0.0",
  "status": "operational",
  "supported_platforms": ["youtube", "youtube_shorts", "instagram_reels", "instagram_stories"]
}
```

## 🎨 Content Creation Guide

### Sora 2 Prompt Template

```
Clinic room in soft morning light, subtle camera dolly, minimal titles. 
Use my cameo (hair in bun). Speak ~125 wpm. 9:16, ~25 seconds. 
Tone: grounded, caring.
```

### Suno v5 Prompt Template

```
Downtempo ambient, tanpura drone with light tabla, airy pads, 
warm analog hiss, gentle bansuri phrases. 72 BPM, D Dorian, 
30s bed, no vocals.
```

### YouTube Shorts Requirements

- **Aspect Ratio:** 9:16 (vertical)
- **Resolution:** 1080×1920
- **Duration:** ≤60 seconds
- **Title:** Hook + value proposition
- **Description:** First 2 lines visible without "More"
- **Tags:** 5-8 niche tags

### Instagram Reels Requirements

- **Aspect Ratio:** 9:16 (vertical)
- **Resolution:** 1080×1920
- **Duration:** 15-90 seconds (optimal: 20-30s)
- **Caption:** Hook in first line
- **Hashtags:** 5-10 relevant hashtags
- **Cover:** First frame or custom thumbnail

## 🔧 Development

```bash
# Install dependencies
npm install

# Run locally
vercel dev

# Test endpoints
curl http://localhost:3000/api/status
```

## 📊 Platform-Specific Notes

### YouTube
- Requires verified phone number
- Use YouTube Data API v3
- Shorts auto-detected for vertical videos ≤60s
- Can schedule publishing time

### Instagram
- Requires Instagram Business Account
- Use Instagram Graph API
- Reels support video files only (no live streaming)
- Maximum file size: 100MB

## 🔐 Security

- All API keys stored as Vercel environment variables
- CORS enabled for webhook endpoints
- Optional authentication token support

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 📞 Support

For issues or questions, please open a GitHub issue or contact support.

---

**Built with ❤️ by Manus AI**
