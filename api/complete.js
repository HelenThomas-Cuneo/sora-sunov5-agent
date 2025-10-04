/**
 * Sora 2 + Suno v5 Agent - Completion Callback Handler
 * Vercel Serverless Function
 * 
 * Receives completion notifications from Zapier (Zap #3)
 */

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const completionData = req.body;

    // Validate required fields
    if (!completionData.task_id || !completionData.status) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['task_id', 'status']
      });
    }

    // Log completion
    console.log('Task completed:', {
      task_id: completionData.task_id,
      status: completionData.status,
      platform: completionData.platform,
      video_url: completionData.video_url,
      runtime_s: completionData.runtime_s
    });

    // Store completion data (in production, save to database)
    const completionRecord = {
      task_id: completionData.task_id,
      status: completionData.status,
      platforms: completionData.platforms || ['youtube'],
      youtube: {
        published: completionData.youtube?.published || false,
        video_url: completionData.youtube?.video_url || '',
        video_id: completionData.youtube?.video_id || '',
        thumb_url: completionData.youtube?.thumb_url || '',
        is_shorts: completionData.youtube?.is_shorts || false
      },
      instagram: {
        published: completionData.instagram?.published || false,
        media_url: completionData.instagram?.media_url || '',
        media_id: completionData.instagram?.media_id || '',
        permalink: completionData.instagram?.permalink || ''
      },
      runtime_s: completionData.runtime_s || 0,
      completed_at: new Date().toISOString(),
      analytics_hints: completionData.analytics_hints || {}
    };

    // Optional: Send notification to user
    if (process.env.NOTIFICATION_WEBHOOK_URL) {
      const publishedPlatforms = [];
      if (completionRecord.youtube.published) publishedPlatforms.push('YouTube');
      if (completionRecord.instagram.published) publishedPlatforms.push('Instagram');
      
      await fetch(process.env.NOTIFICATION_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `✅ Video published to ${publishedPlatforms.join(' & ')}!`,
          task_id: completionData.task_id,
          youtube_url: completionRecord.youtube.video_url,
          instagram_url: completionRecord.instagram.permalink,
          platforms: publishedPlatforms
        })
      });
    }

    // Return success response
    return res.status(200).json({
      success: true,
      message: 'Completion recorded',
      data: completionRecord
    });

  } catch (error) {
    console.error('Completion callback error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
