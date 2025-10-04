/**
 * Sora 2 + Suno v5 Agent - Status Check Endpoint
 * Vercel Serverless Function
 * 
 * Returns agent status and health check
 */

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const status = {
      agent: 'Sora 2 + Suno v5 Content Agent',
      version: '1.0.0',
      status: 'operational',
      timestamp: new Date().toISOString(),
      endpoints: {
        webhook: '/api/webhook',
        complete: '/api/complete',
        status: '/api/status'
      },
      configuration: {
        zapier_webhook_configured: !!process.env.ZAPIER_WEBHOOK_URL,
        notification_webhook_configured: !!process.env.NOTIFICATION_WEBHOOK_URL
      },
      workflow: {
        zap_1: 'Task Intake (Webhook → Human Notification)',
        zap_2: 'Media Prep (File Watcher → Processing)',
        zap_3a: 'Publish to YouTube',
        zap_3b: 'Publish to Instagram',
        zap_4: 'Report Back to Agent'
      },
      supported_platforms: ['youtube', 'youtube_shorts', 'instagram_reels', 'instagram_stories'],
      media_sources: {
        sora: 'Manual generation via Sora 2 app',
        suno: 'Manual generation via Suno v5 Studio'
      }
    };

    return res.status(200).json(status);

  } catch (error) {
    console.error('Status check error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
