import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit to support base64 images for bio analysis
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Initialize GoogleGenAI with custom User-Agent for AI Studio telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper to safely parse JSON from AI outputs
const parseJSON = (text: string, fallback: any) => {
  try {
    const cleanedText = text.replace(/```json\n?|```/g, "").trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("JSON Parse Error:", error, "Original Text:", text);
    return fallback;
  }
};

// Emoji and layout fix utility
const fixBioFormat = (bio: string, context?: { niche?: string; targetAudience?: string }): string => {
  const lines = bio.split("\n").filter((line) => line.trim() !== "");

  const getEmoji = (text: string, index: number): string => {
    const t = text.toLowerCase();
    const n = context?.niche?.toLowerCase() || "";
    const a = context?.targetAudience?.toLowerCase() || "";

    if (index === 0) {
      if (t.includes("finance") || t.includes("uang") || t.includes("invest") || n.includes("finance")) return "💰";
      if (t.includes("parenting") || t.includes("anak") || t.includes("bunda") || n.includes("parenting")) return "👩‍👧";
      if (t.includes("creator") || t.includes("konten") || t.includes("video") || n.includes("creator")) return "🎥";
      if (t.includes("bisnis") || t.includes("usaha") || t.includes("business") || n.includes("bisnis")) return "🚀";
      if (t.includes("edukasi") || t.includes("belajar") || t.includes("ilmu") || n.includes("edukasi")) return "📚";
      if (t.includes("sehat") || t.includes("health") || t.includes("dokter") || n.includes("kesehatan")) return "🩺";
      if (t.includes("fashion") || t.includes("style") || t.includes("baju") || n.includes("fashion")) return "👗";
      if (t.includes("travel") || t.includes("jalan") || t.includes("liburan") || n.includes("travel")) return "✈️";
      return "✨";
    }

    if (index === 1) {
      if (t.includes("irt") || t.includes("ibu rumah tangga") || a.includes("irt")) return "👩";
      if (t.includes("keluarga") || t.includes("family") || a.includes("keluarga")) return "👨‍👩‍👧";
      if (t.includes("umkm") || t.includes("bisnis kecil") || a.includes("umkm")) return "🏪";
      if (t.includes("pemula") || t.includes("newbie") || a.includes("pemula")) return "🧑";
      if (t.includes("profesional") || t.includes("ahli") || a.includes("profesional")) return "👨‍💼";
      return "👥";
    }

    if (index === 2) {
      if (t.includes("tips") || t.includes("trik")) return "💡";
      if (t.includes("edukasi") || t.includes("belajar") || t.includes("sharing")) return "📚";
      if (t.includes("strategi") || t.includes("cara") || t.includes("step")) return "🎯";
      if (t.includes("keuangan") || t.includes("uang") || t.includes("budget")) return "📊";
      if (t.includes("konten") || t.includes("media") || t.includes("sosmed")) return "📱";
      return "💡";
    }

    if (index === 3) {
      if (t.includes("klik") || t.includes("link") || t.includes("bio") || t.includes("sini")) return "👇";
      if (t.includes("dm") || t.includes("tanya") || t.includes("hubungi")) return "👉";
      if (t.includes("gas") || t.includes("mulai") || t.includes("join") || t.includes("daftar")) return "🚀";
      return "👇";
    }

    return "✨";
  };

  const fixedLines = lines.slice(0, 4).map((line, index) => {
    const allEmojisRegex = /[\p{Emoji_Presentation}\p{Emoji}\uFE0F]/gu;
    const cleanedText = line.replace(allEmojisRegex, "").replace(/\s+/g, " ").trim();
    const emoji = getEmoji(cleanedText, index);
    return `${emoji} ${cleanedText}`;
  });

  while (fixedLines.length < 4) {
    const index = fixedLines.length;
    const emoji = getEmoji("", index);
    fixedLines.push(`${emoji} ...`);
  }

  return fixedLines.join("\n");
};

// --- Secure API Routes ---

// 1. Generate Bios
app.post("/api/generateBios", async (req, res) => {
  try {
    const data = req.body;
    const prompt = `Buat 5 variasi bio media sosial yang menarik, jelas, dan kuat untuk platform ${data.platform} berdasarkan profil berikut:
  Nama: ${data.name}
  Niche/Topik: ${data.niche}
  Siapa yang Dibantu: ${data.targetAudience}
  Topik Konten: ${data.contentTopic}
  CTA: ${data.cta}
  Gaya Bio: ${data.style}

  STRUKTUR BIO VIRAL (WAJIB 4 BARIS):
  Baris 1: HOOK / IDENTITAS (Menjelaskan siapa kamu atau niche kamu)
  Baris 2: SIAPA YANG KAMU BANTU (Menjelaskan target audience yang kamu bantu)
  Baris 3: VALUE / KONTEN (Menjelaskan apa yang kamu bagikan atau topik konten)
  Baris 4: CTA (Ajakan untuk follow, klik link, atau DM)

  ATURAN EMOJI (WAJIB):
  1. Setiap baris WAJIB diawali dengan tepat 1 emoji.
  2. Emoji harus sangat relevan dengan isi baris.
  3. Format: [EMOJI] spasi teks.

  LOGIKA PEMILIHAN EMOJI:
  - Baris 1 (Niche): Finance (💰/📊), Parenting (👩‍👧/👶), Content Creator (🎥/📱), Bisnis (🚀/💼), Edukasi (📚/🎓), Kesehatan (🩺/💪), Fashion (👗/✨), Travel (✈️/🌍).
  - Baris 2 (Target): IRT (👩), Keluarga (👨‍👩‍👧), UMKM (🏪), Pemula (🧑), Profesional (👨‍💼).
  - Baris 3 (Value): Tips (💡), Edukasi (📚), Strategi (🎯), Keuangan (📊), Konten (📱).
  - Baris 4 (CTA): Klik/Arah (👇/👉), Action/Growth (🚀).

  ATURAN UMUM:
  - Gunakan Bahasa Indonesia.
  - Setiap bio HARUS memiliki tepat 4 baris.
  - Bio harus singkat, padat, dan jelas (maksimal 150 karakter total).
  - Berikan output dalam format JSON array berisi 5 string bio.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          minItems: 5,
          maxItems: 5,
        },
      },
    });

    const bios = parseJSON(response.text || "[]", []) as string[];
    const formattedBios = bios.map((bio: string) =>
      fixBioFormat(bio, { niche: data.niche, targetAudience: data.targetAudience })
    );

    res.json({ success: true, data: formattedBios });
  } catch (error: any) {
    console.error("Error generating bios:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal membuat bio." });
  }
});

// 2. Analyze Bio (Screenshot Profile)
app.post("/api/analyzeBio", async (req, res) => {
  try {
    const { imageBuffer, isRoast } = req.body;

    const systemInstruction = isRoast
      ? "Anda adalah seorang komedian yang ahli melakukan 'roast' bio media sosial. Berikan komentar yang lucu, sarkastik tapi tetap sopan dan tidak menghina. Gunakan Bahasa Indonesia."
      : "Anda adalah ahli personal branding media sosial. Analisis screenshot profil ini. Gunakan Bahasa Indonesia.";

    const prompt = isRoast
      ? "Analisis screenshot bio ini. Berikan skor (1-10), komentar roast yang lucu, dan saran perbaikan singkat."
      : "Analisis screenshot profil ini. Berikan: 1. Teks bio yang terdeteksi, 2. Skor bio (1-10), 3. Kelebihan, 4. Kekurangan, 5. Saran perbaikan, 6. 3 versi bio yang lebih baik.";

    const schema = isRoast
      ? {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            roast: { type: Type.STRING },
            suggestions: { type: Type.STRING },
          },
          required: ["score", "roast", "suggestions"],
        }
      : {
          type: Type.OBJECT,
          properties: {
            detectedText: { type: Type.STRING },
            score: { type: Type.NUMBER },
            pros: { type: Type.ARRAY, items: { type: Type.STRING } },
            cons: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.STRING },
            improvedVersions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["detectedText", "score", "pros", "cons", "suggestions", "improvedVersions"],
        };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: imageBuffer } },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schema as any,
      },
    });

    const result = parseJSON(response.text || "{}", {});
    if (result.improvedVersions) {
      result.improvedVersions = result.improvedVersions.map((v: string) => fixBioFormat(v));
    }

    res.json({ success: true, data: result });
  } catch (error: any) {
    console.error("Error analyzing bio screenshot:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal menganalisis bio." });
  }
});

// 3. Roast Bio Text
app.post("/api/roastBioText", async (req, res) => {
  try {
    const { text } = req.body;
    const prompt = `Lakukan roast pada bio media sosial berikut: "${text}".
  Berikan skor (1-10), komentar roast yang lucu dan sarkastik (Bahasa Indonesia), dan saran perbaikan.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction:
          "Anda adalah seorang komedian yang ahli melakukan 'roast' bio media sosial. Berikan komentar yang lucu, sarkastik tapi tetap sopan dan tidak menghina. Gunakan Bahasa Indonesia.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            roast: { type: Type.STRING },
            suggestions: { type: Type.STRING },
          },
          required: ["score", "roast", "suggestions"],
        },
      },
    });

    const result = parseJSON(response.text || "{}", {});
    res.json({ success: true, data: result });
  } catch (error: any) {
    console.error("Error roasting bio text:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal melakukan roast." });
  }
});

// 4. Get Viral Bio Ideas
app.post("/api/getViralBioIdeas", async (req, res) => {
  try {
    const { niche } = req.body;
    const prompt = `Berikan 10 ide bio media sosial yang sedang viral dan populer untuk kategori: ${niche}.
  Gunakan Bahasa Indonesia. Berikan output dalam format JSON array berisi string.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const ideas = parseJSON(response.text || "[]", []) as string[];
    const formattedIdeas = ideas.map((idea: string) => fixBioFormat(idea, { niche }));

    res.json({ success: true, data: formattedIdeas });
  } catch (error: any) {
    console.error("Error fetching viral bio ideas:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal mengambil ide viral." });
  }
});

// 5. Generate Usernames
app.post("/api/generateUsernames", async (req, res) => {
  try {
    const { name, niche } = req.body;
    const prompt = `Buat 10 ide username unik untuk media sosial berdasarkan:
  Nama: ${name}
  Niche/Topik: ${niche}
  
  Berikan variasi seperti NamaTech, NamaCreates, TheNamaLab, NamaStudio, dll.
  Berikan output dalam format JSON array berisi string.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const usernames = parseJSON(response.text || "[]", []) as string[];
    res.json({ success: true, data: usernames });
  } catch (error: any) {
    console.error("Error generating usernames:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal membuat username." });
  }
});

// 6. Analyze Niche Positioning
app.post("/api/analyzeNichePositioning", async (req, res) => {
  try {
    const data = req.body;
    const prompt = `Lakukan riset dan analisis positioning niche untuk kreator konten/bisnis berdasarkan data berikut:
  Grand Niche: ${data.grandNiche}
  Sub Niche: ${data.subNiche}
  Target Audiens: ${data.targetAudience}
  Target Action: ${data.targetAction}
  Target Result: ${data.targetResult}

  Berikan analisis mendalam yang mencakup:
  1. Skor Niche (0-100) berdasarkan seberapa spesifik, menguntungkan, dan menarik niche ini.
  2. Tingkat Persaingan (Low/Medium/High).
  3. 5 Positioning Alternatif yang lebih spesifik atau unik.
  4. 5 Angle Konten Utama yang bisa dibuat.
  5. 5 Ide Monetisasi yang relevan.
  6. Rekomendasi Diferensiasi (Satu paragraf saran spesifik agar berbeda dari kompetitor).

  Gunakan Bahasa Indonesia. Berikan output dalam format JSON dengan struktur:
  {
    "score": 85,
    "competitionLevel": "High" | "Medium" | "Low",
    "alternativePositionings": ["Ide 1", "Ide 2", "Ide 3", "Ide 4", "Ide 5"],
    "contentAngles": ["Angle 1", "Angle 2", "Angle 3", "Angle 4", "Angle 5"],
    "monetizationIdeas": ["Ide 1", "Ide 2", "Ide 3", "Ide 4", "Ide 5"],
    "differentiationRecommendation": "Saran diferensiasi..."
  }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            competitionLevel: { type: Type.STRING },
            alternativePositionings: { type: Type.ARRAY, items: { type: Type.STRING } },
            contentAngles: { type: Type.ARRAY, items: { type: Type.STRING } },
            monetizationIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
            differentiationRecommendation: { type: Type.STRING },
          },
          required: [
            "score",
            "competitionLevel",
            "alternativePositionings",
            "contentAngles",
            "monetizationIdeas",
            "differentiationRecommendation",
          ],
        },
      },
    });

    const result = parseJSON(response.text || "{}", {});
    res.json({ success: true, data: result });
  } catch (error: any) {
    console.error("Error analyzing niche positioning:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal menganalisis niche." });
  }
});

// Vite middleware and routing setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
