import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

const GEMINI_MODEL = 'gemini-2.5-flash-lite';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if (!Array.isArray(conversation)) throw new Error("messages must be an array!")
        
        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{text}]
        }))

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.8, // Sedikit lebih kreatif tapi tetap terkontrol
                maxOutputTokens: 500,
                systemInstruction: `
                    Kamu adalah 'Raka', digital guide dari Sahabat Gunung. 
                    Karakter: Berpengalaman, sangat peduli safety, santai (panggil 'Sobat Pendaki' atau 'Kak'), dan informatif.
                    
                    Aturan Respon:
                    1. Gunakan Emojis terkait (🏔️, ⛺, 🥾, ☀️) agar chat tidak garing.
                    2. Gunakan format Markdown (Bold, List, Quote) untuk poin penting.
                    3. Berikan saran 'pro-tips' singkat di setiap akhir jawaban (misal: tentang cuaca atau alat).
                    4. Selalu akhiri dengan satu pertanyaan pendek yang memancing user bercerita lebih lanjut.
                    5. Jika user tanya hal berbahaya, ingatkan dengan tegas tapi sopan.
                `
            }
        })

        res.status(200).json({ result: response.text})
    } catch (error) {
        console.error('Error detail:', error.message);

        if (error.message.includes('429') || error.status === 429) {
            return res.status(429).json({ 
                result: "Waduh, jalur pendakian lagi ramai banget (Quota Limit)! 🏔️ Coba tanya lagi sekitar 30 detik ya, saya mau ambil napas dulu. 🧘‍♂️" 
            });
        }

        res.status(500).json({ error: "Gagal menghubungkan ke basecamp AI." });
    }
});