export interface DarkDish {
  id: string;
  name: string;
  icon: string;
  triggerHint: string; // 收集提示（未解鎖時顯示，引導玩家去玩）
  desc: string;        // 爆笑吐槽評語
}

export const DARK_DISHES: DarkDish[] = [
  {
    id: "charcoal_cake",
    name: "焦黑墨炭",
    icon: "🪨",
    triggerHint: "火候掌控大失誤，整鍋燒過頭",
    desc: "這哪是吃食，拿去研墨都能寫三卷《水滸傳》了！陳瞎子摸了半天以為你端了塊硯台上來。"
  },
  {
    id: "raw_mystery",
    name: "半生不熟謎之湯",
    icon: "🫧",
    triggerHint: "沒切也沒煮透，急著起鍋",
    desc: "湯面浮著一股難以言喻的生味，喝了一口彷彿看到太上老君在煉丹爐旁搖頭。"
  },
  {
    id: "wrong_combo",
    name: "四不像大雜燴",
    icon: "🍲",
    triggerHint: "放入太多不相關的食材",
    desc: "鹹中帶甜、甜裡透苦，連見多識廣的酒葫蘆老乞丐都沉默了三息，默默把酒葫蘆蓋緊。"
  },
  {
    id: "blade_disaster",
    name: "碎屍萬段泥",
    icon: "🌪️",
    triggerHint: "刀工處理完全用反了",
    desc: "食材被你折騰得面目全非，完全看不出原本的樣貌，但作為糊牆壁的泥巴倒是頗具潛力。"
  },
  {
    id: "first_fail",
    name: "新手炸廚房",
    icon: "💥",
    triggerHint: "人生第一次起鍋失敗",
    desc: "恭喜掌櫃達成首翻！別氣餒，每個名廚背後都有十幾個被燻黑的灶台。"
  }
];

// 根據本次失敗的原因，自動決定解鎖哪一道黑暗料理
export function detectDarkDish(
  prepStamp: "red" | "yellow" | "gray",
  cookStamp: "red" | "yellow" | "gray",
  wrongIngredientCount: number,
  isFirstFail: boolean
): DarkDish {
  if (isFirstFail) return DARK_DISHES.find((d) => d.id === "first_fail")!;
  if (wrongIngredientCount >= 2) return DARK_DISHES.find((d) => d.id === "wrong_combo")!;
  if (cookStamp !== "red" && prepStamp !== "red") return DARK_DISHES.find((d) => d.id === "raw_mystery")!;
  if (cookStamp !== "red") return DARK_DISHES.find((d) => d.id === "charcoal_cake")!;
  return DARK_DISHES.find((d) => d.id === "blade_disaster")!;
}