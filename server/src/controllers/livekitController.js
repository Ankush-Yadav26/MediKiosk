const { AccessToken } = require('livekit-server-sdk');

const getLiveKitToken = async (req, res, next) => {
  try {
    const { roomName, participantName } = req.body;
    
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const livekitUrl = process.env.LIVEKIT_URL;

    if (
      !apiKey || 
      !apiSecret || 
      !livekitUrl || 
      apiKey.includes('your_livekit') || 
      livekitUrl.includes('your-project')
    ) {
      return res.status(503).json({
        success: false,
        message: 'LiveKit server credentials are not configured or are set to placeholder values in .env',
        data: { configured: false }
      });
    }

    const room = roomName || `medikiosk-room-${Date.now()}`;
    const identity = participantName || `patient-${Math.floor(Math.random() * 10000)}`;

    const at = new AccessToken(apiKey, apiSecret, {
      identity,
      ttl: '1h',
    });
    
    at.addGrant({
      roomJoin: true,
      room,
      canPublish: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();

    return res.status(200).json({
      success: true,
      data: {
        token,
        wsUrl: livekitUrl,
        roomName: room,
        identity,
        configured: true
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLiveKitToken
};
