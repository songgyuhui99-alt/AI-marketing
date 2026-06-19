import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  Legend
} from "recharts";
import { 
  Send, 
  RefreshCw, 
  TrendingUp, 
  MapPin, 
  Cpu, 
  HelpCircle, 
  MessageSquare,
  Lock,
  Compass,
  CheckCircle2,
  FileText,
  DollarSign,
  Briefcase,
  AlertCircle,
  Search,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Award,
  Database,
  Layers,
  ChevronRight,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Check,
  Scale
} from "lucide-react";

const getCommercialData = (address: string = "") => {
  const norm = address.trim();
  
  // Default base values
  let floatingPop = 70;
  let attractingPower = 65;
  let competitionAvoidance = 60;
  let accessibility = 75;
  let purchasingPower = 62;

  let mon = 75, tue = 78, wed = 82, thu = 85, fri = 90, sat = 65, sun = 55;

  // Keyword adjustments
  if (norm.includes("강남") || norm.includes("역삼") || norm.includes("삼성") || norm.includes("테헤란")) {
    floatingPop = 95;
    attractingPower = 90;
    competitionAvoidance = 35;
    accessibility = 92;
    purchasingPower = 96;
    mon = 94; tue = 96; wed = 98; thu = 97; fri = 92; sat = 48; sun = 35;
  } else if (norm.includes("홍대") || norm.includes("신촌") || norm.includes("합정") || norm.includes("연남") || norm.includes("상수")) {
    floatingPop = 98;
    attractingPower = 95;
    competitionAvoidance = 25;
    accessibility = 88;
    purchasingPower = 70;
    mon = 65; tue = 68; wed = 74; thu = 82; fri = 98; sat = 100; sun = 90;
  } else if (norm.includes("성수") || norm.includes("서울숲") || norm.includes("성동")) {
    floatingPop = 88;
    attractingPower = 92;
    competitionAvoidance = 40;
    accessibility = 82;
    purchasingPower = 85;
    mon = 72; tue = 75; wed = 78; thu = 84; fri = 94; sat = 98; sun = 89;
  } else if (norm.includes("여의도")) {
    floatingPop = 85;
    attractingPower = 80;
    competitionAvoidance = 45;
    accessibility = 88;
    purchasingPower = 95;
    mon = 95; tue = 98; wed = 97; thu = 96; fri = 88; sat = 25; sun = 18;
  } else if (norm.includes("종로") || norm.includes("광화문") || norm.includes("을지로") || norm.includes("명동")) {
    floatingPop = 92;
    attractingPower = 88;
    competitionAvoidance = 38;
    accessibility = 95;
    purchasingPower = 88;
    mon = 88; tue = 90; wed = 92; thu = 91; fri = 93; sat = 75; sun = 60;
  } else {
    if (norm) {
      let sum = 0;
      for (let i = 0; i < norm.length; i++) {
        sum += norm.charCodeAt(i);
      }
      floatingPop = 55 + (sum % 35);
      attractingPower = 50 + ((sum >> 1) % 40);
      competitionAvoidance = 40 + ((sum >> 2) % 45);
      accessibility = 60 + ((sum >> 3) % 30);
      purchasingPower = 45 + ((sum >> 4) % 45);

      const patternType = sum % 3;
      if (patternType === 0) {
        mon = 55; tue = 58; wed = 62; thu = 70; fri = 85; sat = 95; sun = 88;
      } else if (patternType === 1) {
        mon = 85; tue = 88; wed = 90; thu = 88; fri = 82; sat = 50; sun = 42;
      } else {
        mon = 72; tue = 74; wed = 76; thu = 78; fri = 82; sat = 80; sun = 70;
      }
    }
  }

  const radarData = [
    { subject: "배후 유동인구", score: floatingPop },
    { subject: "집객 시설 매력도", score: attractingPower },
    { subject: "경쟁 회피 강도", score: competitionAvoidance },
    { subject: "대중교통 접근성", score: accessibility },
    { subject: "구매력 수용 지수", score: purchasingPower }
  ];

  const weeklyData = [
    { name: "월", 지수: mon },
    { name: "화", 지수: tue },
    { name: "수", 지수: wed },
    { name: "목", 지수: thu },
    { name: "금", 지수: fri },
    { name: "토", 지수: sat },
    { name: "일", 지수: sun }
  ];

  return { radarData, weeklyData, floatingPop, attractingPower, competitionAvoidance, accessibility, purchasingPower };
};

interface Answer {
  question: string;
  answer: string;
  detail: string;
}

interface Question {
  id: number;
  label: string;
  field: string;
  questionText: string;
  options: { value: string; label: string }[];
  placeholder: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    label: "비즈니스 유형 및 구체적 위치",
    field: "bizType",
    questionText: "질문 1. 비즈니스 유형 및 구체적 위치 (필수, 주소/지역명 포함)",
    options: [
      { value: "1", label: "1) B2C/온라인 커머스" },
      { value: "2", label: "2) B2B 서비스" },
      { value: "3", label: "3) 오프라인 매장(주소 필수)" },
      { value: "4", label: "4) 플랫폼/콘텐츠" },
      { value: "5", label: "5) 기타" },
    ],
    placeholder: "예: 서울시 마포구 창전동 123-45, 프랜차이즈 카페 가맹점 운영 중"
  },
  {
    id: 2,
    label: "브랜드 차별화 요소",
    field: "usp",
    questionText: "질문 2. 브랜드 차별화 요소",
    options: [
      { value: "1", label: "1) 技術/品質 우위 (기술/품질 우위)" },
      { value: "2", label: "2) 가격 경쟁력" },
      { value: "3", label: "3) 독특한 콘셉트/디자인" },
      { value: "4", label: "4) 서비스/물류 시스템" },
      { value: "5", label: "5) 기타" },
    ],
    placeholder: "타사 대비 우리 브랜드만의 독보적이거나 차별화된 세부 강점을 구체적으로 적어주세요."
  },
  {
    id: 3,
    label: "고객 구매 주기 및 가격대",
    field: "priceRange",
    questionText: "질문 3. 고객 구매 주기 및 가격대",
    options: [
      { value: "1", label: "1) 고관여 / 고단가" },
      { value: "2", label: "2) 중저가 / 회전율 중요" },
      { value: "3", label: "3) 박리다매 / 저가" },
      { value: "4", label: "4) 구독 / 반복결제" },
      { value: "5", label: "5) 기타" },
    ],
    placeholder: "주요 상품의 평균 단가 및 고객의 재구매 유도 주기를 입력해 주세요."
  },
  {
    id: 4,
    label: "핵심 마케팅 장애물",
    field: "painPoint",
    questionText: "질문 4. 핵심 마케팅 장애물",
    options: [
      { value: "1", label: "1) 신규 유입 부족" },
      { value: "2", label: "2) 구매 전환율 저하" },
      { value: "3", label: "3) 재구매/방문 저하" },
      { value: "4", label: "4) 광고 효율(ROAS) 저하" },
      { value: "5", label: "5) 기타" },
    ],
    placeholder: "사업 성장을 저해하는 가장 아쉽고 치명적인 현재의 마케팅 허들을 설명해 주세요."
  },
  {
    id: 5,
    label: "주요 마케팅 채널",
    field: "marketingChannel",
    questionText: "질문 5. 주요 마케팅 채널",
    options: [
      { value: "1", label: "1) 유료 광고(퍼포먼스)" },
      { value: "2", label: "2) 콘텐츠/바이럴" },
      { value: "3", label: "3) CRM(메시징)" },
      { value: "4", label: "4) 오프라인/지역 광고" },
      { value: "5", label: "5) 채널 없음" },
      { value: "6", label: "6) 기타" },
    ],
    placeholder: "현재 운영 중이거나 가장 큰 비중을 두는 채널을 적어주십시오."
  },
  {
    id: 6,
    label: "단기 목표(KPI)",
    field: "kpi",
    questionText: "질문 6. 단기 목표(KPI)",
    options: [
      { value: "1", label: "1) 매출 규모 확대" },
      { value: "2", label: "2) 전환율/방문율 향상" },
      { value: "3", label: "3) 재구매/객단가 상승" },
      { value: "4", label: "4) 비용 효율화" },
      { value: "5", label: "5) 기타" },
    ],
    placeholder: "향후 3개월 이내에 달성하고자 하는 정량적 혹은 정성적 최대 성과 목표를 적어주십시오."
  },
  {
    id: 7,
    label: "월 예산 규모",
    field: "budget",
    questionText: "질문 7. 월 예산 규모",
    options: [
      { value: "1", label: "1) 1,000만원 이상" },
      { value: "2", label: "2) 300~1,000만원" },
      { value: "3", label: "3) 100~300만원" },
      { value: "4", label: "4) 100만원 미만" },
      { value: "5", label: "5) 유동적" },
      { value: "6", label: "6) 기타" },
    ],
    placeholder: "투입 예정이거나 현실적인 마케팅 월간 가용 총 예산 한도를 적어주십시오."
  }
];

interface ChatMessage {
  sender: "advisor" | "user";
  text: string;
  timestamp: string;
}

export default function App() {
  // Landing screen vs Interactive dashboard screen switcher
  const [showLanding, setShowLanding] = useState<boolean>(true);
  
  // Current question step (0 to 6)
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [detailInput, setDetailInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string>("");
  
  // Report state
  const [generatedReport, setGeneratedReport] = useState<string>("");
  const [groundingMetadata, setGroundingMetadata] = useState<any>(null);

  // Chat conversation logs
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Followup inputs & history
  const [followupMessage, setFollowupMessage] = useState<string>("");
  const [isFollowupLoading, setIsFollowupLoading] = useState<boolean>(false);
  const [followupChat, setFollowupChat] = useState<{role: "user"|"advisor", text: string}[]>([]);

  // Commercial Area Comparison States
  const [prevAnalyses, setPrevAnalyses] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("saved_prev_analyses");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Failed to load prevAnalyses", e);
    }
    return ["서울특별시 마포구 월드컵북로 396 (상암동)", "서울특별시 종로구 세종대로 175 (세종문화회관 주차장)"];
  });
  const [comparisonAddress, setComparisonAddress] = useState<string>("강남역");
  const [customComparisonAddress, setCustomComparisonAddress] = useState<string>("");
  const [isComparingCustom, setIsComparingCustom] = useState<boolean>(false);

  // API Key entry and validation states
  const [userApiKey, setUserApiKey] = useState<string>(() => {
    return localStorage.getItem("user_gemini_api_key") || "";
  });
  const [isApiKeyValidated, setIsApiKeyValidated] = useState<boolean>(() => {
    return localStorage.getItem("user_gemini_api_key_validated") === "true";
  });
  const [validationError, setValidationError] = useState<string>("");
  const [isValidatingKey, setIsValidatingKey] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(true);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  // Initialize consultation once dashboard is shown
  const startConsultation = () => {
    setShowLanding(false);
    if (chatHistory.length === 0) {
      setChatHistory([
        {
          sender: "advisor",
          text: "안녕하세요, 30년 경력 마케팅 전략 컨설턴트입니다.\n귀하의 사업에 꼭 맞는 전략을 설계하기 위해 몇 가지 질문을 드리겠습니다.\n먼저, 무엇을 판매하며 현재 어디에 위치해 계신가요? (상권 분석을 위해 지역명/주소를 포함해 주세요)",
          timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  const handleValidateAndStart = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userApiKey.trim()) {
      setValidationError("Gemini API 키를 기입하지 않으셨습니다. 올바른 키를 복사하여 넣어주십시오.");
      return;
    }
    setValidationError("");
    setIsValidatingKey(true);
    try {
      const res = await fetch("/api/validate-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ apiKey: userApiKey.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("user_gemini_api_key", userApiKey.trim());
        localStorage.setItem("user_gemini_api_key_validated", "true");
        setIsApiKeyValidated(true);
        startConsultation();
      } else {
        setValidationError(data.error || "입력하신 API 키의 승인을 받지 못했습니다. 확인 후 재입력바랍니다.");
      }
    } catch (err) {
      console.error(err);
      setValidationError("키 검증 서버와 무선 통신하는 과정에서 장애가 발생했습니다. 잠시 후 시도해 주십시오.");
    } finally {
      setIsValidatingKey(false);
    }
  };

  const handleClearApiKey = () => {
    setUserApiKey("");
    setIsApiKeyValidated(false);
    setValidationError("");
    localStorage.removeItem("user_gemini_api_key");
    localStorage.removeItem("user_gemini_api_key_validated");
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSelectOption = (value: string) => {
    setSelectedOption(value);
  };

  const handleNextStep = async () => {
    const currentQ = QUESTIONS[currentStep];
    const matchOpt = currentQ.options.find(o => o.value === selectedOption);
    
    if (!selectedOption) {
      alert("해당 항목의 객관식 답변을 한 가지 선택해 주십시오.");
      return;
    }

    if (currentStep === 0 && !detailInput.trim()) {
      alert("정교한 실시간 서울 및 수도권/전국 상권 데이터 분석을 위해 구체적인 주소 또는 지역명을 상세 내용란에 반드시 채워 주십시오.");
      return;
    }

    const answerLabel = matchOpt ? matchOpt.label : "기타";
    const newAnswer: Answer = {
      question: currentQ.questionText,
      answer: answerLabel,
      detail: detailInput.trim()
    };

    const nextAnswers = [...answers, newAnswer];
    setAnswers(nextAnswers);

    // Save previous user response to visual chat history
    const userMsg: ChatMessage = {
      sender: "user",
      text: `선택: ${answerLabel}\n${detailInput ? `상세정보: ${detailInput}` : ""}`,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    const nextStep = currentStep + 1;
    
    if (nextStep < 7) {
      const nextQ = QUESTIONS[nextStep];
      const advisorMsg: ChatMessage = {
        sender: "advisor",
        text: `${nextQ.questionText}\n\n옵션을 선택하시고 우측 입력창에 상세 현황이나 추가 고려사항을 적어주세요.`,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, userMsg, advisorMsg]);
      setCurrentStep(nextStep);
      setSelectedOption("");
      setDetailInput("");
    } else {
      // Completed all 7 questions
      const finalSystemMsg: ChatMessage = {
        sender: "advisor",
        text: "모든 필수 비즈니스 로드맵 설계 정보 작성이 완료되었습니다. 실시간 구글 지도 및 상권 검색 모듈을 기동하여, 컨설팅 보고서 생성을 시작합니다. 오른쪽 창을 주목해 주십시오.",
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, userMsg, finalSystemMsg]);
      setCurrentStep(7);
      
      // Auto trigger API
      await generateStrategyReport(nextAnswers);
    }
  };

  const generateStrategyReport = async (finalAnswers: Answer[]) => {
    setIsSubmitting(true);
    setApiError("");
    try {
      const response = await fetch("/api/generate-strategy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-api-key": userApiKey.trim()
        },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data = await response.json();
      if (data.success) {
        setGeneratedReport(data.report);
        setGroundingMetadata(data.groundingMetadata);
        
        // Save analyzed address to prevAnalyses
        const currentAddr = finalAnswers[0]?.detail;
        if (currentAddr) {
          setPrevAnalyses(prev => {
            const cleanAddr = currentAddr.trim();
            const updated = prev.includes(cleanAddr) ? prev : [cleanAddr, ...prev];
            localStorage.setItem("saved_prev_analyses", JSON.stringify(updated));
            return updated;
          });
        }

        setTimeout(() => {
          reportRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      } else {
        setApiError(data.error || "분석 보고서 도출 과정에서 오류가 보고되었습니다.");
      }
    } catch (e) {
      console.error(e);
      setApiError("컨설팅 AI 엔진과의 무선 통신 서버 오류 혹은 분석 엔진 타임아웃이 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupMessage.trim() || isFollowupLoading) return;

    const userText = followupMessage;
    setFollowupChat(prev => [...prev, { role: "user", text: userText }]);
    setFollowupMessage("");
    setIsFollowupLoading(true);

    try {
      const response = await fetch("/api/chat-followup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-api-key": userApiKey.trim()
        },
        body: JSON.stringify({
          message: userText,
          contextAnswers: answers,
          history: followupChat
        })
      });
      const data = await response.json();
      if (data.success) {
        setFollowupChat(prev => [...prev, { role: "advisor", text: data.reply }]);
      } else {
        alert(data.error || "답변을 가져오는 도중 네트워크 에러가 감지되었습니다.");
      }
    } catch (err) {
      console.error(err);
      alert("컨설턴트와의 핫라인 연결에 일시적인 장애가 있습니다.");
    } finally {
      setIsFollowupLoading(false);
    }
  };

  const resetAnalysis = () => {
    if (confirm("분석 세션을 포맷하고 재시작하시겠습니까? 기록 중인 모든 데이터가 삭제됩니다.")) {
      setCurrentStep(0);
      setAnswers([]);
      setSelectedOption("");
      setDetailInput("");
      setGeneratedReport("");
      setGroundingMetadata(null);
      setApiError("");
      setFollowupChat([]);
      setChatHistory([
        {
          sender: "advisor",
          text: "안녕하세요, 30년 경력 마케팅 전략 컨설턴트입니다.\n귀하의 사업에 꼭 맞는 전략을 설계하기 위해 몇 가지 질문을 드리겠습니다.\n먼저, 무엇을 판매하며 현재 어디에 위치해 계신가요? (상권 분석을 위해 지역명/주소를 포함해 주세요)",
          timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  // Render Landing Page Screen
  if (showLanding) {
    return (
      <div className="min-h-screen bg-[#f3f8fd] text-slate-800 font-sans flex flex-col justify-between selection:bg-blue-600/20 selection:text-blue-900">
        
        {/* Landing Nav */}
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md px-6 py-4.5 border-b border-blue-100/90 flex justify-between items-center max-w-7xl w-full mx-auto sm:rounded-b-2xl shadow-[0_4px_30px_rgba(0,73,179,0.03)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0c53d0] text-white font-bold text-xl rounded-xl flex items-center justify-center font-display shadow-lg shadow-blue-600/15">
              S
            </div>
            <div>
              <p className="text-sm font-black tracking-tight text-slate-900">STRATEGY CONSULTANT AI</p>
              <p className="text-[10px] text-[#0c53d0] font-extrabold tracking-wider">30-YEAR EXPERTISE & SPATIAL INTEL</p>
            </div>
          </div>
          <div>
            <span className="text-xs bg-blue-50 text-[#0c53d0] border border-blue-100/70 px-3.5 py-1.5 rounded-full font-sans font-bold">
              Grounding: Active
            </span>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Copy & Interactive Actions */}
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50/80 border border-blue-100 rounded-full text-xs text-[#0c53d0] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#0c53d0] animate-bounce" />
              구글 실시간 서치 & 대한민국 30대 상권 연동 탑재
            </div>

            <div className="space-y-5">
              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-[1.2] text-slate-900">
                당신의 비즈니스를 단 <span className="text-[#0c53d0]">7단계</span>로<br className="hidden md:inline" />
                완벽 해부하는 최정상급 전략서
              </h1>
              <p className="text-slate-600 leading-relaxed text-sm md:text-base max-w-2xl font-medium">
                30년 경력의 시니어 프랜차이즈 경영 고문이자 비즈니스 빅데이터 분석가들의 두뇌를 디지털로 구현했습니다. 
                단순 통계를 넘어 최신 유동인구, 경쟁 구도, 주 단위 마케팅 실행 플랜까지 완벽한 1:1 리포트를 소유하십시오.
              </p>
            </div>

            {/* Quick Strategic Pillars - Perfect match with Medzoon cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              <div className="bg-white p-5 rounded-2xl border border-blue-100/50 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#0c53d0] border border-blue-100 flex items-center justify-center mb-4 font-black text-sm">
                  1
                </div>
                <h3 className="font-extrabold text-sm text-slate-900">실시간 상권 분석</h3>
                <p className="text-slate-500 text-xs mt-2 leading-relaxed font-semibold">
                  주소를 기입하는 순간, 구글 서치 그라운딩이 주변 배후 수요와 경쟁 밀도를 진단합니다.
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-blue-100/50 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#0c53d0] border border-blue-100 flex items-center justify-center mb-4 font-black text-sm">
                  2
                </div>
                <h3 className="font-extrabold text-sm text-slate-900">입지 & 채널 통합</h3>
                <p className="text-slate-500 text-xs mt-2 leading-relaxed font-semibold">
                  온·오프라인의 마케팅 믹스를 설계하여 유동인구를 실수요 전환 고객으로 유도합니다.
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-blue-100/50 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#0c53d0] border border-blue-100 flex items-center justify-center mb-4 font-black text-sm">
                  3
                </div>
                <h3 className="font-extrabold text-sm text-slate-900">주 단위 실행 로드맵</h3>
                <p className="text-slate-500 text-xs mt-2 leading-relaxed font-semibold">
                  추상적 조언이 아닙니다. 향후 1~3개월간 매주 월요일에 즉각 실행 가능한 가이드라인을 제공합니다.
                </p>
              </div>
            </div>

            {/* Gemini API Key Box - Highly structured matching user screenshot */}
            <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-[0_10px_35px_rgba(0,73,179,0.04)] space-y-4 max-w-2xl">
              
              {/* Status Header */}
              <div className="flex items-center gap-2 text-slate-800">
                <div className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                  {isApiKeyValidated 
                    ? "Gemini API 키가 안전하게 등록 및 연동되었습니다!" 
                    : "무료로 시작하세요. Gemini API 키만 있으면 됩니다."}
                </span>
                {isApiKeyValidated && (
                  <button 
                    type="button"
                    onClick={handleClearApiKey}
                    className="ml-auto text-[10px] text-red-600 hover:underline font-bold"
                  >
                    키 삭제
                  </button>
                )}
              </div>

              {/* Form Group */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isApiKeyValidated) {
                    startConsultation();
                  } else {
                    handleValidateAndStart();
                  }
                }} 
                className="flex flex-col sm:flex-row gap-3"
              >
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </span>
                  <input
                    type="password"
                    value={userApiKey}
                    onChange={(e) => {
                      setUserApiKey(e.target.value);
                      setValidationError("");
                    }}
                    disabled={isApiKeyValidated}
                    placeholder={isApiKeyValidated ? "••••••••••••••••••••••••••••••••" : "Gemini API Key 입력"}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0c53d0]/25 focus:border-[#0c53d0] transition-all disabled:bg-emerald-50/20 disabled:border-emerald-100 disabled:text-emerald-800"
                  />
                </div>
                
                {isApiKeyValidated ? (
                  <button
                    type="button"
                    onClick={startConsultation}
                    className="px-6 py-3 bg-[#0c53d0] text-white font-extrabold rounded-xl hover:bg-blue-700 transition active:scale-95 text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/10"
                  >
                    <span>경영진단 시작하기</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isValidatingKey}
                    className="px-6 py-3 bg-[#0c53d0] text-white font-extrabold rounded-xl hover:bg-blue-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed active:scale-95 text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/10 min-w-[110px]"
                  >
                    {isValidatingKey ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>검증 중...</span>
                      </>
                    ) : (
                      <span>시작하기</span>
                    )}
                  </button>
                )}
              </form>

              {/* Validation Error Message */}
              {validationError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-700 font-semibold flex items-start gap-2 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-red-650 flex-shrink-0 mt-0.5" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Accordion Guide Header */}
              <div className="border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsGuideOpen(!isGuideOpen)}
                  className="w-full flex items-center justify-between text-xs sm:text-sm font-extrabold text-slate-800 py-1 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-100 text-[#0c53d0] flex items-center justify-center">
                      <HelpCircle className="w-3.5 h-3.5" />
                    </div>
                    <span>Gemini API Key 발급 가이드</span>
                  </div>
                  <div>
                    {isGuideOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </button>

                {/* Accordion Panel Content */}
                {isGuideOpen && (
                  <div className="mt-4 space-y-4 pl-1 text-[11px] sm:text-xs text-slate-600 leading-relaxed font-semibold">
                    
                    {/* Step 1 */}
                    <div className="flex gap-3">
                      <span className="w-5 h-5 rounded bg-blue-50 border border-blue-100 text-[#0c53d0] flex items-center justify-center text-[10px] font-black flex-shrink-0">
                        1
                      </span>
                      <div className="space-y-1">
                        <p className="font-extrabold text-slate-900 text-xs">Google AI Studio 접속</p>
                        <p className="text-slate-500">
                          아래 링크를 클릭하여 Google AI Studio에 접속하세요.
                        </p>
                        <a 
                          href="https://aistudio.google.com/apikey"
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-[#0c53d0] hover:underline hover:text-blue-700 mt-1 font-bold font-sans"
                        >
                          https://aistudio.google.com/apikey
                          <Sparkles className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex gap-3">
                      <span className="w-5 h-5 rounded bg-blue-50 border border-blue-100 text-[#0c53d0] flex items-center justify-center text-[10px] font-black flex-shrink-0">
                        2
                      </span>
                      <div>
                        <p className="font-extrabold text-slate-900 text-xs">Google 계정으로 로그인</p>
                        <p className="text-slate-500">Gmail 계정으로 로그인하세요. 계정이 없으면 무료로 만들 수 있어요.</p>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex gap-3">
                      <span className="w-5 h-5 rounded bg-blue-50 border border-blue-100 text-[#0c53d0] flex items-center justify-center text-[10px] font-black flex-shrink-0">
                        3
                      </span>
                      <div>
                        <p className="font-extrabold text-slate-900 text-xs">'API 키 만들기' 클릭</p>
                        <p className="text-slate-500">화면에서 'Create API Key' 또는 'API 키 만들기' 버튼을 클릭하세요.</p>
                      </div>
                    </div>

                    {/* Step 4 */}
                    <div className="flex gap-3">
                      <span className="w-5 h-5 rounded bg-blue-50 border border-blue-100 text-[#0c53d0] flex items-center justify-center text-[10px] font-black flex-shrink-0">
                        4
                      </span>
                      <div>
                        <p className="font-extrabold text-slate-900 text-xs">프로젝트 선택 후 생성</p>
                        <p className="text-slate-500 font-sans leading-relaxed">
                          기본 프로젝트를 선택하고 'Create API key in existing project'를 클릭하세요.
                        </p>
                      </div>
                    </div>

                    {/* Step 5 */}
                    <div className="flex gap-3">
                      <span className="w-5 h-5 rounded bg-blue-50 border border-blue-100 text-[#0c53d0] flex items-center justify-center text-[10px] font-black flex-shrink-0">
                        5
                      </span>
                      <div>
                        <p className="font-extrabold text-slate-900 text-xs">API 키 복사</p>
                        <p className="text-slate-500 font-sans">생성된 API 키(AIza로 시작)를 복사하세요. 이 키를 입력창에 붙여넣기하면 됩니다!</p>
                      </div>
                    </div>

                    {/* Footer Link Button */}
                    <div className="pt-2">
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noreferrer noopener"
                        className="w-full py-2.5 bg-blue-50/50 hover:bg-blue-50 hover:text-blue-800 transition rounded-xl text-xs text-[#0c53d0] font-black flex items-center justify-center gap-1.5 border border-blue-100/60 shadow-[0_2px_10px_rgba(0,73,179,0.01)]"
                      >
                        🔑 API 키 발급 페이지로 이동
                      </a>
                    </div>

                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Right Visual Dashboard Mockup (Designed closely with high-end Medzoon blue curved look & feel) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0c53d0] to-[#0a4fc4] rounded-3xl p-7 shadow-2xl relative overflow-hidden text-white border-4 border-white/50">
            <div className="absolute -top-10 -right-10 w-44 h-44 bg-white/10 rounded-full blur-2xl"></div>
            
            <div className="flex items-center justify-between border-b border-white/20 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-white/40"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-white/40"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-white/40"></div>
              </div>
              <span className="text-[10px] font-mono text-blue-100 tracking-wider font-extrabold uppercase">LIVE CONSULTING CORE v1.0</span>
            </div>

            {/* Simulated Live Audit Screen */}
            <div className="space-y-4 text-slate-800">
              <div className="p-4 bg-white/95 rounded-2xl border border-blue-200/50 text-xs space-y-2 shadow-md">
                <span className="text-[#0c53d0] font-black tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                  [시스템 자동 분석 영역]
                </span>
                <p className="text-slate-700 font-sans leading-relaxed font-bold">
                  &gt; 마포구 공덕역 일대 배달 전문점 수요 및 저녁 직장인 밀집도 추적 중...
                </p>
                <p className="text-slate-400 font-sans text-[10px] font-bold">&gt; 경쟁사 배리어 및 역세거 최고 인입 지점 분석 완료</p>
              </div>

              <div className="p-4 bg-white/90 rounded-2xl space-y-3.5 shadow-md border border-blue-100/50">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#0c53d0]" />
                  <span className="font-extrabold text-xs text-[#0c53d0]">30년 마케팅 고문의 통찰 진단서 예시</span>
                </div>
                <div className="space-y-2 opacity-80">
                  <div className="h-2.5 bg-slate-300 rounded-full w-11/12 animate-pulse"></div>
                  <div className="h-2.5 bg-slate-300 rounded-full w-full"></div>
                  <div className="h-2.5 bg-slate-300 rounded-full w-4/5 animate-pulse"></div>
                  <div className="h-2.5 bg-slate-300 rounded-full w-3/4"></div>
                </div>
              </div>

              {/* Step indicator preview */}
              <div className="border border-white/15 bg-white/10 backdrop-blur-md p-4 rounded-2xl space-y-2.5 text-white">
                <div className="flex justify-between text-[10px] font-extrabold text-blue-100 tracking-wider">
                  <span>프로파일링 진행</span>
                  <span className="text-amber-300">잠재 고객 타겟 정합도</span>
                </div>
                <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-400 h-2 rounded-full" style={{ width: "85%" }}></div>
                </div>
              </div>

              <div className="text-center pt-3">
                <button 
                  onClick={startConsultation}
                  className="text-xs text-white bg-white/15 hover:bg-white/25 border border-white/20 px-4 py-2 rounded-full font-bold transition flex items-center justify-center gap-1.5 mx-auto shadow-sm"
                >
                  더 자세히 진행하기 <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

        </main>

        {/* Footer */}
        <footer className="border-t border-blue-100/80 bg-white py-6 text-center text-slate-500 text-xs max-w-7xl w-full mx-auto sm:rounded-t-2xl shadow-[0_-4px_30px_rgba(0,73,179,0.02)]">
          <p className="font-bold">© 2026 Senior Strategy Partners. Built with real spatial intelligence frameworks.</p>
        </footer>

      </div>
    );
  }

  // Render main consulting & strategic report workspace screen (With unified blue/white tone & manner)
  return (
    <div className="flex flex-col min-h-screen bg-[#f3f8fd] text-slate-900 font-sans antialiased">
      
      {/* Premium Dashboard Header - Unified styles with Medzoon navbar */}
      <header className="sticky top-0 z-50 flex flex-col md:flex-row items-center justify-between px-6 py-4 bg-white border-b border-blue-100 shadow-[0_2px_20px_rgba(0,73,179,0.03)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0c53d0] rounded-xl flex items-center justify-center text-white font-black text-xl font-display shadow-lg shadow-blue-600/15">
            S
          </div>
          <div>
            <h1 className="text-base font-black leading-none tracking-tight text-slate-900">
              STRATEGY CONSULTANT AI
            </h1>
            <p className="text-[9px] text-[#0c53d0] font-black uppercase tracking-widest mt-1.5">
              30-YEAR SENIOR STRATEGY & REAL-TIME GROUNDING INTELLIGENCE
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 md:mt-0">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider">Session Stream</span>
            <span className={`text-xs font-black ${currentStep < 7 ? "text-blue-600 animate-pulse" : "text-[#0c53d0]"}`}>
              {currentStep < 7 ? `실시간 컨설팅 수집 단계 (${currentStep + 1}/7)` : "종합 경영 보고서 산출 완료"}
            </span>
          </div>
          <div className="hidden sm:block w-px h-8 bg-blue-100"></div>
          
          <div className="flex gap-2.5">
            <button
              onClick={() => setShowLanding(true)}
              className="px-4 py-2 border border-blue-100 text-blue-600 hover:bg-blue-50 text-xs font-bold rounded-xl transition-all duration-200"
            >
              홈 화면 가기
            </button>
            <button 
              id="btn-restart-analysis"
              onClick={resetAnalysis}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#0c53d0] hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-blue-600/10"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              진단 재설정
            </button>
          </div>
        </div>
      </header>

      {/* Main Consulting Workspace Layout */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        
        {/* Left Interactive Chat Room (5cols) */}
        <section 
          id="section-consult-flow"
          className="lg:col-span-5 flex flex-col border-r border-blue-100 bg-white"
          style={{ height: "calc(100vh - 73px)" }}
        >
          {/* Header indicator inside chat */}
          <div className="px-6 py-4.5 bg-[#fbfdff] border-b border-blue-50 flex justify-between items-center">
            <span className="text-xs font-extrabold text-[#0c53d0] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#0c53d0]" />
              1:1 밀착 마케팅 프로파일 진단
            </span>
            <span className="text-[10px] font-mono font-bold text-[#0c53d0] bg-blue-50 border border-blue-100/50 px-2.5 py-1 rounded-full">
              {currentStep < 7 ? `STEP ${currentStep + 1} / 7` : "COMPLETE"}
            </span>
          </div>

          {/* Messages History (Auto Scroll) */}
          <div 
            ref={chatContainerRef}
            className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#f8fafc]/50"
          >
            {chatHistory.map((msg, idx) => (
              <div 
                key={idx}
                className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {msg.sender === "advisor" && (
                  <div className="w-8 h-8 rounded-full bg-[#0c53d0] flex-shrink-0 flex items-center justify-center text-white text-[10px] font-black relative shadow-md">
                    PRO
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                  </div>
                )}
                
                <div className="flex flex-col">
                  <div 
                    className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.sender === "user" 
                        ? "bg-[#0c53d0] text-white rounded-tr-none shadow-md"
                        : "bg-white text-slate-800 rounded-tl-none border border-blue-100 shadow-[0_4px_15px_rgba(0,73,179,0.01)]"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className={`text-[9px] text-slate-400 mt-1 ${msg.sender === "user" ? "text-right" : ""}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isSubmitting && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-[#0c53d0] flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold animate-spin">
                  PRO
                </div>
                <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-blue-100 shadow-sm flex items-center gap-3">
                  <div className="flex space-x-1">
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-70"></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></span>
                  </div>
                  <span className="text-xs text-[#0c53d0] font-black">30개 마케팅 결합 분석 모델 연산 중...</span>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Question Inputs Panel */}
          {currentStep < 7 ? (
            <div className="p-4 border-t border-blue-100 bg-white shadow-xl">
              
              {/* Context Question guidance banner */}
              <div className="mb-3">
                <div className="flex justify-between items-center mb-2.5">
                  <span className="text-[10px] font-extrabold text-[#0c53d0] tracking-wider uppercase">
                    {QUESTIONS[currentStep].label} (선택 및 아래 명시)
                  </span>
                  <span className="text-xs font-black text-slate-900 border-b border-blue-100 pb-0.5">
                    질문 {currentStep + 1} / 7
                  </span>
                </div>
                
                {/* Visual Option Choice Matrix - Styled exactly like the rounded check list on Medzoon design */}
                <div className="grid grid-cols-1 gap-1.5 max-h-[185px] overflow-y-auto pb-1 pr-1">
                  {QUESTIONS[currentStep].options.map((opt) => (
                    <button
                      key={opt.value}
                      id={`opt-${currentStep}-${opt.value}`}
                      onClick={() => handleSelectOption(opt.value)}
                      className={`w-full p-3.5 text-left text-xs rounded-xl border transition-all duration-200 flex justify-between items-center ${
                        selectedOption === opt.value
                          ? "border-[#0c53d0] bg-blue-50/50 font-bold text-[#0c53d0] ring-1 ring-[#0c53d0] shadow-sm"
                          : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/10 text-slate-700 bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${selectedOption === opt.value ? "bg-[#0c53d0]" : "bg-slate-300"}`}></span>
                        {opt.label}
                      </span>
                      {selectedOption === opt.value && (
                        <CheckCircle2 className="w-4.5 h-4.5 text-[#0c53d0]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Secondary text-area input data details */}
              <div className="space-y-2 mt-3 pt-3 border-t border-blue-50">
                <label className="block text-[10px] font-extrabold text-blue-500 uppercase tracking-widest text-left">
                  {currentStep === 0 
                    ? "★ 상권 실시간 기동을 위해 주소/지역명을 꼭 적어주세요 (예: 공덕역 먹자골목, 한식 배달전문)" 
                    : "보다 정확한 맞춤 솔루션을 위한 부연사항 기술 (기타 직접작성)"}
                </label>
                
                <div className="relative">
                  <textarea
                    id="input-detail-text"
                    rows={2}
                    value={detailInput}
                    onChange={(e) => setDetailInput(e.target.value)}
                    placeholder={QUESTIONS[currentStep].placeholder}
                    className="w-full p-3.5 pr-14 border border-slate-300 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-[#0c53d0] focus:border-[#fc53d0] bg-slate-50 text-xs font-sans leading-normal font-medium shadow-inner"
                  />
                  
                  <button
                    id="btn-next-step"
                    onClick={handleNextStep}
                    className="absolute right-3.5 bottom-3.5 w-9 h-9 bg-[#0c53d0] hover:bg-blue-700 text-white rounded-lg flex items-center justify-center transition-all duration-200 shadow-md cursor-pointer active:scale-90"
                    title="다음 단계 질문 전송"
                  >
                    <Send className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

            </div>
          ) : (
            /* Consultation complete lock screen widget */
            <div className="p-6 border-t border-blue-100 bg-[#0c53d0] text-white flex flex-col gap-3.5 m-4 rounded-3xl shadow-xl border border-white/10">
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-white" />
                <span className="text-sm font-extrabold tracking-tight">전 시나리오 프로파일 설계 완료</span>
              </div>
              
              <p className="text-xs text-blue-100 leading-normal font-medium">
                제공해 주신 비즈니스 핵심 지표들을 수집하였으며, 우측 대시보드 화면상에 30년 정합 마케팅 컨설팅 리포트를 출력했습니다.
              </p>

              <button
                id="btn-restart-from-end"
                onClick={resetAnalysis}
                className="w-full mt-2 p-3.5 bg-white text-[#0c53d0] hover:bg-blue-50 text-xs font-bold rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                질문 리셋하고 분석 세션 초기화
              </button>
            </div>
          )}
        </section>

        {/* Right Dashboard Window: Strategy Output Display (7cols) */}
        <section 
          id="section-analysis-preview"
          className="lg:col-span-7 bg-[#f3f8fd] p-6 flex flex-col gap-6 overflow-y-auto"
          style={{ height: "calc(100vh - 73px)" }}
        >
          {/* Analysis Roadmap Status visual timeline tracker */}
          <div className="bg-white p-5 rounded-2xl border border-blue-50 shadow-[0_4px_20px_rgba(0,73,179,0.02)]">
            <h3 className="text-xs font-black text-[#0c53d0] uppercase tracking-widest mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0c53d0]" />
              Interactive Analysis Progress
            </h3>
            
            <div className="flex items-center justify-between relative px-2.5">
              <div className="absolute top-1/2 left-0 w-full h-[2px] bg-slate-100 -translate-y-1/2 z-0"></div>
              {QUESTIONS.map((q, idx) => {
                const isActive = currentStep === idx;
                const isCompleted = currentStep > idx;
                return (
                  <div key={q.id} className="relative z-10 flex flex-col items-center">
                    <div 
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition-all duration-300 ${
                        isActive 
                          ? "bg-[#0c53d0] text-white scale-110 ring-4 ring-blue-50 shadow-md" 
                          : isCompleted 
                            ? "bg-slate-900 text-white" 
                            : "bg-white border-2 border-slate-200 text-slate-300"
                      }`}
                    >
                      {idx + 1}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between mt-3 text-[9px] font-black text-slate-400 tracking-wider px-1">
              <span>TYPE</span>
              <span>USP</span>
              <span>PRICE</span>
              <span>PAIN</span>
              <span>CHAN</span>
              <span>KPI</span>
              <span>BUDG</span>
            </div>
          </div>

          {/* Real-time Google grounding banner indicator */}
          <div className="bg-[#0c53d0] text-white p-4.5 rounded-2xl flex items-start gap-3.5 shadow-lg shadow-blue-600/10 border border-white/10">
            <div className="p-2.5 bg-white/15 rounded-xl">
              <Cpu className="w-4 h-4 text-white animate-pulse-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping"></span>
                <span className="text-[10px] font-black tracking-widest uppercase text-white">
                  Google Search Grounding: Connected
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-blue-100 mt-1 font-semibold">
                작성 시 실제 주변 상권 정보 크롤링을 수행하여 [시스템 자동 분석] 가이드라인을 극단적으로 정교화합니다.
              </p>
            </div>
          </div>

          {/* Strategy Report Canvas Card */}
          <div 
            ref={reportRef}
            className="flex-1 min-h-[400px] flex flex-col"
          >
            {apiError ? (
              /* High priority diagnostic error state card */
              <div className="flex-1 bg-white border border-rose-200 rounded-2xl flex flex-col items-center justify-center text-center p-8 shadow-md">
                <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="w-7 h-7" />
                </div>
                <h4 className="text-slate-900 font-black mb-1 w-full text-base">분석 전략 보고서 출력 실패</h4>
                <p className="text-xs text-rose-600 max-w-sm leading-relaxed mb-6 font-semibold">
                  {apiError}
                </p>
                <button 
                  onClick={() => generateStrategyReport(answers)}
                  className="px-6 py-3 bg-[#0c53d0] hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  보고서 출력 프로세스 재도전
                </button>
              </div>
            ) : isSubmitting ? (
              /* Actively Generating Report visual loader with live checkpoints */
              <div className="flex-1 bg-white border border-blue-100 rounded-2xl flex flex-col items-center justify-center text-center p-8 shadow-[0_10px_35px_rgba(0,73,179,0.03)] border border-blue-100">
                <div className="w-16 h-16 bg-[#0c53d0] text-white rounded-full flex items-center justify-center mb-4 relative shadow-lg shadow-blue-500/10">
                  <RefreshCw className="w-7 h-7 animate-spin text-white" />
                  <div className="absolute inset-0 border-4 border-blue-50 rounded-full animate-ping opacity-20"></div>
                </div>
                <h4 className="text-slate-950 font-black mb-1 text-base">시니어전략 데이터 바인딩 연산 중</h4>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed mb-6 font-semibold">
                  수집된 7가지 지표 현황을 한국 마케팅 도메인 데이터와 결합하고 기술된 지역명의 주변 지하철/포스트 상권지표를 로딩하고 있습니다.
                </p>

                {/* Simulated live progress checkpoints */}
                <div className="w-full max-w-sm space-y-3.5 text-left border-t border-blue-50 pt-5 text-xs text-slate-600 font-semibold">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="text-[#0c53d0] font-mono font-bold">STEP 1</span>
                    <span className="font-extrabold text-slate-800">비즈니스 프로파일 팩터 구조화 성공</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-2.5 h-2.5 bg-emerald-100 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    </div>
                    <span className="text-[#0c53d0] font-mono font-bold">STEP 2</span>
                    <span className="font-extrabold text-slate-800">Google Grounding을 활용한 타겟 구역 크롤링...</span>
                  </div>
                  <div className="flex items-center gap-3 animate-pulse">
                    <div className="w-2.5 h-2.5 bg-amber-500 rounded-full"></div>
                    <span className="text-[#0c53d0] font-mono font-bold">STEP 3</span>
                    <span className="font-extrabold text-slate-800">30년 경력의 마케팅 믹스 추론 및 주별 로드맵 전개 중...</span>
                  </div>
                  <div className="flex items-center gap-3 opacity-40">
                    <div className="w-2.5 h-2.5 bg-slate-300 rounded-full"></div>
                    <span className="text-slate-400 font-mono font-bold">STEP 4</span>
                    <span className="text-slate-500">[Executive Summary] 및 최종 산출물 기안 바인딩</span>
                  </div>
                </div>

                <div className="w-full max-w-xs bg-blue-50 rounded-full h-2 mt-8 overflow-hidden">
                  <div className="bg-[#0c53d0] h-2 rounded-full animate-pulse" style={{ width: "75%" }}></div>
                </div>
                <span className="text-[9px] uppercase tracking-widest font-black text-[#0c53d0] mt-2.5 font-mono">
                  GENERATING SYSTEM REPORT WITHOUT FAULT (10~25s)
                </span>
              </div>
            ) : !generatedReport ? (
              /* Waiting state placeholder dashboard */
              <div className="flex-1 bg-white border-2 border-dashed border-blue-200 rounded-2xl flex flex-col items-center justify-center text-center p-10 shadow-[0_10px_35px_rgba(0,73,179,0.02)]">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-7 h-7 text-[#0c53d0]" />
                </div>
                <h4 className="text-slate-900 font-black mb-1.5 text-base">보고서 작성 대기</h4>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed mb-4 font-semibold">
                  왼쪽 창의 대화형 프로필에 정성껏 답변을 축적해 주십시오. 7개 핵심 문답이 채워지는 즉시 <strong className="text-[#0c53d0]">30년 연륜의 극비 시장 분석 및 입지 전략서</strong>가 자동 발행됩니다.
                </p>

                {/* Simulated placeholders for design density */}
                <div className="w-full max-w-md space-y-2 mt-4 opacity-15">
                  <div className="h-3 bg-blue-400 rounded-full w-5/6"></div>
                  <div className="h-3 bg-blue-400 rounded-full w-full"></div>
                  <div className="h-3 bg-blue-400 rounded-full w-11/12"></div>
                </div>
              </div>
            ) : (
              /* Elite Premium-styled Visual Report Panel - Unified styling matching Medzoon detail tables layout */
              <div className="bg-white p-6 sm:p-9 rounded-3xl border border-blue-100 shadow-[0_15px_45px_rgba(0,73,179,0.03)] flex flex-col space-y-6">
                
                {/* Gold accent metal frame report header */}
                <div className="flex flex-col md:flex-row justify-between items-start border-b border-blue-50 pb-5 gap-3">
                  <div>
                    <span className="px-3 py-1 bg-blue-50 text-[9px] uppercase tracking-wider font-black text-[#0c53d0] rounded-full border border-blue-100">
                      EXCLUSIVE PRIVATE HIGH OFFICE REPORT
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black mt-3 text-slate-900 tracking-tight">
                      경영 정밀 정밀분석 및 시장 돌파 로드맵
                    </h2>
                  </div>
                  <div className="text-left md:text-right">
                    <span className="text-[9px] text-[#0c53d0] block uppercase font-mono font-bold">Report Auth Timestamp</span>
                    <span className="text-xs font-black text-slate-700 font-mono">
                      {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                    </span>
                  </div>
                </div>

                {/* Spatial Grounding Source Block if search was performed */}
                {groundingMetadata && groundingMetadata.webSearchQueries && (
                  <div className="bg-blue-50/50 text-[#0c53d0] p-4.5 rounded-2xl border border-blue-100/60 text-xs flex items-center gap-3">
                    <Search className="w-5 h-5 text-[#0c53d0] flex-shrink-0" />
                    <div>
                      <span className="font-extrabold block text-slate-900">지역 상권 구글 라이브 트렌드 크롤링 연동</span>
                      <span className="opacity-90 text-[11px] font-semibold block mt-0.5 text-[#0c53d0]">
                        검색 질의어: "{groundingMetadata.webSearchQueries.join('", "')}" 데이터를 믹싱하여 정밀 분석을 전개하였습니다.
                      </span>
                    </div>
                  </div>
                )}

                {/* 1:1 Business Profiling Summary Widget */}
                {answers && answers.length > 0 && (
                  <div className="bg-gradient-to-r from-blue-50/50 to-white hover:from-blue-50 hover:to-blue-50/10 transition-all duration-300 p-5 rounded-2xl border border-blue-100/70 shadow-[0_4px_25px_rgba(0,73,179,0.01)]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0c53d0]/90 border border-blue-100 flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-[#0c53d0]" />
                      </div>
                      <h3 className="text-sm font-black text-slate-900 tracking-tight">📋 수집 바인딩: 비즈니스 프로파일 요약 (Business Profile Summary)</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {/* Card 1: Biz Type & Location */}
                      <div className="bg-white p-4 rounded-xl border border-blue-100/40 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                            <Briefcase className="w-3.5 h-3.5 text-[#0c53d0]" />
                            비즈니스 유형 & 주소지
                          </div>
                          <p className="text-xs font-black text-slate-800 mt-2 leading-tight">{answers[0]?.answer || "미입력"}</p>
                          {answers[0]?.detail && (
                            <p className="text-[10px] text-slate-500 mt-1.5 font-bold line-clamp-2 leading-relaxed bg-[#f8fafc] p-2 rounded-lg border border-slate-100">{answers[0]?.detail}</p>
                          )}
                        </div>
                      </div>

                      {/* Card 2: Brand USP */}
                      <div className="bg-white p-4 rounded-xl border border-blue-100/40 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                            <Award className="w-3.5 h-3.5 text-[#0c53d0]" />
                            차별화 핵심 강점 (USP)
                          </div>
                          <p className="text-xs font-black text-slate-800 mt-2 leading-tight">{answers[1]?.answer || "미입력"}</p>
                          {answers[1]?.detail && (
                            <p className="text-[10px] text-slate-500 mt-1.5 font-bold line-clamp-2 leading-relaxed bg-[#f8fafc] p-2 rounded-lg border border-slate-100">{answers[1]?.detail}</p>
                          )}
                        </div>
                      </div>

                      {/* Card 3: Price & Re-purchase cycle */}
                      <div className="bg-white p-4 rounded-xl border border-blue-100/40 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                            <Layers className="w-3.5 h-3.5 text-[#0c53d0]" />
                            단가 구성 및 구매 주기
                          </div>
                          <p className="text-xs font-black text-slate-800 mt-2 leading-tight">{answers[2]?.answer || "미입력"}</p>
                          {answers[2]?.detail && (
                            <p className="text-[10px] text-slate-500 mt-1.5 font-bold line-clamp-2 leading-relaxed bg-[#f8fafc] p-2 rounded-lg border border-slate-100">{answers[2]?.detail}</p>
                          )}
                        </div>
                      </div>

                      {/* Card 4: Marketing Painpoint */}
                      <div className="bg-white p-4 rounded-xl border border-blue-100/40 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                            <AlertCircle className="w-3.5 h-3.5 text-[#0c53d0]" />
                            가장 아쉬운 돌파 허들
                          </div>
                          <p className="text-xs font-black text-slate-800 mt-2 leading-tight">{answers[3]?.answer || "미입력"}</p>
                          {answers[3]?.detail && (
                            <p className="text-[10px] text-slate-500 mt-1.5 font-bold line-clamp-2 leading-relaxed bg-[#f8fafc] p-2 rounded-lg border border-slate-100">{answers[3]?.detail}</p>
                          )}
                        </div>
                      </div>

                      {/* Card 5: Marketing Channels & Target KPI */}
                      <div className="bg-white p-4 rounded-xl border border-blue-100/40 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                            <TrendingUp className="w-3.5 h-3.5 text-[#0c53d0]" />
                            주요 채널 및 지향 KPI
                          </div>
                          <p className="text-xs font-black text-slate-800 mt-2 leading-tight">
                            {answers[4]?.answer && answers[5]?.answer ? `${answers[4]?.answer.replace(/\d+\)\s*/, '')} → ${answers[5]?.answer.replace(/\d+\)\s*/, '')}` : "미입력"}
                          </p>
                          {(answers[4]?.detail || answers[5]?.detail) && (
                            <p className="text-[10px] text-slate-500 mt-1.5 font-bold line-clamp-2 leading-relaxed bg-[#f8fafc] p-2 rounded-lg border border-slate-100">
                              {answers[4]?.detail || answers[5]?.detail}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card 6: Marketing Budget */}
                      <div className="bg-white p-4 rounded-xl border border-blue-100/40 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                            <DollarSign className="w-3.5 h-3.5 text-[#0c53d0]" />
                            월 마케팅 집행 예산
                          </div>
                          <p className="text-xs font-black text-slate-800 mt-2 leading-tight">{answers[6]?.answer || "미입력"}</p>
                          {answers[6]?.detail && (
                            <p className="text-[10px] text-slate-500 mt-1.5 font-bold line-clamp-2 leading-relaxed bg-[#f8fafc] p-2 rounded-lg border border-slate-100">{answers[6]?.detail}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Real-time Location Map Widget */}
                {answers[0]?.detail && (
                  <div className="bg-white rounded-2xl border border-blue-100 overflow-hidden shadow-[0_4px_25px_rgba(0,73,179,0.02)]">
                    <div className="px-5 py-4 bg-gradient-to-r from-blue-50/60 to-white border-b border-blue-100/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0c53d0] border border-blue-100 flex items-center justify-center">
                          <MapPin className="w-4 h-4 text-[#0c53d0]" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-900 leading-tight">📍 실시간 분석 대상지 입지 지도 (Spatial Map)</h4>
                          <p className="text-[10px] text-slate-500 font-bold mt-0.5">{answers[0]?.detail}</p>
                        </div>
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-[9px] text-emerald-700 font-extrabold shadow-sm">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                          실시간 수신 상태
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 border border-blue-100 rounded-full text-[9px] text-[#0c53d0] font-extrabold shadow-sm">
                          반경 500m
                        </span>
                      </div>
                    </div>
                    <div className="relative w-full h-[320px] bg-slate-50 border-b border-blue-50">
                      <iframe
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(answers[0].detail)}&t=&z=15&ie=UTF8&iwloc=&output=embed&hl=ko`}
                        className="absolute inset-0 w-full h-full border-0"
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        title="분석 대상지 실시간 상권 지도"
                      ></iframe>
                    </div>
                    <div className="p-3.5 bg-blue-50/20 text-[10px] text-slate-500 flex justify-between items-center font-bold">
                      <span className="flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-[#0c53d0]" />
                        지도상의 핀(Pin)을 기준으로 주변 배후 유동 인구 및 집객 시설 필터링이 가동됩니다.
                      </span>
                      <span className="text-slate-400 font-mono hidden sm:inline">ZOOM LEVEL: 15 / SCALE: AUTO</span>
                    </div>
                  </div>
                )}

                {/* 상권 다차원 분석 및 유동 인구 분석 차트 위젯 (Recharts) */}
                {answers[0]?.detail && (
                  (() => {
                    const { radarData, weeklyData, floatingPop, attractingPower, competitionAvoidance, accessibility, purchasingPower } = getCommercialData(answers[0].detail);
                    return (
                      <div className="bg-white rounded-2xl border border-blue-100 overflow-hidden shadow-[0_4px_25px_rgba(0,73,179,0.02)] p-5 space-y-5">
                        <div className="flex items-center justify-between border-b border-blue-100/60 pb-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0c53d0] border border-blue-100 flex items-center justify-center">
                              <TrendingUp className="w-4 h-4 text-[#0c53d0]" />
                            </div>
                            <div>
                              <h4 className="text-sm font-black text-slate-900 leading-tight">📊 입지 배후 분석 및 잠재 경쟁 지수 (Commercial Area Radar & Traffic)</h4>
                              <p className="text-[10px] text-slate-500 font-bold mt-0.5">입지 데이터 속성 분석을 통한 세부 상권 스코어링</p>
                            </div>
                          </div>
                          <span className="text-[10px] bg-blue-50 border border-blue-100 text-[#0c53d0] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                            Drizzle Core v1.2
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Radar Chart Column */}
                          <div className="flex flex-col justify-between border border-slate-100 p-4.5 rounded-xl bg-slate-50/40">
                            <div>
                              <span className="text-[10px] font-black text-[#0c53d0] bg-blue-50/80 px-2.5 py-1 rounded-md">
                                다차원 상권 성향 진단
                              </span>
                              <h5 className="text-xs font-black text-slate-800 mt-2.5 mb-1.5 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-[#0c53d0] rounded-full"></span>
                                상권 입지 5대 지표 (Radar Index)
                              </h5>
                              <p className="text-[10px] text-slate-400 font-semibold leading-relaxed mb-4">
                                해당 주소지의 배후 유동성과 집객 시설 흡수도, 경쟁 밀집도를 종합 연산한 레이더 지표입니다.
                              </p>
                            </div>

                            <div className="w-full h-[240px] flex items-center justify-center">
                              <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                                  <PolarGrid stroke="#e2e8f0" />
                                  <PolarAngleAxis 
                                    dataKey="subject" 
                                    tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }} 
                                  />
                                  <PolarRadiusAxis 
                                    angle={30} 
                                    domain={[0, 100]} 
                                    tick={{ fill: '#94a3b8', fontSize: 8 }}
                                  />
                                  <Radar 
                                    name="상권 지수" 
                                    dataKey="score" 
                                    stroke="#0c53d0" 
                                    fill="#0c53d0" 
                                    fillOpacity={0.2} 
                                  />
                                </RadarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>

                          {/* Bar Chart Column */}
                          <div className="flex flex-col justify-between border border-slate-100 p-4.5 rounded-xl bg-slate-50/40">
                            <div>
                              <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                                요일 기반 트래픽 곡선
                              </span>
                              <h5 className="text-xs font-black text-slate-800 mt-2.5 mb-1.5 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                요일별 유동 인구 가중치 (Weekly Weight)
                              </h5>
                              <p className="text-[10px] text-slate-400 font-semibold leading-relaxed mb-4">
                                해당 주소지 유형에 매핑된 요일별 트래픽 가중치 분포 예측선입니다. Mon-Fri 및 Weekend 비율이 대조됩니다.
                              </p>
                            </div>

                            <div className="w-full h-[240px] flex items-center justify-center">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                  <XAxis 
                                    dataKey="name" 
                                    tickLine={false} 
                                    axisLine={false}
                                    tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }} 
                                  />
                                  <YAxis 
                                    tickLine={false} 
                                    axisLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 9 }}
                                    domain={[0, 100]}
                                  />
                                  <Tooltip 
                                    cursor={{ fill: 'rgba(12, 83, 208, 0.04)' }}
                                    contentStyle={{ background: '#0f172a', borderRadius: '8px', border: 'none', padding: '8px 12px' }}
                                    labelStyle={{ color: '#94a3b8', fontSize: '9px', fontWeight: 800 }}
                                    itemStyle={{ color: '#38bdf8', fontSize: '11px', fontWeight: 900 }}
                                  />
                                  <Bar 
                                    dataKey="지수" 
                                    fill="#0c53d0" 
                                    radius={[4, 4, 0, 0]}
                                  />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </div>

                        {/* Summary metric indicators badges */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                          <div className="border border-slate-100 p-3 rounded-lg text-center bg-white">
                            <span className="block text-[8px] text-slate-400 font-black uppercase tracking-wider">배후 인구</span>
                            <span className="text-sm font-black text-slate-800">{floatingPop} / 100</span>
                          </div>
                          <div className="border border-slate-100 p-3 rounded-lg text-center bg-white">
                            <span className="block text-[8px] text-slate-400 font-black uppercase tracking-wider">집객 매력</span>
                            <span className="text-sm font-black text-slate-800">{attractingPower} / 100</span>
                          </div>
                          <div className="border border-slate-100 p-3 rounded-lg text-center bg-white">
                            <span className="block text-[8px] text-slate-400 font-black uppercase tracking-wider">경쟁 회피</span>
                            <span className="text-sm font-black text-slate-800">{competitionAvoidance} / 100</span>
                          </div>
                          <div className="border border-slate-100 p-3 rounded-lg text-center bg-white">
                            <span className="block text-[8px] text-slate-400 font-black uppercase tracking-wider">자체 접근성</span>
                            <span className="text-sm font-black text-slate-800">{accessibility} / 100</span>
                          </div>
                          <div className="border border-slate-100 p-3 rounded-lg text-center bg-white col-span-2 sm:col-span-1">
                            <span className="block text-[8px] text-slate-400 font-black uppercase tracking-wider">구매력 수용</span>
                            <span className="text-sm font-black text-slate-800">{purchasingPower} / 100</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                )}

                {/* 상권 다차원 비교 진단 위젯 (상권 비교 모드) */}
                {answers[0]?.detail && (
                  (() => {
                    const currentAddr = answers[0]?.detail || "";
                    const currentData = getCommercialData(currentAddr);
                    
                    const compAddr = isComparingCustom 
                      ? (customComparisonAddress || "강남역") 
                      : comparisonAddress;
                    const compData = getCommercialData(compAddr);
                    
                    // Create formatted overlay data for Radar map
                    const comparisonRadarData = [
                      {
                        subject: "배후 유동인구",
                        "현재 상권": currentData.floatingPop,
                        "대조 상권": compData.floatingPop,
                      },
                      {
                        subject: "집객시설 매력",
                        "현재 상권": currentData.attractingPower,
                        "대조 상권": compData.attractingPower,
                      },
                      {
                        subject: "경쟁 회피강도",
                        "현재 상권": currentData.competitionAvoidance,
                        "대조 상권": compData.competitionAvoidance,
                      },
                      {
                        subject: "대중교통 접근",
                        "현재 상권": currentData.accessibility,
                        "대조 상권": compData.accessibility,
                      },
                      {
                        subject: "구매력 수용",
                        "현재 상권": currentData.purchasingPower,
                        "대조 상권": compData.purchasingPower,
                      }
                    ];

                    const PRESET_COMPARATIVE_AREAS = [
                      { label: "📍 강남역 핵심 복합 상권", value: "강남역" },
                      { label: "📍 홍대입구 대학가 청년 상권", value: "홍대" },
                      { label: "📍 성수동 카페거리 트렌디 상권", value: "성수" },
                      { label: "📍 여의도 금융 오피스 핵심 마당", value: "여의도" },
                      { label: "📍 종로/을지로 복합 레트로 벨트", value: "명동" }
                    ];

                    return (
                      <div className="bg-white rounded-2xl border border-blue-100 overflow-hidden shadow-[0_4px_25px_rgba(0,73,179,0.02)] p-5 space-y-5">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-blue-100/60 pb-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-orange-50 text-[#ea580c] border border-orange-100 flex items-center justify-center">
                              <Scale className="w-4 h-4 text-[#ea580c]" />
                            </div>
                            <div>
                              <h4 className="text-sm font-black text-slate-900 leading-tight">⚖️ 실시간 상권 다차원 비교 분석 (Commercial Area Comparison Grid)</h4>
                              <p className="text-[10px] text-slate-500 font-bold mt-0.5">이전 탐색지 및 주요 랜드마크 벤치마크 지표와 1:1 교차 비교</p>
                            </div>
                          </div>
                          <span className="text-[10px] bg-orange-50 border border-orange-100 text-[#ea580c] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                            Interactive Compare v1.0
                          </span>
                        </div>

                        {/* Top controls: Select current vs selected comparative address */}
                        <div className="bg-[#f8fafc]/80 border border-slate-100 p-4 rounded-xl space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
                            
                            {/* Left Side: Current Address info */}
                            <div className="md:col-span-5 space-y-1">
                              <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">현재 분석지 (Current Target)</span>
                              <div className="p-2.5 bg-blue-50/50 border border-blue-100/60 rounded-lg text-xs font-black text-slate-800 line-clamp-1">
                                {currentAddr}
                              </div>
                            </div>

                            {/* Center: VS stamp */}
                            <div className="md:col-span-1 flex justify-center pt-2 md:pt-4">
                              <span className="text-xs bg-slate-900 text-white font-extrabold px-3 py-1.5 rounded-lg shrink-0 border border-slate-800 shadow-sm">
                                VS
                              </span>
                            </div>

                            {/* Right Side: Comparison Selector */}
                            <div className="md:col-span-5 space-y-1">
                              <span className="text-[9px] font-black uppercase text-[#ea580c] tracking-wider">대조 비교대상 선택 (Benchmark Target)</span>
                              
                              <div className="flex gap-2">
                                <select
                                  value={isComparingCustom ? "custom" : comparisonAddress}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === "custom") {
                                      setIsComparingCustom(true);
                                    } else {
                                      setIsComparingCustom(false);
                                      setComparisonAddress(val);
                                    }
                                  }}
                                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800 outline-none focus:border-[#ea580c]"
                                >
                                  {/* Landmarks presets */}
                                  <optgroup label="🏢 랜드마크 주요 표준 상권">
                                    {PRESET_COMPARATIVE_AREAS.map((preset) => (
                                      <option key={preset.value} value={preset.value}>
                                        {preset.label}
                                      </option>
                                    ))}
                                  </optgroup>

                                  {/* Previous analyzed list */}
                                  {prevAnalyses.length > 0 && (
                                    <optgroup label="⏰ 이전에 분석했던 다른 상권 목록">
                                      {prevAnalyses.map((prevAddrItem, index) => (
                                        <option key={index} value={prevAddrItem}>
                                          🔍 {prevAddrItem.substring(0, 32)}...
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}

                                  {/* Custom option */}
                                  <option value="custom">✍️ 특정 주소/검색어 직접 입력하기</option>
                                </select>
                              </div>
                            </div>

                          </div>

                          {/* Custom address typed input, only displayed when "custom" is selected */}
                          {isComparingCustom && (
                            <div className="pt-2 border-t border-slate-100 flex gap-2">
                              <input
                                type="text"
                                value={customComparisonAddress}
                                onChange={(e) => setCustomComparisonAddress(e.target.value)}
                                placeholder="예시: 종로 3가 피맛골, 잠실 삼전역 사거리, 수원역 로데오거리 등"
                                className="flex-1 p-2 border border-slate-200 rounded-lg text-xs font-semibold bg-white text-slate-800"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (!customComparisonAddress.trim()) {
                                    alert("대조 비교할 상권 주소/지역명을 입력해 주십시오.");
                                    return;
                                  }
                                }}
                                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-lg text-xs leading-none shrink-0 cursor-pointer"
                              >
                                대조군 연동
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Chart Grid Visualizer */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                          
                          {/* Radar overlay */}
                          <div className="lg:col-span-7 border border-slate-100 p-4.5 rounded-xl bg-slate-50/40">
                            <div className="mb-4">
                              <span className="text-[10px] font-black text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md">
                                다중 레이더 중첩 시뮬레이터 (Dual Radar Map)
                              </span>
                              <h5 className="text-xs font-black text-slate-800 mt-2.5 flex items-center gap-3">
                                <span className="inline-flex gap-1.5 items-center">
                                  <span className="w-2.5 h-2.5 bg-[#0c53d0] rounded-full inline-block"></span>
                                  <span className="text-slate-600 font-extrabold">현재 분석지</span>
                                </span>
                                <span className="text-slate-300 font-light font-sans">vs</span>
                                <span className="inline-flex gap-1.5 items-center">
                                  <span className="w-2.5 h-2.5 bg-[#ea580c] rounded-full inline-block"></span>
                                  <span className="text-[#ea580c] font-black">대조 벤치마크</span>
                                </span>
                              </h5>
                            </div>

                            <div className="w-full h-[260px] flex items-center justify-center">
                              <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={comparisonRadarData}>
                                  <PolarGrid stroke="#e2e8f0" />
                                  <PolarAngleAxis 
                                    dataKey="subject" 
                                    tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }} 
                                  />
                                  <PolarRadiusAxis 
                                    angle={30} 
                                    domain={[0, 100]} 
                                    tick={{ fill: '#94a3b8', fontSize: 8 }}
                                  />
                                  <Radar 
                                    name="현재 상권" 
                                    dataKey="현재 상권" 
                                    stroke="#0c53d0" 
                                    fill="#0c53d0" 
                                    fillOpacity={0.12} 
                                    strokeWidth={2}
                                  />
                                  <Radar 
                                    name="대조 상권" 
                                    dataKey="대조 상권" 
                                    stroke="#ea580c" 
                                    fill="#ea580c" 
                                    fillOpacity={0.12} 
                                    strokeWidth={2}
                                  />
                                  <Tooltip 
                                    contentStyle={{ background: '#0f172a', borderRadius: '8px', border: 'none', padding: '8px 12px' }}
                                    labelStyle={{ color: '#94a3b8', fontSize: '9px', fontWeight: 800 }}
                                    itemStyle={{ fontSize: '11px', fontWeight: 950 }}
                                  />
                                </RadarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>

                          {/* Detail Delta Score Sheet */}
                          <div className="lg:col-span-5 space-y-3.5">
                            <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md block w-fit">
                              지표별 1:1 상세 정밀 격차 (Detail Score Delta)
                            </span>
                            
                            <div className="space-y-2">
                              {comparisonRadarData.map((item) => {
                                const delta = item["현재 상권"] - item["대조 상권"];
                                return (
                                  <div key={item.subject} className="flex items-center justify-between p-3 border border-slate-150 rounded-xl bg-white hover:border-blue-100 transition-colors duration-150 shadow-[0_2px_10px_rgba(0,0,0,0.01)]">
                                    <span className="text-xs font-black text-slate-800">{item.subject}</span>
                                    <div className="flex items-center gap-3.5">
                                      <div className="text-right">
                                        <span className="text-[11px] font-black text-blue-600 font-mono select-none block leading-none">
                                          {item["현재 상권"]}pt
                                        </span>
                                        <span className="text-[9px] font-bold text-slate-400 font-mono block mt-1.5">
                                          vs {item["대조 상권"]}pt
                                        </span>
                                      </div>
                                      
                                      <div className="w-[64px] text-center">
                                        {delta > 0 ? (
                                          <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md block font-mono">
                                            +{delta}pt
                                          </span>
                                        ) : delta < 0 ? (
                                          <span className="text-[10px] font-black text-rose-700 bg-rose-50 px-2 py-1 rounded-md block font-mono">
                                            {delta}pt
                                          </span>
                                        ) : (
                                          <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-1 rounded-md block font-mono">
                                            동일
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <p className="text-[9px] text-slate-400 font-bold leading-normal text-left mt-1 pl-1">
                              * 수치가 양수(+)인 경우 현재 분석지가 대조 상권보다 우위에 있으며,<br/>
                              음수(-)인 경우 벤치마크 대상 지역의 밀도나 접근성이 더 높음을 의미합니다.
                            </p>
                          </div>

                        </div>
                      </div>
                    );
                  })()
                )}

                {/* Report Content Panel with outstanding typography */}
                <div className="prose-custom max-w-none text-xs sm:text-sm">
                  <ReactMarkdown>
                    {generatedReport}
                  </ReactMarkdown>
                </div>

                {/* Consultation 핫라인 (Follow-up) - Styled precisely like an elite interactive dashboard */}
                <div className="mt-8 border-t border-blue-100 pt-7">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2 mb-3">
                    <MessageSquare className="w-5 h-5 text-[#0c53d0]" />
                    30년 경력 고문과의 1:1 추가 질의응답 핫라인
                  </h3>
                  
                  <p className="text-[11px] text-slate-500 mb-4 leading-normal font-semibold">
                    도출된 입지 특성, 주 단위 일차 액션 플랜, KPI 세분화 설정 단계에 실무적인 의문사항이 있으시면 아래 기입창에 남겨 전문가의 즉답을 받아보십시오.
                  </p>

                  <div className="space-y-4 mb-5 max-h-[350px] overflow-y-auto bg-[#f9fbfd] p-5 rounded-2xl border border-blue-100/60">
                    {followupChat.length === 0 ? (
                      <p className="text-xs text-slate-400 italic text-center py-7">궁금한 세부 전략 수립 및 대안 실행 조건에 대해 한 줄 질문을 작성하여 전송하십시오.</p>
                    ) : (
                      followupChat.map((chat, cIdx) => (
                        <div key={cIdx} className={`p-4 rounded-xl text-xs leading-relaxed ${chat.role === "user" ? "bg-[#0c53d0] text-white ml-8" : "bg-white border border-blue-100 text-slate-800 mr-8 shadow-[0_4px_12px_rgba(0,73,179,0.01)]"}`}>
                          <span className={`font-black tracking-wide block mb-1 text-[10px] ${chat.role === "user" ? "text-amber-300" : "text-[#0c53d0] border-b border-blue-50 pb-1 mb-1.5"}`}>
                            {chat.role === "user" ? "● 의뢰인 질문" : "● 시니어 고문 정밀 답변"}
                          </span>
                          <span className="whitespace-pre-wrap font-sans text-xs font-semibold">{chat.text}</span>
                        </div>
                      ))
                    )}
                    
                    {isFollowupLoading && (
                      <div className="p-4 rounded-xl text-xs bg-white border border-blue-100 text-slate-400 animate-pulse flex items-center gap-2 font-bold">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0c53d0]" />
                        시니어 전략 컨설턴트가 빅데이터를 추가 검토하며 최비 책안을 구상 중입니다...
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleSendFollowup} className="flex gap-2">
                    <input
                      type="text"
                      id="input-followup-chat"
                      value={followupMessage}
                      onChange={(e) => setFollowupMessage(e.target.value)}
                      placeholder="예시: 마포 공덕역 부근 직장인 중심 점심 쿠폰 오퍼레이션도 세부계획 실행이 맞을까요?"
                      className="flex-1 p-3.5 border border-slate-300 rounded-xl text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-[#0c53d0] focus:border-[#fc53d0] font-sans leading-relaxed font-semibold shadow-xs"
                    />
                    <button
                      type="submit"
                      disabled={isFollowupLoading}
                      className="px-6 py-3.5 bg-[#0c53d0] hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all duration-200 disabled:opacity-50 hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer active:scale-95"
                    >
                      전송
                    </button>
                  </form>
                </div>

              </div>
            )}
          </div>
        </section>

      </main>

      {/* Corporate footer banner */}
      <footer className="px-6 py-4.5 bg-white border-t border-blue-100 flex flex-col md:flex-row justify-between items-center text-[9px] text-[#0c53d0] font-black uppercase tracking-widest gap-2">
        <div>© 2026 STRATEGY CONSULTANT ASSOCIATES. PROTOTYPED CONFIDENTIAL USE ONLY</div>
        <div className="flex gap-6">
          <span>COEFFICIENT: TEM 0.7 + BALANCED INSIGHT</span>
          <span>COMPILING ENGINE: GEMINI FL 3.5 SEARCH RETRIEVE</span>
        </div>
      </footer>

    </div>
  );
}

