import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header as specified in SKILL
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || "";
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Weekly Study Analysis Endpoint
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { weeklyStats, goalsSummary, streakCount, subjectsBreakdown } = req.body;
    const ai = getGenAI();

    const prompt = `Bạn là một Cố vấn Học tập Chuyên sâu & Tối ưu Lộ trình Tri thức. Hãy phân tích báo cáo học tập tuần này của học viên và đưa ra nhận xét, đánh giá hiệu suất, cùng 3-4 lời khuyên cụ thể để tối ưu lộ trình.

Dữ liệu học tập:
- Tổng số giờ học tuần này: ${weeklyStats.totalHours} giờ
- Chuỗi ngày học liên tục (Streak): ${streakCount} ngày
- Tỷ lệ hoàn thành mục tiêu: ${goalsSummary.completedRate}% (${goalsSummary.completedCount}/${goalsSummary.totalCount} mục tiêu)
- Phân bố thời gian môn học: ${JSON.stringify(subjectsBreakdown)}

Yêu cầu phản hồi dạng JSON với cấu trúc:
{
  "performanceRating": "Xuất sắc" | "Tốt" | "Cần cải thiện",
  "summaryText": "Một đoạn tóm tắt ngắn gọn đánh giá nỗ lực trong tuần (2-3 câu).",
  "keyStrengths": ["Điểm mạnh 1", "Điểm mạnh 2"],
  "areasToImprove": ["Điểm cần cải thiện 1", "Điểm cần cải thiện 2"],
  "recommendations": [
    { "title": "Gợi ý 1", "action": "Hành động cụ thể", "reason": "Lý do tối ưu" },
    { "title": "Gợi ý 2", "action": "Hành động cụ thể", "reason": "Lý do tối ưu" }
  ],
  "motivationalQuote": "Một câu nói truyền cảm hứng học tập bằng tiếng Việt."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            performanceRating: { type: Type.STRING },
            summaryText: { type: Type.STRING },
            keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            areasToImprove: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  action: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
              },
            },
            motivationalQuote: { type: Type.STRING },
          },
        },
      },
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Error in /api/gemini/analyze:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate AI analysis",
    });
  }
});

// AI Study Roadmap Generator Endpoint
app.post("/api/gemini/roadmap", async (req, res) => {
  try {
    const { subject, targetGoal, durationWeeks, currentLevel } = req.body;
    const ai = getGenAI();

    const prompt = `Hãy đóng vai là chuyên gia xây dựng chương trình đào tạo chuyên sâu. Tạo lộ trình học tập chi tiết từng tuần và ngày cho mục tiêu:
- Môn học / Chủ đề: ${subject}
- Mục tiêu đạt được: ${targetGoal}
- Thời gian: ${durationWeeks} tuần
- Trình độ hiện tại: ${currentLevel}

Yêu cầu phản hồi JSON:
{
  "title": "Tên lộ trình",
  "description": "Mô tả tổng quan lộ trình",
  "totalDuration": "${durationWeeks} tuần",
  "estimatedHoursPerWeek": 10,
  "milestones": [
    {
      "week": 1,
      "topic": "Chủ đề chính tuần 1",
      "goal": "Mục tiêu tuần 1",
      "dailyTasks": [
        "Ngày 1: Việc 1",
        "Ngày 2: Việc 2",
        "Ngày 3: Việc 3"
      ],
      "keyResources": ["Tên tài liệu / chủ đề cần đọc"]
    }
  ],
  "proTips": ["Lời khuyên 1", "Lời khuyên 2"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Error in /api/gemini/roadmap:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate roadmap",
    });
  }
});

// AI Study Assistant Chat / Question Answer Endpoint
app.post("/api/gemini/assistant", async (req, res) => {
  try {
    const { prompt, contextSubject } = req.body;
    const ai = getGenAI();

    const systemInstruction = `Bạn là StudyPulse AI - Trợ lý học tập thông minh chuyên sâu. 
Bạn giúp người học giải thích kiến thức bài học, lập dàn ý, giải đáp thắc mắc, tạo câu hỏi trắc nghiệm ôn tập (Spaced Repetition) và phương pháp học hiệu quả (Feynman technique, Pomodoro, Active Recall).
Trả lời bằng tiếng Việt thân thiện, rõ ràng, định dạng Markdown đẹp mắt.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Môn học ngữ cảnh: ${contextSubject || "Tổng hợp"}\n\nCâu hỏi/Yêu cầu: ${prompt}`,
      config: {
        systemInstruction,
      },
    });

    res.json({ success: true, reply: response.text });
  } catch (error: any) {
    console.error("Error in /api/gemini/assistant:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to communicate with AI Assistant",
    });
  }
});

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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyPulse Server running on http://localhost:${PORT}`);
  });
}

startServer();
