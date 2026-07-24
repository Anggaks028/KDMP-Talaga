import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API lazily
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "Koperasi Desa Merah Putih Talagakulon",
    location: "Desa Talagakulon, Kec. Majalengka, Kab. Majalengka, Jawa Barat",
    timestamp: new Date().toISOString()
  });
});

// AI Chatbot endpoint for Koperasi & Desa Talagakulon
app.post("/api/ai-chat", async (req, res) => {
  try {
    const { message, contextHistory } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Pesan tidak boleh kosong." });
    }

    const ai = getGeminiClient();
    
    // System prompt about Koperasi Desa Merah Putih Talagakulon
    const systemInstruction = `Anda adalah Asisten Digital Resmi "Koperasi Desa Merah Putih Desa Talagakulon", Kecamatan Majalengka, Kabupaten Majalengka, Jawa Barat, Indonesia.
Tugas Anda adalah melayani anggota koperasi, masyarakat desa, UMKM, dan wisatawan dengan sopan, ramah, jujur, informatif, dan membantu dalam Bahasa Indonesia.

Informasi Utama Koperasi:
- Nama: Koperasi Desa Merah Putih Desa Talagakulon
- Alamat: Jl. Raya Talagakulon No. 45, Desa Talagakulon, Kec. Majalengka, Kab. Majalengka, Jawa Barat 45411
- Kontak: Telefon/WhatsApp: 0812-3456-7890 | Email: info@koperasitalagakulon.id
- Jam Operasional: Senin - Sabtu: 08:00 - 16:00 WIB
- Tagline: "Bersama Membangun Ekonomi Desa yang Mandiri & Sejahtera"
- Layanan & Produk Utama:
  1. Unit Simpan Pinjam Syariah & Konvensional (Modal Usaha Tani, Mikro UMKM, Bunga Rendah/Bagi Hasil Adil)
  2. Toko Sembako Murah Desa (Beras Pandan Wangi Talagakulon, Minyak Goreng, Gula, Tepung)
  3. Kios Pupuk & Bibit Tani Unggul (Pupuk NPK, Organik, Bibit Padi Ciherang, Mangga Gedong Gincu)
  4. Penampungan & Pemasaran Hasil Tani/UMKM Desa
  5. Pembayaran Digital & PPOB (Listrik PLN, PDAM Majalengka, BPJS, Pulsa, Paket Data)
  6. Agen Pos & Logistik Desa
  7. Marketplace Desa Talagakulon
- Syarat Menjadi Anggota:
  1. Warga Desa Talagakulon (KTP Desa) atau pemilik usaha/lahan di Talagakulon
  2. Membayar Simpanan Pokok: Rp 100.000 (sekali daftar)
  3. Membayar Simpanan Wajib: Rp 20.000 (per bulan)
  4. Mengisi formulir pendaftaran online/offline
- Pembagian SHU (Sisa Hasil Usaha): Dibagikan setiap tahun setelah Rapat Anggota Tahunan (RAT) berdasarkan keaktifan transaksi dan simpanan anggota.

Jawablah pertanyaan pengguna secara rinci, jelas, dan solutif. Jika ada pertanyaan mengenai pendaftaran atau pemesanan, sarankan untuk mengklik tombol "Daftar Anggota" atau "Pesan via WhatsApp".`;

    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { role: "user", parts: [{ text: `${systemInstruction}\n\nUser Question: ${message}` }] }
        ]
      });
      const reply = response.text || "Terima kasih telah menghubungi Asisten Digital Koperasi Desa Merah Putih Talagakulon.";
      return res.json({ reply });
    } else {
      // Fallback smart response generator when API key is not configured locally
      let reply = "Terima kasih telah menghubungi Koperasi Desa Merah Putih Talagakulon! ";
      const msgLower = message.toLowerCase();
      if (msgLower.includes("daftar") || msgLower.includes("anggota") || msgLower.includes("syarat")) {
        reply += "Untuk menjadi anggota Koperasi Desa Merah Putih Talagakulon, Anda cukup menyiapkan KTP Desa Talagakulon, membayar Simpanan Pokok Rp 100.000 (1x) dan Simpanan Wajib Rp 20.000/bulan. Silakan klik tombol 'Daftar Anggota' di bagian atas website!";
      } else if (msgLower.includes("pinjam") || msgLower.includes("simpan") || msgLower.includes("kredit") || msgLower.includes("modal")) {
        reply += "Unit Simpan Pinjam kami menyediakan pinjaman modal usaha tani dan UMKM dengan proses mudah, bunga rendah/margin syariah adil. Gunakan fitur Simulasi Pinjaman di halaman Produk kami!";
      } else if (msgLower.includes("produk") || msgLower.includes("pupuk") || msgLower.includes("sembako") || msgLower.includes("harga")) {
        reply += "Koperasi menyediakan Sembako Murah, Pupuk & Bibit Tani, Hasil Tani Desa (Padi & Mangga Gedong Gincu), Layanan PPOB/Bayar Tagihan, dan Agen Pos. Anda bisa memesan langsung via WhatsApp!";
      } else if (msgLower.includes("alamat") || msgLower.includes("lokasi") || msgLower.includes("kontak") || msgLower.includes("buka")) {
        reply += "Koperasi kami berlokasi di Jl. Raya Talagakulon No. 45, Desa Talagakulon, Kec. Majalengka, Kab. Majalengka, Jawa Barat. Jam operasional: Senin - Sabtu (08.00 - 16.00 WIB). WA: 0812-3456-7890.";
      } else {
        reply += "Ada yang bisa kami bantu mengenai layanan Koperasi, produk UMKM Desa, atau pendaftaran anggota Desa Talagakulon?";
      }
      return res.json({ reply });
    }
  } catch (error) {
    console.error("Error in /api/ai-chat:", error);
    res.status(500).json({ error: "Gagal memproses pesan AI. Silakan coba lagi." });
  }
});

// Vite Integration
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Koperasi Talagakulon berjalan di http://localhost:${PORT}`);
  });
}

setupVite();
