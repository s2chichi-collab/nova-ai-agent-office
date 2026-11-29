
export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  // Cho phép công cụ kiểm tra API truy cập NOVA
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');

  // Xử lý yêu cầu kiểm tra quyền truy cập CORS
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      service: 'NOVA AI API',
      configured: Boolean(process.env.GEMINI_API_KEY)
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: 'Server chưa được cấu hình GEMINI_API_KEY'
      });
    }

    const prompt = String(req.body?.prompt || '').trim();

    if (!prompt) {
      return res.status(400).json({
        error: 'Bạn chưa nhập yêu cầu cho AI'
      });
    }

    if (prompt.length > 10000) {
      return res.status(400).json({
        error: 'Yêu cầu quá dài'
      });
    }

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', data);
      return res.status(502).json({
        error: 'Gemini chưa xử lý được yêu cầu. Kiểm tra API Key, hạn mức hoặc model.'
      });
    }

    const result = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || '')
      .join('')
      .trim();

    if (!result) {
      return res.status(502).json({
        error: 'Gemini không trả về nội dung.'
      });
    }

    return res.status(200).json({
      ok: true,
      result
    });

  } catch (error) {
    console.error('NOVA API error:', error);

    return res.status(500).json({
      error: 'Lỗi máy chủ khi xử lý yêu cầu AI.'
    });
  }
}
