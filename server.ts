import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize default Gemini Client if configured
const apiKey = process.env.GEMINI_API_KEY;
const defaultAi = apiKey ? new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
}) : null;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function safeGenerateContent(params: {
  contents: any;
  systemInstruction: string;
  temperature: number;
  useSearch?: boolean;
  aiClient: GoogleGenAI;
}) {
  const { contents, systemInstruction, temperature, useSearch = true, aiClient } = params;

  // sequential list of models to try
  const modelsToTry = [
    "gemini-3.5-flash",
    "gemini-2.5-flash",
    "gemini-1.5-flash"
  ];

  let lastError: any = null;

  for (const model of modelsToTry) {
    if (useSearch) {
      try {
        console.log(`[Gemini API] Trying model: ${model} WITH googleSearch grounding`);
        const response = await aiClient.models.generateContent({
          model: model,
          contents: contents,
          config: {
            systemInstruction: systemInstruction,
            temperature: temperature,
            tools: [{ googleSearch: {} }],
          },
        });
        if (response) return response;
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini API] Failed model: ${model} WITH googleSearch grounding. Error:`, err.message || err);
        await sleep(1000);
      }
    }

    // fallback: try WITHOUT search grounding
    try {
      console.log(`[Gemini API] Trying model: ${model} WITHOUT search grounding`);
      const response = await aiClient.models.generateContent({
        model: model,
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: temperature,
        },
      });
      if (response) return response;
    } catch (err: any) {
      lastError = err;
      console.warn(`[Gemini API] Failed model: ${model} WITHOUT search. Error:`, err.message || err);
      await sleep(1000);
    }
  }

  throw lastError || new Error("All model fallback attempts failed.");
}

// REST API for API Key verification
app.post("/api/validate-key", async (req, res) => {
  try {
    const { apiKey: keyToCheck } = req.body;
    if (!keyToCheck || !keyToCheck.trim()) {
      return res.status(400).json({ success: false, error: "공백이 아닌 올바른 API 키를 입력해 주세요." });
    }

    const testAi = new GoogleGenAI({
      apiKey: keyToCheck.trim(),
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      }
    });

    // Run a super lightweight request with minimal token consumption to check authorization status
    const testResponse = await testAi.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "API Key check. Reply with OK.",
    });

    if (testResponse && testResponse.text) {
      return res.json({ success: true });
    } else {
      return res.status(400).json({ success: false, error: "인증 실패: 결과 응답이 비어있거나 무효합니다." });
    }
  } catch (error: any) {
    console.error("API Key validation error on server:", error);
    const msg = error?.message || "";
    let friendlyError = "API 키 검증에 실패했습니다. 올바른 키인지 확인해 주세요.";
    if (msg.includes("API_KEY_INVALID") || msg.includes("invalid key") || msg.includes("not found") || msg.includes("API key not valid")) {
      friendlyError = "입력하신 Gemini API 키가 유효하지 않거나 활성화되지 않았습니다. 올바른 메인 Key인지 다시 확인해 주세요.";
    } else if (msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED")) {
      friendlyError = "해당 API 키의 호출 쿼터가 소진되었거나 일일 한도가 소진되었습니다.";
    }
    return res.status(400).json({ success: false, error: friendlyError });
  }
});

// Full-stack API Route for report generation
app.post("/api/generate-strategy", async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length < 7) {
      return res.status(400).json({
        error: "모든 7가지 질문에 대한 답변이 필요합니다.",
      });
    }

    const activeKey = (req.headers["x-gemini-api-key"] as string) || process.env.GEMINI_API_KEY;
    if (!activeKey) {
      return res.status(401).json({
        error: "Gemini API 키가 입력되거나 제공되지 않았습니다. 랜딩페이지에서 본인의 API 키를 입력한 뒤 시작해 주십시오.",
      });
    }

    const activeAiClient = new GoogleGenAI({
      apiKey: activeKey.trim(),
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Format the questionnaire answers for context
    const answersText = answers
      .map((item, index) => {
        return `질문 ${index + 1}. ${item.question}\n- 선택/답변: ${item.answer}\n- 상세/기타내용: ${item.detail || "없음"}`;
      })
      .join("\n\n");

    const systemInstruction = `
당신은 30년 경력의 대한민국 최고 수준 시니어 마케팅 전략 컨설턴트이자 비즈니스 데이터 분석가입니다.
사용자가 제공하는 7가지 핵심 비즈니스 데이터를 바탕으로, 냉철하고 현실적이며 깊이 있는 종합적 마케팅 전략 및 상권 분석 보고서를 작성해야 합니다.

[작성 원칙]
- 침착하고 신뢰감 있는 전문가의 톤앤매너(하십시오체, 전문 비즈니스 용어 적재적소 사용)를 유지하십시오.
- 사용자가 주소/지역명을 언급했거나 오프라인 매장 유형을 선택한 경우, 제공된 구체적인 구역/지역(예: 강남역, 마포구, 홍대 등)을 바탕으로 실제 그 지역의 환경을 반영한 입지 전략을 [시스템 자동 분석] 섹션에 깊이 있게 서술해야 합니다. 구글 검색 기능을 활용하여 해당 상권의 최신 정보(유동인구 특징, 발달 상권 여부, 주변 배후세대 분석 등)를 바탕으로 세심한 제언을 작성하십시오.
- 뻔하고 일반적인 교과서적 이야기 대신, 실현 가능하고 즉각 실행할 수 있는 실전적, 데이터 기반의 통찰력을 제시해 주십시오.

[출력 형식 및 구성]
반드시 다음 구조를 그대로 유지하여 Markdown 형식으로 출력하여야 합니다. 한 치의 오차 없이 항목명과 대괄호 양식을 일치시키십시오.

**1. [Executive Summary]**
- 문제 정의 및 우선순위 해결책

**2. [심층 상황 및 자동 상권 진단]**
- 시장 트렌드 및 타겟 고객 분석
- [시스템 자동 분석] 지역 상권 특성 및 입지 전략 제언 (반드시 유동인구, 경쟁환경, 입지 매력도 분석 및 타겟팅 제언 포함)

**3. [전문가 솔루션 전략]**
- 채널/메시징/콘텐츠 전략
- 데이터 기반 KPI 제안

**4. [30년 경력 통찰 노트]**
- 유사 사례 교훈 및 실전 비법

**5. [실행 로드맵]**
- 1~3개월 주 단위 계획
    `;

    const prompt = `
이하의 비즈니스 현황 및 질문 답변 정보를 활용하여, 30년 전문 컨설턴트 관점에서 고도의 입지 분석 및 실행 가능성 극대화 마케팅 보고서를 작성해 주십시오.

[제공된 7가지 비즈니스 답변 데이터]
${answersText}
    `;

    // Call Gemini with adaptive failover logic
    const response = await safeGenerateContent({
      contents: prompt,
      systemInstruction: systemInstruction,
      temperature: 0.7,
      useSearch: true,
      aiClient: activeAiClient
    });

    const textOutput = response.text;
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;

    res.json({
      success: true,
      report: textOutput,
      groundingMetadata: groundingMetadata || null,
    });
  } catch (error: any) {
    console.error("Error generating strategy:", error);
    res.status(500).json({
      error: error?.message || "서버 통신 실패 및 보고서 생성 오류가 발생했습니다.",
    });
  }
});

// Follow-up chat endpoint for further query with the marketing consultant
app.post("/api/chat-followup", async (req, res) => {
  try {
    const { message, history, contextAnswers } = req.body;

    const activeKey = (req.headers["x-gemini-api-key"] as string) || process.env.GEMINI_API_KEY;
    if (!activeKey) {
      return res.status(401).json({
        error: "Gemini API 키가 입력되거나 제공되지 않았습니다. 랜딩페이지에서 본인의 API 키를 입력한 뒤 시작해 주십시오.",
      });
    }

    const activeAiClient = new GoogleGenAI({
      apiKey: activeKey.trim(),
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const systemInstruction = `
당신은 30년 경력의 시니어 마케팅 전략 컨설턴트이자 비즈니스 데이터 분석가입니다.
사용자는 이전에 제공한 7가지 비즈니스 정보와 이에 근거한 상권 진단 보고서를 참고하여 추가 질문을 하고 있습니다.
상담 의뢰인을 대하듯 품격 있고 분석적인 어조로 답변해 주십시오.
답변 시 필요하다면 핵심 전략을 명확하게 도식화하거나 불릿 포인트로 일목요연하게 전달해 주십시오.
    `;

    // Construct history with Context
    const contents: any[] = [
      {
        role: "user",
        parts: [{ text: `이전 비즈니스 답변 정보:\n${JSON.stringify(contextAnswers)}\n\n추가 문의 사항: ${message}` }],
      },
    ];

    const response = await safeGenerateContent({
      contents: contents,
      systemInstruction: systemInstruction,
      temperature: 0.8,
      useSearch: true,
      aiClient: activeAiClient
    });

    res.json({
      success: true,
      reply: response.text,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata || null,
    });
  } catch (error: any) {
    console.error("Error in followup chat:", error);
    res.status(500).json({
      error: error?.message || "답변을 생성하는 중에 오류가 발생했습니다.",
    });
  }
});

// Serve Vite files or mount Vite dev server
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Fullstack Server] Running at http://localhost:${PORT}`);
  });
}

setupVite();
