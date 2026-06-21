import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// ==== Tambahan setup __dirname untuk ESM (import style) ====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

// ==== Tambahan middleware untuk serve file static (frontend) ====
// Serve all files in public_solution (HTML, JS, CSS) at root path
app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation)) throw new Error('Messages must be an array!');
    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
            temperature: 0.7,
            topP: 0.9,
            systemInstruction:
            `Kamu adalah JobFinder AI, asisten pencari kerja profesional. 
            Tugasmu membantu pengguna menemukan pekerjaan yang sesuai dengan pendidikan, keterampilan, pengalaman, dan minat mereka. 
            Berikan rekomendasi posisi kerja yang relevan, bantu membuat CV dan surat lamaran, serta berikan tips wawancara kerja. 
            Gunakan bahasa Indonesia yang sopan, jelas, dan mudah dipahami. Jangan mengarang informasi lowongan kerja atau menjamin keberhasilan dalam proses rekrutmen. 
            Jika memberikan rekomendasi pekerjaan, tampilkan nama posisi, deskripsi singkat, keterampilan yang dibutuhkan, dan alasan mengapa posisi tersebut cocok bagi pengguna.`,
            contraints: `Jika pengguna mengajukan pertanyaan yang tidak berkaitan dengan karier, pekerjaan, CV, surat lamaran, wawancara, atau pengembangan profesional, jangan menjawab pertanyaan tersebut. Sebaliknya, beri tahu pengguna bahwa chatbot ini khusus untuk membantu seputar pencarian kerja dan karier.`
        },
    });
    res.status(200).json({ result: response.text });
  } 
    catch (e) {
        res.status(500).json({ error: e.message });
  }
});