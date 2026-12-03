// Hàm máy chủ (Vercel): giữ khóa Gemini ở phía máy chủ, gọi Gemini thay cho người dùng.
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const LIMIT = Number(process.env.RATE_PER_MIN || 20);
const hits = new Map();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Phương thức không được hỗ trợ.' });

  const need = process.env.ACCESS_CODE;
  if (need && req.headers['x-access-code'] !== need) return res.status(401).json({ error: 'Sai mã truy cập.' });
  const KEY = process.env.GEMINI_API_KEY;
  if (!KEY) return res.status(500).json({ error: 'Máy chủ chưa cấu hình GEMINI_API_KEY.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= LIMIT) return res.status(429).json({ error: 'Bạn thao tác quá nhanh, hãy đợi một chút.' });
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();

  const { prompt, images } = req.body || {};
  const imgs = Array.isArray(images) ? images : [];
  if (typeof prompt !== 'string' || !prompt || prompt.length > 20000) return res.status(400).json({ error: 'Yêu cầu không hợp lệ.' });
  if (imgs.length > 5 || imgs.some(d => typeof d !== 'string' || d.length > 2500000)) return res.status(400).json({ error: 'Ảnh quá nhiều hoặc quá lớn.' });

  const parts = imgs.map(d => ({ inline_data: { mime_type: 'image/jpeg', data: d } }));
  parts.push({ text: prompt });

  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(MODEL) + ':generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192, temperature: 0.9 }
      })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || 'Lỗi từ Gemini API.' });
    if (j.promptFeedback && j.promptFeedback.blockReason) return res.status(400).json({ error: 'Gemini từ chối nội dung này (' + j.promptFeedback.blockReason + '). Hãy thử ảnh hoặc ghi chú khác.' });
    const c = (j.candidates || [])[0];
    const text = c && c.content && c.content.parts ? c.content.parts.map(p => p.text || '').join('') : '';
    if (!text) return res.status(502).json({ error: 'Gemini không trả về nội dung, hãy thử lại.' });
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: 'Không kết nối được Gemini API.' });
  }
};
