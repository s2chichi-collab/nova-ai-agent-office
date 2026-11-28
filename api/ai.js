
export default async function handler(req, res) {
  // Endpoint kiểm tra backend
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
        error: 'Yêu cầu quá dài (tối đa 10.000 ký tự)'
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
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }]
            }
          ],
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
        error: 'Gemini chưa xử lý được yêu cầu. Hãy kiểm tra API Key, hạn mức hoặc cấu hình model.'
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
