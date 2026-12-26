const portraitImages = import.meta.glob<string>(
  "../assets/portraits/*.jpeg",
  { eager: true, query: "?url", import: "default" }
);
export interface PortraitConfig {
  id: string;
  label: string;
  mood: string;       // 當前表情提示
  symbol: string;     // 佔位用的象徵字/符號
  bgGradient: string; // 立繪框背景漸層
  accentColor: string;
  imageUrl?: string;  // 未來美術完成後直接填入 "/portraits/xxx.jpeg"
}

export const PORTRAIT_MAP: Record<string, PortraitConfig> = {
  "旁白・說書人": {
    id: "narrator",
    label: "說書驚堂木",
    mood: "娓娓道來",
    symbol: "卷",
    bgGradient: "from-[#e8dcc4] to-[#cfc0a0]",
    accentColor: "#6b5a45",
    imageUrl: portraitImages["../assets/portraits/narrator.jpeg"]
  },
  "少年・林小味": {
    id: "protagonist",
    label: "少年・林小味",
    mood: "意氣風發",
    symbol: "廚",
    bgGradient: "from-[#f3e1d3] to-[#d9b89c]",
    accentColor: "#8c2d19",
    imageUrl: portraitImages["../assets/portraits/protagonist.jpeg"]
  },
  "陳瞎子（說書人）": {
    id: "chen",
    label: "陳瞎子",
    mood: "慈祥微笑",
    symbol: "盲",
    bgGradient: "from-[#e2e0d5] to-[#bfb9a3]",
    accentColor: "#4a4337",
    imageUrl: portraitImages["../assets/portraits/chen.jpeg"]
  },
  "酒葫蘆（老乞丐）": {
    id: "beggar",
    label: "酒葫蘆老乞丐",
    mood: "豪邁大笑",
    symbol: "酒",
    bgGradient: "from-[#e6d6c3] to-[#c7a885]",
    accentColor: "#7c3f1d",
    imageUrl: portraitImages["../assets/portraits/beggar.jpeg"]
  },
  "過路行僧": {
    id: "monk",
    label: "過路行僧",
    mood: "雙手合十",
    symbol: "禪",
    bgGradient: "from-[#ebe5d5] to-[#d1c5a5]",
    accentColor: "#8f6b29",
    imageUrl: portraitImages["../assets/portraits/monk.jpeg"]
  },
  "柳清風（挑嘴文人）": {
    id: "scholar",
    label: "柳清風",
    mood: "搖扇品評",
    symbol: "雅",
    bgGradient: "from-[#dce3e6] to-[#b5c4cc]",
    accentColor: "#334e5c",
    imageUrl: portraitImages["../assets/portraits/scholar.jpeg"]
  },
  "劉姥姥": {
    id: "granny",
    label: "劉姥姥",
    mood: "驚喜瞪眼",
    symbol: "喜",
    bgGradient: "from-[#f2e2d4] to-[#d8b89e]",
    accentColor: "#9a4424",
    imageUrl: portraitImages["../assets/portraits/granny.jpeg"]
  }
};

export function getPortrait(speakerName: string): PortraitConfig {
  return (
    PORTRAIT_MAP[speakerName] || {
      id: "default",
      label: speakerName,
      mood: "品嚐中",
      symbol: "客",
      bgGradient: "from-[#e6dcc8] to-[#cbbda0]",
      accentColor: "#6b5a45"
    }
  );
}