require('dotenv').config(); // Load environment variables from .env file
const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai'); // Import the OpenAI class

const app = express();
const port = process.env.PORT || 3001; // Port untuk backend

// Inisialisasi OpenAI dengan API Key Anda
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors()); // Mengizinkan permintaan dari origin frontend
app.use(express.json()); // Mengizinkan Express membaca JSON dari body request

// Endpoint untuk chat dengan ChatGPT
app.post('/chat', async (req, res) => {
  const userMessage = req.body.message;
  if (!userMessage) {
    return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
  }

  try {
    const chatCompletion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // Anda bisa coba "gpt-4" jika Anda punya akses
      messages: [{ role: "user", content: userMessage }],
      max_tokens: 150, // Batasi panjang respons
      temperature: 0.7, // Kontrol kreativitas respons (0.0-1.0)
    });

    // Periksa apakah ada respons dan konten pesan
    if (chatCompletion.choices && chatCompletion.choices.length > 0 && chatCompletion.choices[0].message) {
      const chatResponse = chatCompletion.choices[0].message.content;
      res.json({ reply: chatResponse });
    } else {
      res.status(500).json({ error: 'Tidak ada respons yang valid dari OpenAI.' });
    }

  } catch (error) {
    console.error('Error calling OpenAI API:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Terjadi kesalahan saat berkomunikasi dengan OpenAI.' });
  }
});

// Jalankan server
app.listen(port, () => {
  console.log(`Server backend berjalan di http://localhost:${port}`);
});