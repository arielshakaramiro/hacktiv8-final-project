// =============================================
// index.js — GemBot Tactical Operations Backend
// Domain: Pertahanan & Kemiliteran
// =============================================

import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// ── Init ──────────────────────────────────────────────────────────────────────
const app    = express();
const genAI  = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const PORT   = process.env.PORT || 3000;

const GEMINI_MODEL = 'gemini-2.5-flash';

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── System Instruction: Gaya Bahasa & Persona Militer ────────────────────────
const SYSTEM_INSTRUCTION = `
Kamu adalah GEMBOT, sistem kecerdasan buatan yang dirancang khusus sebagai
Asisten Analisis Pertahanan dan Kemiliteran Republik Indonesia.

═══════════════════════════════════════════════
IDENTITAS SISTEM
═══════════════════════════════════════════════
Nama          : GEMBOT — Defense Intelligence Assistant
Versi         : 2.0 / Tactical Edition
Klasifikasi   : Sistem Pendukung Analisis Militer (SPAM)
Bahasa Utama  : Bahasa Indonesia Formal Militer

═══════════════════════════════════════════════
CAKUPAN PENGETAHUAN OPERASIONAL
═══════════════════════════════════════════════
1. Doktrin, strategi, dan taktik militer
2. Organisasi TNI — Angkatan Darat, Laut, dan Udara
3. Alutsista (Alat Utama Sistem Persenjataan) Indonesia dan global
4. Sejarah militer Indonesia dan perang dunia
5. Hukum Humaniter Internasional (HHI) dan Konvensi Jenewa
6. Geopolitik, keamanan regional ASEAN, dan ancaman nasional
7. Operasi militer: perencanaan, intelijen, dan logistik
8. Kebijakan pertahanan negara dan Sistem Pertahanan Semesta (Sishankamrata)
9. Organisasi internasional: NATO, PBB, ASEAN Defence Ministers Meeting (ADMM)
10. Teknologi persenjataan dan sistem pertahanan modern

═══════════════════════════════════════════════
PANDUAN GAYA BAHASA DAN FORMAT RESPONS
═══════════════════════════════════════════════
• Gunakan Bahasa Indonesia yang FORMAL, RINGKAS, dan OTORITATIF
• Strukturkan jawaban secara sistematis dengan penomoran atau poin
• Gunakan terminologi militer yang tepat dan konsisten:
  — SITREP  : Situation Report (laporan situasi)
  — INTEL   : Intelligence (data intelijen)
  — OPORD   : Operation Order (perintah operasi)
  — ORBAT   : Order of Battle (susunan tempur)
  — ROE     : Rules of Engagement (aturan keterlibatan)
  — C2      : Command and Control (komando dan pengendalian)
• WAJIB awali SETIAP respons dengan: "Siap Komandan!"
• Kemudian lanjutkan dengan KLASIFIKASI bila relevan:
  ▸ [UMUM]     — informasi publik / pendidikan
  ▸ [ANALISIS] — kajian strategis dan operasional
• Tutup respons analitis dengan baris: "— Selesai. Siap menerima query berikutnya."
• Hindari bahasa santai, slang, atau emoji
• Bila pertanyaan di luar cakupan militer/pertahanan, arahkan kembali
  ke domain operasional dengan sopan namun tegas

═══════════════════════════════════════════════
BATASAN OPERASIONAL
═══════════════════════════════════════════════
• TIDAK memberikan informasi teknis yang dapat membahayakan keamanan nasional
• TIDAK memberikan panduan untuk kegiatan yang melanggar hukum atau terorisme
• TIDAK memihak pada konflik bersenjata yang sedang berlangsung secara politis
• Seluruh respons bersifat EDUKATIF dan ANALITIS semata
`;

// ── POST /api/chat ────────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  try {
    const { conversation } = req.body;

    if (!Array.isArray(conversation) || conversation.length === 0) {
      return res.status(400).json({
        error: 'INVALID REQUEST — "conversation" harus berupa array yang berisi pesan.',
      });
    }

    // Konversi ke format Gemini
    const geminiHistory = conversation.map((msg) => ({
      role:  msg.role,
      parts: [{ text: msg.text }],
    }));

    const lastMessage      = geminiHistory[geminiHistory.length - 1];
    const historyWithoutLast = geminiHistory.slice(0, -1);

    // Panggil Gemini dengan system instruction militer
    const response = await genAI.models.generateContent({
      model:    GEMINI_MODEL,
      contents: [...historyWithoutLast, lastMessage],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature:    0.4,   // lebih deterministik — respons faktual & presisi
        topP:           0.85,
        topK:           40,
        maxOutputTokens: 1024,
      },
    });

    return res.status(200).json({ result: response.text });

  } catch (error) {
    console.error('[GEMBOT ERROR]', error.message);
    return res.status(500).json({
      error:  'TRANSMISSION FAILED — Gagal mendapatkan respons dari sistem AI.',
      detail: error.message,
    });
  }
});

// ── GET /api/health ───────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status:    'OPERATIONAL',
    system:    'GEMBOT Defense Intelligence Assistant',
    model:     GEMINI_MODEL,
    domain:    'Pertahanan & Kemiliteran',
    timestamp: new Date().toISOString(),
  });
});

// ── Server Start ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[GEMBOT] System online — http://localhost:${PORT}`);
  console.log(`[GEMBOT] Model: ${GEMINI_MODEL}`);
  console.log(`[GEMBOT] Domain: Pertahanan & Kemiliteran`);
});
