export interface ShopUpgrade {
  id: "woodblock" | "iron_knife" | "stove" | "signboard";
  name: string;
  cost: number;
  minFame: number;
  icon: string;
  desc: string;
}

export const SHOP_UPGRADES: ShopUpgrade[] = [
  {
    id: "woodblock",
    name: "紫檀醒木",
    cost: 40,
    minFame: 0,
    icon: "🪵",
    desc: "陳瞎子聽得開心，請教提示費用減半（20 → 10 銅錢）。"
  },
  {
    id: "iron_knife",
    name: "精鐵菜刀",
    cost: 80,
    minFame: 20,
    icon: "🔪",
    desc: "得心應手，起鍋失敗時會更明確點出刀工或火候哪一項有誤。"
  },
  {
    id: "stove",
    name: "紅泥小火爐",
    cost: 120,
    minFame: 40,
    icon: "🔥",
    desc: "火候穩定、上菜更快，每道菜結算賞銀額外 +30%。"
  },
  {
    id: "signboard",
    name: "金字招牌",
    cost: 200,
    minFame: 80,
    icon: "🏮",
    desc: "翻新老店門面，解鎖第一章最高稱號「市井名肆」。"
  }
];

// 根據名聲計算當前店面稱號
export function getShopRank(fame: number): string {
  if (fame >= 120) return "一方名肆";
  if (fame >= 80) return "遠近聞名";
  if (fame >= 40) return "街坊熱捧";
  if (fame >= 20) return "初露鋒芒";
  return "默默無聞";
}