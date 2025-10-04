/**
 * Sora 2 + Suno v5 Agent - Webhook Handler
 * Vercel Serverless Function
 * 
 * Receives task requests and triggers Zapier workflows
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
    const taskData = req.body;

    // Validate required fields
    if (!taskData.task_id || !taskData.goal) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['task_id', 'goal']
      });
    }

    // Generate task ID if not provided
    if (!taskData.task_id) {
      const timestamp = new Date().toISOString().split('T')[0];
      const random = Math.random().toString(36).substring(2, 8).toUpperCase();
      taskData.task_id = `HA-${timestamp}-${random}`;
    }

    // Prepare Sora notification
    const soraNotification = {
      task_id: taskData.task_id,
      type: 'sora',
      script: taskData.sora?.script || '',
      style: taskData.sora?.style || 'clean clinic daylight, friendly tone',
      aspect_ratio: taskData.sora?.aspect_ratio || '9:16',
      cameo: taskData.sora?.cameo !== false,
      duration: taskData.sora?.duration || 25,
      instructions: generateSoraPrompt(taskData.sora)
    };

    // Prepare Suno notification
    const sunoNotification = {
      task_id: taskData.task_id,
      type: 'suno',
      prompt: taskData.suno?.prompt || '',
      tempo_bpm: taskData.suno?.tempo_bpm || 72,
      key: taskData.suno?.key || 'D Dorian',
      duration: taskData.suno?.duration || 30,
      instructions: generateSunoPrompt(taskData.suno)
    };

    // Prepare publish metadata for multiple platforms
    const platforms = taskData.publish?.platforms || ['youtube', 'instagram'];
    
    const publishMetadata = {
      task_id: taskData.task_id,
      platforms: platforms,
      youtube: {
        enabled: platforms.includes('youtube'),
        title: taskData.publish?.youtube?.title || taskData.publish?.title || '',
        description: taskData.publish?.youtube?.description || taskData.publish?.description || '',
        tags: taskData.publish?.youtube?.tags || taskData.publish?.tags || [],
        visibility: taskData.publish?.youtube?.visibility || 'public',
        playlist: taskData.publish?.youtube?.playlist || 'Healing Airwaves',
        category: taskData.publish?.youtube?.category || '22', // People & Blogs
        is_shorts: taskData.publish?.youtube?.is_shorts !== false
      },
      instagram: {
        enabled: platforms.includes('instagram'),
        caption: taskData.publish?.instagram?.caption || taskData.publish?.description || '',
        hashtags: taskData.publish?.instagram?.hashtags || taskData.publish?.tags || [],
        location: taskData.publish?.instagram?.location || '',
        type: taskData.publish?.instagram?.type || 'reel', // 'reel', 'story', or 'post'
        cover_frame_time: taskData.publish?.instagram?.cover_frame_time || 0
      }
    };

    // Send to Zapier webhook (Zap #1)
    const zapierWebhookUrl = process.env.ZAPIER_WEBHOOK_URL;
    
    if (!zapierWebhookUrl) {
      console.warn('ZAPIER_WEBHOOK_URL not configured');
    } else {
      await fetch(zapierWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task_id: taskData.task_id,
          goal: taskData.goal,
          sora: soraNotification,
          suno: sunoNotification,
          publish: publishMetadata,
          timestamp: new Date().toISOString()
        })
      });
    }

    // Return success response
    return res.status(200).json({
      success: true,
      task_id: taskData.task_id,
      message: 'Task received and processing initiated',
      sora: soraNotification,
      suno: sunoNotification,
      publish: publishMetadata
    });

  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}

/**
 * Generate Sora prompt from task data
 */
function generateSoraPrompt(soraData) {
  if (!soraData) return '';
  
  const parts = [];
  
  if (soraData.style) {
    parts.push(soraData.style);
  }
  
  if (soraData.cameo !== false) {
    parts.push('Use my cameo (hair in bun)');
  }
  
  if (soraData.aspect_ratio) {
    parts.push(`${soraData.aspect_ratio} aspect ratio`);
  }
  
  if (soraData.duration) {
    parts.push(`~${soraData.duration} seconds`);
  }
  
  parts.push('Tone: grounded, caring');
  
  return parts.join(', ') + '.';
}

/**
 * Generate Suno prompt from task data
 */
function generateSunoPrompt(sunoData) {
  if (!sunoData) return '';
  
  const parts = [];
  
  if (sunoData.prompt) {
    parts.push(sunoData.prompt);
  }
  
  if (sunoData.tempo_bpm) {
    parts.push(`${sunoData.tempo_bpm} BPM`);
  }
  
  if (sunoData.key) {
    parts.push(sunoData.key);
  }
  
  if (sunoData.duration) {
    parts.push(`${sunoData.duration}s bed`);
  }
  
  parts.push('no vocals');
  
  return parts.join(', ') + '.';
}
