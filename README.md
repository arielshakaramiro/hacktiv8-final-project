# GemBot — Defense Intelligence Assistant

![GitHub Repo](https://img.shields.io/badge/GitHub-Public-brightgreen?logo=github) [![Live Demo](https://img.shields.io/badge/Live%20Demo-Railway-6366f1?logo=railway)](https://hacktiv8-final-project-production-4434.up.railway.app)

<img width="1080" height="1080" alt="SSCHATBOT" src="https://github.com/user-attachments/assets/0f76fa31-0162-4e80-8b2e-ebb34311ad75" />

Chatbot militer edukatif berbasis kecerdasan buatan yang dibangun menggunakan Google Gemini AI. **GemBot** berperan sebagai Asisten Analisis Pertahanan dan Kemiliteran Republik Indonesia — menjawab pertanyaan seputar doktrin TNI, alutsista, geopolitik, dan hukum humaniter internasional dalam Bahasa Indonesia formal militer. Mendukung percakapan multi-turn sehingga AI dapat mengingat konteks dari pesan-pesan sebelumnya.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Runtime | Node.js |
| Backend Framework | Express.js |
| Frontend | Vanilla JavaScript, HTML, CSS |
| AI Model | Google Gemini API (`gemini-2.5-flash`) |

---

## Cara Setup

### 1. Clone / download project

```bash
git clone <repo-url>
cd gemini-chatbot-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Buat dan isi file `.env`

Buat file `.env` di root folder, lalu isi:

```
GEMINI_API_KEY=isi_api_key_kamu_disini
PORT=3000
```

> Lihat bagian **Cara Mendapatkan Gemini API Key** di bawah.

### 4. Jalankan server

```bash
npm start
```

---

## Cara Penggunaan

1. Jalankan server dengan `npm start`
2. Buka browser dan akses **http://localhost:3000**
3. Pilih salah satu chip contoh pertanyaan, atau ketik query di kolom input
4. Tekan **Enter** atau klik **TRANSMIT** untuk mengirim
5. GemBot akan menjawab diawali dengan *"Siap Komandan!"* dalam format militer

---

## Arsitektur Aplikasi

```
Pengguna (Browser)
    │
    │  Ketik query → klik TRANSMIT
    ▼
Frontend (public/script.js)
    │
    │  POST /api/chat
    │  Body: { conversation: [...] }
    ▼
Backend (index.js — Express Server)
    │
    │  Validasi input → inject system instruction militer → panggil API
    ▼
Google Gemini AI (gemini-2.5-flash)
    │
    │  Respons teks berformat militer: "Siap Komandan! [UMUM/ANALISIS] ..."
    ▼
Backend (index.js)
    │
    │  Response: { result: "..." }
    ▼
Frontend (public/script.js)
    │
    │  Tampilkan jawaban di chat box (tactical dark UI)
    ▼
Pengguna (Browser)
```

---

## API Endpoint

### `POST /api/chat`

Mengirim percakapan ke Gemini AI dan mendapatkan balasan berformat militer.

**Request Body:**
```json
{
  "conversation": [
    { "role": "user", "text": "Jelaskan doktrin Sishankamrata." }
  ]
}
```

> Untuk multi-turn, kirim seluruh riwayat percakapan. Role yang valid: `"user"` dan `"model"`.

**Response Sukses (200):**
```json
{
  "result": "Siap Komandan!\n\n[UMUM]\n\nSishankamrata adalah..."
}
```

**Response Error (400):**
```json
{
  "error": "INVALID REQUEST — \"conversation\" harus berupa array yang berisi pesan."
}
```

**Response Error (500):**
```json
{
  "error": "TRANSMISSION FAILED — Gagal mendapatkan respons dari sistem AI.",
  "detail": "..."
}
```

---

### `GET /api/health`

Cek status server.

**Response (200):**
```json
{
  "status": "OPERATIONAL",
  "system": "GEMBOT Defense Intelligence Assistant",
  "model": "gemini-2.5-flash",
  "domain": "Pertahanan & Kemiliteran",
  "timestamp": "2026-06-13T07:00:00.000Z"
}
```

---

## Cara Mendapatkan Gemini API Key

1. Buka **https://aistudio.google.com/app/apikey**
2. Login dengan akun Google
3. Klik tombol **"Create API key"**
4. Pilih **"Create API key in new project"**
5. Copy API key yang muncul
6. Tempelkan ke file `.env` pada baris `GEMINI_API_KEY=`

> API key bersifat rahasia. Jangan pernah commit file `.env` ke GitHub. Pastikan `.env` sudah ada di `.gitignore`.

---

## Struktur Folder

```
gemini-chatbot-api/
├── index.js          # Server Express + system instruction militer + endpoint Gemini
├── package.json
├── .env              # API key (jangan di-commit)
├── .env.example      # Template .env
├── .gitignore
├── README.md
├── docs/             # Dokumentasi pengembangan
└── public/
    ├── index.html    # Tampilan tactical dark UI
    ├── style.css     # Styling HUD + animasi
    └── script.js     # Logic fetch + chip suggestions
```
