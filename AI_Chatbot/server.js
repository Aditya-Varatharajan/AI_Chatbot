require('dotenv').config();
const express = require('express');
const path = require('path');
const OpenAI = require('openai');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required.' });
  }

  if (openai) {
    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a friendly and helpful assistant.' },
          { role: 'user', content: message }
        ],
        temperature: 0.7
      });

      const reply = completion.choices[0]?.message?.content?.trim() || 'No reply generated.';
      return res.json({ reply });
    } catch (error) {
      console.error('OpenAI request failed:', error.message);
    }
  }

  const fallbackReply = `I’m running in demo mode. You said: "${message}". Add your OpenAI API key to enable live AI replies.`;
  return res.json({ reply: fallbackReply });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Chatbot listening on http://localhost:${PORT}`);
});
