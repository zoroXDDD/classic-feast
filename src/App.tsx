import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ScrollText, Utensils, Coins, Award, HelpCircle,
  CheckCircle2, RotateCcw, BookOpen, Volume2, VolumeX,
  Star
} from "lucide-react";
import {
  type Recipe
} from "./data/recipes";
import { CHAPTER_ONE_INGREDIENTS, CHAPTER_ONE_COOKS, CHAPTER_ONE_PREPS, CHAPTER_ONE_RECIPES, CHAPTER_ONE_TITLE, CHAPTER_ONE_FINISH_DESP } from "./data/chapter1";
import { CHAPTER_TWO_INGREDIENTS, CHAPTER_TWO_COOKS, CHAPTER_TWO_PREPS, CHAPTER_TWO_RECIPES, CHAPTER_TWO_TITLE, CHAPTER_TWO_FINISH_DESP } from "./data/chapter2";
import { SHOP_UPGRADES, getShopRank, type ShopUpgrade } from "./data/upgrades";
import { INTRO_SLIDES } from "./data/intro";
import { DARK_DISHES, detectDarkDish } from "./data/compendium";
import {
  playClickSound,
  playStampSound,
  playSuccessSound,
  playFailSound
} from "./utils/sound";

import PortraitFrame from "./components/PortraitFrame";
import DishRevealOverlay from "./components/DishRevealOverlay";

const SAVE_KEY = "classic_feast_save_v1";

interface SaveData {
  currentChapter: 1 | 2;
  chapter1Cleared: boolean;
  recipeIndex: number;
  coins: number;
  fame: number;
  ownedUpgrades: string[];
  phase: "intro" | "cooking" | "story" | "clear";
  unlockedRecipes: string[];   // 已還原的正統名菜 title
  unlockedDarkDishes: string[]; // 已收集的黑暗料理 id
}

function loadSave(): Partial<SaveData> {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    console.log("讀取存檔:", raw); // 測試用，確認每次操作都有印出來
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}



type StampStatus = "red" | "yellow" | "gray" | null;

interface EvaluationResult {
  ingredientStamps: Record<string, StampStatus>;
  prepStamp: StampStatus;
  cookStamp: StampStatus;
  feedback: string;
  isPerfect: boolean;
  attemptId: number; // 用於每次試菜時重新觸發蓋章動畫
}

// 印章「啪！」蓋下去的動畫設定
const stampVariants = {
  hidden: { scale: 2.6, opacity: 0, rotate: -20 },
  visible: {
    scale: 1,
    opacity: 1,
    rotate: -6,
    transition: { type: "spring" as const, stiffness: 520, damping: 18 }
  }
};

export default function App() {
  // 只在元件首次掛載時讀取一次存檔
  const [saved] = useState<Partial<SaveData>>(() => loadSave());
  const [recipeIndex, setRecipeIndex] = useState<number>(saved.recipeIndex ?? 0);
  const [coins, setCoins] = useState<number>(saved.coins ?? 100);
  const [fame, setFame] = useState<number>(saved.fame ?? 0);
  const [ownedUpgrades, setOwnedUpgrades] = useState<string[]>(saved.ownedUpgrades ?? []);
  const [unlockedRecipes, setUnlockedRecipes] = useState<string[]>(
    saved.unlockedRecipes ?? []
  );
  const [unlockedDarkDishes, setUnlockedDarkDishes] = useState<string[]>(
    saved.unlockedDarkDishes ?? []
  );
  const [showCompendium, setShowCompendium] = useState(false);
  const [compendiumTab, setCompendiumTab] = useState<"good" | "dark">("good");
  const [phase, setPhase] = useState<"intro" | "cooking" | "story" | "clear">(
    // 如果存檔停在說書畫面，重開時回到該關的做菜畫面，避免缺乏作答狀態
    saved.phase === "story" ? "cooking" : (saved.phase ?? "intro")
  );

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [selectedPrep, setSelectedPrep] = useState<string>("");
  const [selectedCook, setSelectedCook] = useState<string>("");
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [introStep, setIntroStep] = useState(0);
  const [storyResult, setStoryResult] = useState<string | null>(null);
  const [failLog, setFailLog] = useState<string[]>([]);
  const [hintRevealed, setHintRevealed] = useState<string | null>(null);
  // 記錄目前被點擊或懸停展開的白話批註索引（null 代表全部收合）
  const [activeClueIdx, setActiveClueIdx] = useState<number | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [showReveal, setShowReveal] = useState(false);
  const [currentChapter, setCurrentChapter] = useState<1 | 2>(saved.currentChapter ?? 1);
  const [chapter1Cleared, setChapter1Cleared] = useState<boolean>(saved.chapter1Cleared ?? false);

  // 解鎖條件：通關第一章，或名聲達到 120
  const CHAPTER_2_FAME_REQ = 120;
  const isChapter2Unlocked = chapter1Cleared || fame >= CHAPTER_2_FAME_REQ;

  // 根據當前章節，動態決定目前的食譜清單與當前關卡
  const activeRecipes = currentChapter === 1 ? CHAPTER_ONE_RECIPES : CHAPTER_TWO_RECIPES;
  const recipe = activeRecipes[recipeIndex] ?? activeRecipes[0];
  // 如果在第 1 章，只顯示第 1 章的食材；進入第 2 章，就自動合併第 1 + 2 章（難度自然提升！）
  const availableIngredients =
    currentChapter >= 2
      ? [...CHAPTER_ONE_INGREDIENTS, ...CHAPTER_TWO_INGREDIENTS]
      : CHAPTER_ONE_INGREDIENTS;

  const availablePreps =
    currentChapter >= 2
      ? [...CHAPTER_ONE_PREPS, ...CHAPTER_TWO_PREPS]
      : CHAPTER_ONE_PREPS;

  const availableCooks =
    currentChapter >= 2
      ? [...CHAPTER_ONE_COOKS, ...CHAPTER_TWO_COOKS]
      : CHAPTER_ONE_COOKS;

  const playSfx = (fn: () => void) => {
    if (soundEnabled) fn();
  };

  // 商店升級系統
  const [showShop, setShowShop] = useState(false);

  const hasUpgrade = (id: ShopUpgrade["id"]) => ownedUpgrades.includes(id);

  const buyUpgrade = (item: ShopUpgrade) => {
    if (hasUpgrade(item.id)) return;
    if (fame < item.minFame) {
      playSfx(playFailSound);
      alert(`名聲不足（需要 ${item.minFame} 名聲）！`);
      return;
    }
    if (coins < item.cost) {
      playSfx(playFailSound);
      alert(`銅錢不足（需要 ${item.cost} 銅錢）！`);
      return;
    }
    playSfx(playSuccessSound);
    setCoins((c) => c - item.cost);
    setOwnedUpgrades((prev) => [...prev, item.id]);
  };

  // 當遊戲狀態變更時自動存檔
  useEffect(() => {
    const data: SaveData = {
      currentChapter,
      chapter1Cleared,
      recipeIndex,
      coins,
      fame,
      ownedUpgrades,
      phase,
      unlockedRecipes,
      unlockedDarkDishes,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // 忽略儲存限制錯誤
    }
  }, [
    currentChapter,
    chapter1Cleared,
    recipeIndex,
    coins,
    fame,
    ownedUpgrades,
    phase,
    unlockedRecipes,
    unlockedDarkDishes,
  ]);

  const switchChapter = (target: 1 | 2) => {
    if (target === currentChapter) return;
    if (target === 2 && !isChapter2Unlocked) {
      playSfx(playFailSound);
      alert(`尚未解鎖第二章！請先通關第一章，或累積名聲至 ${CHAPTER_2_FAME_REQ}。`);
      return;
    }
    playSfx(playClickSound);
    setCurrentChapter(target);
    setRecipeIndex(0);
    setSelectedIngredients([]);
    setSelectedPrep("");
    setSelectedCook("");
    setEvaluation(null);
    setStoryResult(null);
    setHintRevealed(null);
    setActiveClueIdx(null);
    setPhase("cooking");
  };

  // 清除存檔並重置遊戲
  const handleResetGame = () => {
    if (!window.confirm("確定要清除目前存檔，從序章重新開始嗎？")) return;
    playSfx(playClickSound);
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // 忽略
    }
    setRecipeIndex(0);
    setCoins(100);
    setFame(0);
    setOwnedUpgrades([]);
    setSelectedIngredients([]);
    setSelectedPrep("");
    setSelectedCook("");
    setEvaluation(null);
    setStoryResult(null);
    setHintRevealed(null);
    setIntroStep(0);
    setPhase("intro");
    setUnlockedRecipes([]);
    setUnlockedDarkDishes([]);
    setFailLog([]);
    setCurrentChapter(1);
    setChapter1Cleared(false);
  };

  //狀態變更時自動捲動回頁面最上方
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [recipeIndex, phase]);

  // 背景音樂控制
  const [bgmPlaying, setBgmPlaying] = useState(false); // 記得加上這行狀態

  const bgmRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/bgm.mp3`)
    audio.loop = true;    // 無限循環
    audio.volume = 0.05;  // 背景音樂音量設低一點，才不會蓋過蓋章音效
    bgmRef.current = audio;
    return () => {
      audio.pause();
      bgmRef.current = null;
    };
  }, []);

  const toggleBgm = () => {
    if (!bgmRef.current) return;
    if (bgmPlaying) {
      bgmRef.current.pause();
      setBgmPlaying(false);
    } else {
      bgmRef.current.play().catch(() => { });
      setBgmPlaying(true);
    }
  };

  // 推進開場對話（順便在第一次點擊時啟動 BGM！）
  const handleNextIntro = () => {
    playSfx(playClickSound);
    if (!bgmPlaying && bgmRef.current) {
      bgmRef.current.play().then(() => setBgmPlaying(true)).catch(() => { });
    }
    if (introStep + 1 < INTRO_SLIDES.length) {
      setIntroStep((s) => s + 1);
    } else {
      playSfx(playSuccessSound);
      setPhase("cooking");
    }
  };

  const handleSkipIntro = () => {
    playSfx(playClickSound);
    if (!bgmPlaying && bgmRef.current) {
      bgmRef.current.play().then(() => setBgmPlaying(true)).catch(() => { });
    }
    setPhase("cooking");
  };

  const toggleIngredient = (ing: string) => {
    playSfx(playClickSound);
    setSelectedIngredients((prev) =>
      prev.includes(ing) ? prev.filter((item) => item !== ing) : [...prev, ing]
    );
  };

  const handleSelectPrep = (prep: string) => {
    playSfx(playClickSound);
    setSelectedPrep(prep);
  };

  const handleSelectCook = (cook: string) => {
    playSfx(playClickSound);
    setSelectedCook(cook);
  };

  const handleCook = () => {
    if (selectedIngredients.length === 0 || !selectedPrep || !selectedCook) {
      playSfx(playFailSound);
      alert("請至少選擇 1 項食材，以及刀工與火候！");
      return;
    }

    const ingredientStamps: Record<string, StampStatus> = {};
    let correctIngCount = 0;

    selectedIngredients.forEach((ing) => {
      if (recipe.requiredIngredients.includes(ing)) {
        ingredientStamps[ing] = "red";
        correctIngCount++;
      } else {
        ingredientStamps[ing] = "gray";
      }
    });

    const allRequiredMatched =
      correctIngCount === recipe.requiredIngredients.length &&
      selectedIngredients.length === recipe.requiredIngredients.length;

    const prepStamp: StampStatus = selectedPrep === recipe.requiredPrep ? "red" : "yellow";
    const cookStamp: StampStatus = selectedCook === recipe.requiredCook ? "red" : "yellow";
    const isPerfect = allRequiredMatched && prepStamp === "red" && cookStamp === "red";

    let feedback = "";
    if (isPerfect) {
      feedback = "色香味俱全！考究度 100% 完美復刻！";
      playSfx(playSuccessSound);
      setShowReveal(true); // 觸發全螢幕出鍋特效
      // ✨ 新增 1：收錄「正統名菜」圖鑑
      setUnlockedRecipes((prev) =>
        prev.includes(recipe.title) ? prev : [...prev, recipe.title]
      );
    } else {
      playSfx(playStampSound);
      setShakeKey((k) => k + 1); // 觸發面板微晃動
      const customFailKey = Object.keys(recipe.failNotes).find(
        (key) => selectedIngredients.includes(key) || selectedPrep === key || selectedCook === key
      );
      if (customFailKey) {
        feedback = recipe.failNotes[customFailKey];
      } else if (correctIngCount < recipe.requiredIngredients.length) {
        feedback = `還差 ${recipe.requiredIngredients.length - correctIngCount} 種關鍵食材，再仔細讀讀紅點批註吧！`;
      } else if (selectedIngredients.length > recipe.requiredIngredients.length) {
        feedback = "放太多無關的配料了，把蓋灰叉章的拿掉試試！";
      } else {
        feedback = "食材都對了！但刀工或火候還差一點火候。";
      }

      // ✨ 新增 2：判斷翻車原因並收錄「黑暗料理」圖鑑
      const wrongCount = selectedIngredients.filter(
        (ing) => !recipe.requiredIngredients.includes(ing)
      ).length;

      const darkDish = detectDarkDish(
        prepStamp,
        cookStamp,
        wrongCount,
        unlockedDarkDishes.length === 0
      );

      setUnlockedDarkDishes((prev) =>
        prev.includes(darkDish.id) ? prev : [...prev, darkDish.id]
      );

      // 原本寫入「廚藝翻車錄」的地方（順便把解鎖的黑暗料理名稱記進去，更有感！）
      setFailLog((prev) => [
        `【${recipe.title}】翻車出爐「${darkDish.icon} ${darkDish.name}」：${darkDish.desc}`,
        ...prev.slice(0, 4),
      ]);
    }

    setEvaluation({
      ingredientStamps,
      prepStamp,
      cookStamp,
      feedback,
      isPerfect,
      attemptId: Date.now()
    });
  };

  const handleKeepCorrectAndRetry = () => {
    playSfx(playClickSound);
    if (!evaluation) return;
    setSelectedIngredients((prev) => prev.filter((ing) => evaluation.ingredientStamps[ing] === "red"));
    if (evaluation.prepStamp !== "red") setSelectedPrep("");
    if (evaluation.cookStamp !== "red") setSelectedCook("");
    setEvaluation(null);
  };

  const buyHint = () => {
    const hintCost = hasUpgrade("woodblock") ? 10 : 20;
    if (coins < hintCost) {
      playSfx(playFailSound);
      alert(`銅錢不夠啦（需要 ${hintCost} 銅錢）！`);
      return;
    }
    playSfx(playClickSound);
    const missing = recipe.requiredIngredients.find((ing) => !selectedIngredients.includes(ing));
    setCoins((c) => c - hintCost);
    if (missing) {
      setHintRevealed(`陳瞎子輕敲醒木：「小掌櫃，這道菜可少不了【${missing}】呀！」`);
    } else if (selectedPrep !== recipe.requiredPrep) {
      setHintRevealed(`陳瞎子微笑：「食材齊了，刀工試試【${recipe.requiredPrep}】如何？」`);
    } else {
      setHintRevealed(`陳瞎子指了指爐灶：「火候嘛，用【${recipe.requiredCook}】準沒錯！」`);
    }
  };

  const handleStoryAnswer = (idx: number) => {
    const isCorrect = idx === recipe.storyQuestion.answerIndex;
    const baseCoins = isCorrect ? recipe.price * 2 : recipe.price;
    const rewardCoins = hasUpgrade("stove") ? Math.round(baseCoins * 1.3) : baseCoins;
    const rewardFame = isCorrect ? recipe.fameReward * 2 : recipe.fameReward;

    if (isCorrect) {
      playSfx(playSuccessSound);
    } else {
      playSfx(playFailSound);
    }

    setCoins((c) => c + rewardCoins);
    setFame((f) => f + rewardFame);
    setStoryResult(
      isCorrect
        ? `${recipe.storyQuestion.correctFeedback}（雙倍賞銀 +${rewardCoins}、名聲 +${rewardFame}）`
        : `${recipe.storyQuestion.wrongFeedback}（獲得賞銀 +${rewardCoins}、名聲 +${rewardFame}）`
    );
  };

  const nextRecipe = () => {
    playSfx(playClickSound);
    setActiveClueIdx(null);

    if (recipeIndex + 1 < activeRecipes.length) {
      setRecipeIndex((i) => i + 1);
      setSelectedIngredients([]);
      setSelectedPrep("");
      setSelectedCook("");
      setEvaluation(null);
      setPhase("cooking");
      setStoryResult(null);
      setHintRevealed(null);
    } else {
      if (currentChapter === 1) {
        setChapter1Cleared(true);
      }
      setPhase("clear");
    }
  };

  if (phase === "clear") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="paper-card max-w-xl w-full p-8 rounded-xl text-center space-y-6"
        >
          <h1 className="text-3xl font-bold text-[#8c2d19]">{currentChapter === 1 ? CHAPTER_ONE_TITLE : CHAPTER_TWO_TITLE} 圓滿通關</h1>
          <p className="text-lg">{currentChapter === 1 ? CHAPTER_ONE_FINISH_DESP : CHAPTER_TWO_FINISH_DESP}</p>
          <div className="flex justify-center gap-8 text-xl font-semibold">
            <span className="flex items-center gap-2 text-amber-700"><Coins /> 總銅錢：{coins}</span>
            <span className="flex items-center gap-2 text-[#8c2d19]"><Award /> 總名聲：{fame}</span>
          </div>
          <div className="flex justify-center gap-8 text-xl font-semibold">
            <span className="flex items-center gap-2 text-[#8c2d19]"><Star /> 稱號：{getShopRank(fame)}</span>
          </div>
          {currentChapter === 1 && (
            <button
              onClick={() => switchChapter(2)}
              className="px-6 py-3 bg-[#b9382c] hover:bg-[#962c22] text-white font-bold rounded-xl shadow transition"
            >
              前往第二章・名著雅集 →
            </button>
          )}
        </motion.div>
      </div>
    );
  }

  if (phase === "intro") {
    const slide = INTRO_SLIDES[introStep];
    const isLast = introStep === INTRO_SLIDES.length - 1;

    return (
      <div className="min-h-screen flex items-center justify-center p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="paper-card max-w-2xl w-full p-8 md:p-10 rounded-2xl space-y-6 relative overflow-hidden"
        >
          {/* 頂部標題與跳過按鈕 */}
          <div className="flex items-center justify-between border-b border-[#d4c3a3] pb-4">
            <div className="flex items-center gap-3">
              <span className="seal-red text-xs font-bold px-2 py-0.5 rounded bg-[#fbf6ea]">
                {slide.tag}
              </span>
              <h1 className="text-xl font-bold text-[#8c2d19]">百味典籍：名著食肆</h1>
            </div>
            <button
              onClick={handleSkipIntro}
              className="text-xs text-[#6b5a45] hover:text-[#2c241b] underline transition"
            >
              跳過開場
            </button>
          </div>

          {/* 對話內容區（切換時淡入淡出） */}
          <AnimatePresence mode="wait">
            <motion.div
              key={introStep}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="min-h-[200px] flex flex-col sm:flex-row items-center gap-6 py-4"
            >
              <PortraitFrame speaker={slide.speaker} size="md" />
              <div className="space-y-3 text-center sm:text-left">
                <p className="text-sm font-bold text-[#b9382c] tracking-widest">
                  【{slide.speaker}】
                </p>
                <p className="text-lg md:text-xl leading-relaxed text-[#2c241b]">
                  {slide.text}
                </p>
                {slide.subText && (
                  <p className="text-sm text-[#6b5a45] italic border-l-2 border-[#d4c3a3] pl-3 text-left">
                    {slide.subText}
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* 底部進度點與下一步按鈕 */}
          <div className="flex items-center justify-between pt-4 border-t border-[#d4c3a3]">
            <div className="flex gap-2">
              {INTRO_SLIDES.map((_, i) => (
                <span
                  key={i}
                  className={`h-2 rounded-full transition-all ${i === introStep ? "w-6 bg-[#b9382c]" : "w-2 bg-[#d4c3a3]"
                    }`}
                />
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleNextIntro}
              className="px-6 py-2.5 bg-[#8c2d19] hover:bg-[#6e2212] text-white font-bold rounded-lg shadow transition"
            >
              {isLast ? "推門開張・前往後廚 →" : "繼續 →"}
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      {/* 頂部狀態欄 */}
      <header className="paper-card p-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs px-2.5 py-1 rounded-full bg-[#2c241b] text-[#f4ebd9]">
          {hasUpgrade("signboard") ? "🏮 市井名肆" : getShopRank(fame)}
        </span>
        <button
          onClick={() => {
            playSfx(playClickSound);
            setShowShop(true);
          }}
          className="px-3 py-1.5 text-xs rounded-lg bg-[#8c2d19] text-white hover:bg-[#6e2212] transition"
        >
          食肆升級 ({ownedUpgrades.length}/{SHOP_UPGRADES.length})
        </button>
        <button
          onClick={() => {
            playSfx(playClickSound);
            setShowCompendium(true);
          }}
          className="px-3 py-1.5 text-xs rounded-lg bg-[#2c241b] text-[#f4ebd9] hover:bg-[#473a2c] transition"
        >
          📖 百味圖鑑 ({unlockedRecipes.length + unlockedDarkDishes.length}/
          {CHAPTER_ONE_RECIPES.length + DARK_DISHES.length})
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#8c2d19]">百味典籍：名著食肆</h1>
          <p className="text-sm text-[#6b5a45]">
            第一章・進度 {recipeIndex + 1} / {CHAPTER_ONE_RECIPES.length}
          </p>


          <div className="max-w-5xl mx-auto px-4 pt-3 flex items-center gap-2">
            <button
              onClick={() => switchChapter(1)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${currentChapter === 1
                ? "bg-[#8c2d19] text-white shadow-sm"
                : "bg-[#e6d5b8] text-[#5c4d3c] hover:bg-[#d8c39e]"
                }`}
            >
              第一章・市井煙火
            </button>

            <button
              onClick={() => switchChapter(2)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition ${currentChapter === 2
                ? "bg-[#8c2d19] text-white shadow-sm"
                : isChapter2Unlocked
                  ? "bg-[#e6d5b8] text-[#5c4d3c] hover:bg-[#d8c39e]"
                  : "bg-[#ded5c5] text-[#8a7962] cursor-not-allowed"
                }`}
            >
              <span>{isChapter2Unlocked ? "🔓" : "🔒"}</span>
              <span>第二章・名著雅集</span>
              {!isChapter2Unlocked && (
                <span className="text-[10px] opacity-80">
                  （需名聲 {CHAPTER_2_FAME_REQ}）
                </span>
              )}
            </button>
          </div>



        </div>
        <div className="flex items-center gap-5 font-bold">
          <div className="flex items-center gap-1.5 text-amber-800">
            <Coins className="w-5 h-5" /> {coins} 銅錢
          </div>
          <div className="flex items-center gap-1.5 text-[#8c2d19]">
            <Award className="w-5 h-5" /> {fame} 名聲
          </div>
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-2 rounded-lg bg-[#e6d5b8] hover:bg-[#d8c39e] transition"
            title={soundEnabled ? "關閉音效" : "開啟音效"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={toggleBgm}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#e6d5b8] hover:bg-[#d8c39e] transition"
          >
            {bgmPlaying ? "🎵 BGM" : "🔇 BGM"}
          </button>
        </div>
        <button
          onClick={handleResetGame}
          className="px-2.5 py-1.5 text-xs rounded-lg bg-[#e6d5b8] hover:bg-[#d8c39e] text-[#5c4d3c] transition"
          title="清除存檔並從頭開始"
        >
          重來
        </button>
      </header>

      {/* 上方視覺區：古籍線索欄 */}
      <motion.section
        key={recipe.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="paper-card p-6 rounded-xl space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-[#8c2d19]" />
            <h2 className="text-xl font-bold">
              《{recipe.book}》・{recipe.title}
            </h2>
          </div>
          <button
            onClick={buyHint}
            className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-full bg-[#e6d5b8] hover:bg-[#d8c39e] transition"
          >
            <HelpCircle className="w-4 h-4" /> 請教陳瞎子（20銅錢）
          </button>
        </div>

        <p className="text-sm text-[#6b5a45] italic">
          {recipe.npcName}：「{recipe.npcIntro}」
        </p>

        <div
          className="p-4 bg-[#f8f1e1] border-l-4 border-[#b9382c] text-lg leading-relaxed"
          onClick={() => setActiveClueIdx(null)} // 點擊線索區空白處即可關閉浮窗
        >
          「
          {recipe.clues.map((seg, idx) =>
            seg.hint ? (
              <span
                key={idx}
                className="relative inline-block"
                onMouseEnter={() => setActiveClueIdx(idx)}
                onMouseLeave={() => setActiveClueIdx((cur) => (cur === idx ? null : cur))}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation(); // 避免觸發外層 div 的關閉事件
                    playSfx(playClickSound);
                    setActiveClueIdx((cur) => (cur === idx ? null : idx));
                  }}
                  className="border-b-2 border-dotted border-[#b9382c] text-[#8c2d19] font-semibold cursor-pointer hover:bg-[#b9382c]/10 rounded-xs px-0.5 transition"
                >
                  {seg.text}
                </button>

                {/* 電腦版：浮在紅字正上方 */}
                {activeClueIdx === idx && (
                  <span
                    onClick={(e) => e.stopPropagation()}
                    className="hidden sm:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 p-2.5 bg-[#2c241b] text-[#f4ebd9] text-xs leading-normal rounded-lg shadow-lg z-30"
                  >
                    {seg.hint}
                  </span>
                )}
              </span>
            ) : (
              <span key={idx}>{seg.text}</span>
            )
          )}
          」

          {/* 手機版專屬：直接在線索下方展開批註卡片，100% 不會超出螢幕被裁切 */}
          {activeClueIdx !== null && recipe.clues[activeClueIdx]?.hint && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="sm:hidden mt-3 p-3 bg-[#2c241b] text-[#f4ebd9] text-xs leading-relaxed rounded-lg shadow flex items-start justify-between gap-3"
            >
              <span>
                <strong className="text-amber-300 mr-1">
                  【{recipe.clues[activeClueIdx].text}】
                </strong>
                {recipe.clues[activeClueIdx].hint}
              </span>
              <button
                type="button"
                onClick={() => setActiveClueIdx(null)}
                className="shrink-0 text-amber-200 underline text-[11px]"
              >
                關閉
              </button>
            </div>
          )}

          <div className="text-xs text-[#8a7962] mt-2">
            （提示：滑鼠移至或點擊紅線字詞可看白話批註；本菜色需 {recipe.requiredIngredients.length} 種食材）
          </div>
        </div>

        <AnimatePresence>
          {hintRevealed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3 bg-amber-100 border border-amber-300 rounded text-sm text-amber-900"
            >
              {hintRevealed}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* 中央主區：烹飪推理 或 說書問答 */}
      <AnimatePresence mode="wait">
        {phase === "cooking" ? (
          <motion.main
            key={`cooking-${shakeKey}`}
            initial={{ x: 0 }}
            animate={shakeKey > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="grid md:grid-cols-3 gap-4"
          >
            {/* 左欄：食材 */}
            <div className="paper-card p-4 sm:p-5 rounded-xl space-y-3 md:col-span-2">
              <div className="flex items-center justify-between border-b border-[#d4c3a3] pb-2">
                <h3 className="font-bold flex items-center gap-2 text-sm sm:text-base">
                  <Utensils className="w-4 h-4 text-[#8c2d19]" /> 1. 挑選食材
                </h3>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${selectedIngredients.length === recipe.requiredIngredients.length
                    ? "bg-[#b9382c]/15 text-[#8c2d19]"
                    : "bg-[#e6d5b8] text-[#5c4d3c]"
                    }`}
                >
                  已選 {selectedIngredients.length} / {recipe.requiredIngredients.length}
                </span>
              </div>

              {/* 手機版 3 欄整齊網格，平板與電腦版自動彈性排列 */}
              <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2">
                {availableIngredients.map((ing) => {
                  const isSelected = selectedIngredients.includes(ing);
                  const stamp = evaluation?.ingredientStamps[ing];
                  return (
                    <motion.button
                      key={ing}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => toggleIngredient(ing)}
                      className={`relative px-2 sm:px-3 py-2.5 sm:py-2 rounded-lg border text-xs sm:text-sm font-medium leading-tight text-center transition ${isSelected
                        ? "bg-[#8c2d19] text-white border-[#8c2d19] shadow-sm"
                        : "bg-white/70 hover:bg-white border-[#cbb897] text-[#2c241b]"
                        }`}
                    >
                      {ing}
                      {stamp === "red" && (
                        <motion.span
                          key={`red-${evaluation?.attemptId}-${ing}`}
                          variants={stampVariants}
                          initial="hidden"
                          animate="visible"
                          className="seal-red absolute -top-2 -right-1.5 bg-[#fbf6ea] text-[10px] font-bold px-1 rounded shadow-sm"
                        >
                          ✓
                        </motion.span>
                      )}
                      {stamp === "gray" && (
                        <motion.span
                          key={`gray-${evaluation?.attemptId}-${ing}`}
                          variants={stampVariants}
                          initial="hidden"
                          animate="visible"
                          className="seal-gray absolute -top-2 -right-1.5 bg-[#fbf6ea] text-[10px] font-bold px-1 rounded shadow-sm"
                        >
                          ✕
                        </motion.span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* 右欄：刀工與火候 ＋ 已選備菜籃 */}
            <div className="paper-card p-4 sm:p-5 rounded-xl space-y-5">
              {/* 新增：已選備菜籃（讓手機滑到下方時不用一直往回捲） */}
              <div className="p-3 rounded-lg bg-[#f8f1e1] border border-[#d4c3a3] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#6b5a45]">
                  <span>🧺 已選備菜籃（點擊可移除）</span>
                  <span>
                    {selectedIngredients.length}/{recipe.requiredIngredients.length}
                  </span>
                </div>
                {selectedIngredients.length === 0 ? (
                  <p className="text-xs text-[#8a7962] italic">尚未挑選任何食材</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedIngredients.map((ing) => (
                      <button
                        key={ing}
                        type="button"
                        onClick={() => toggleIngredient(ing)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#8c2d19] text-white text-xs hover:bg-[#6e2212] transition"
                        title="點擊移除"
                      >
                        <span>{ing}</span>
                        <span className="opacity-75 text-[10px]">✕</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-sm sm:text-base border-b border-[#d4c3a3] pb-2 flex items-center justify-between">
                  <span>2. 刀工／前處理</span>
                  {evaluation?.prepStamp === "red" && (
                    <motion.span
                      key={`prep-red-${evaluation.attemptId}`}
                      variants={stampVariants}
                      initial="hidden"
                      animate="visible"
                      className="seal-red text-xs px-1.5 rounded bg-[#fbf6ea]"
                    >
                      ✓ 正確
                    </motion.span>
                  )}
                  {evaluation?.prepStamp === "yellow" && (
                    <motion.span
                      key={`prep-yellow-${evaluation.attemptId}`}
                      variants={stampVariants}
                      initial="hidden"
                      animate="visible"
                      className="seal-yellow text-xs px-1.5 rounded bg-[#fbf6ea]"
                    >
                      △ 再想想
                    </motion.span>
                  )}
                </h3>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {availablePreps.map((prep) => (
                    <motion.button
                      key={prep}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleSelectPrep(prep)}
                      className={`px-3 py-2 sm:py-1.5 rounded border text-xs sm:text-sm transition ${selectedPrep === prep
                        ? "bg-[#2c241b] text-white border-[#2c241b]"
                        : "bg-white/60 hover:bg-white border-[#cbb897]"
                        }`}
                    >
                      {prep}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-sm sm:text-base border-b border-[#d4c3a3] pb-2 flex items-center justify-between">
                  <span>3. 火候／器皿</span>
                  {evaluation?.cookStamp === "red" && (
                    <motion.span
                      key={`cook-red-${evaluation.attemptId}`}
                      variants={stampVariants}
                      initial="hidden"
                      animate="visible"
                      className="seal-red text-xs px-1.5 rounded bg-[#fbf6ea]"
                    >
                      ✓ 正確
                    </motion.span>
                  )}
                  {evaluation?.cookStamp === "yellow" && (
                    <motion.span
                      key={`cook-yellow-${evaluation.attemptId}`}
                      variants={stampVariants}
                      initial="hidden"
                      animate="visible"
                      className="seal-yellow text-xs px-1.5 rounded bg-[#fbf6ea]"
                    >
                      △ 再想想
                    </motion.span>
                  )}
                </h3>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {availableCooks.map((cook) => (
                    <motion.button
                      key={cook}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleSelectCook(cook)}
                      className={`px-3 py-2 sm:py-1.5 rounded border text-xs sm:text-sm transition ${selectedCook === cook
                        ? "bg-[#2c241b] text-white border-[#2c241b]"
                        : "bg-white/60 hover:bg-white border-[#cbb897]"
                        }`}
                    >
                      {cook}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleCook}
                  className="w-full py-3 bg-[#b9382c] hover:bg-[#962c22] text-white font-bold rounded-lg shadow transition"
                >
                  起鍋試菜！
                </motion.button>
                {evaluation && !evaluation.isPerfect && (
                  <button
                    onClick={handleKeepCorrectAndRetry}
                    className="w-full py-2 bg-[#e6d5b8] hover:bg-[#d8c39e] text-sm font-semibold rounded-lg flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-4 h-4" /> 保留紅章，重選錯誤項
                  </button>
                )}
              </div>
            </div>

            {/* 試菜評語欄 */}
            {evaluation && (
              <motion.div
                key={`feedback-${evaluation.attemptId}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="md:col-span-3 paper-card p-4 rounded-xl border-l-4 border-[#a87924]"
              >
                <p className="font-bold text-[#8c2d19]">品評回饋：{evaluation.feedback}</p>
              </motion.div>
            )}
          </motion.main>
        ) : (
          /* 說書互動與出鍋結算 */
          <motion.section
            key="story"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="paper-card p-8 rounded-xl text-center space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-[#b9382c] font-bold">
              <CheckCircle2 className="w-5 h-5" /> 還原度 100%・完美出鍋！
            </div>
            <div className="flex flex-col items-center gap-4">
              <PortraitFrame speaker={recipe.npcName} moodOverride="讚不絕口" size="lg" />
              <h3 className="text-2xl font-bold">{recipe.npcName}：「{recipe.winSpeech}」</h3>
            </div>

            <div className="max-w-xl mx-auto text-left bg-[#f8f1e1] p-6 rounded-xl space-y-4 border border-[#d4c3a3]">
              <p className="font-bold text-lg">說書問答：{recipe.storyQuestion.question}</p>
              <div className="space-y-2">
                {recipe.storyQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    disabled={!!storyResult}
                    onClick={() => handleStoryAnswer(idx)}
                    className="w-full text-left px-4 py-3 rounded-lg bg-white border border-[#d4c3a3] hover:bg-amber-50 disabled:opacity-70 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {storyResult && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-amber-100 rounded-lg font-semibold text-amber-900"
                >
                  {storyResult}
                </motion.div>
              )}
            </div>

            {storyResult && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={nextRecipe}
                className="px-8 py-3 bg-[#8c2d19] text-white font-bold rounded-lg hover:bg-[#6e2212] transition"
              >
                {recipeIndex + 1 < CHAPTER_ONE_RECIPES.length ? "挑戰下一道名菜 →" : "結算第一章！"}
              </motion.button>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* 底部：廚藝翻車錄 */}
      {failLog.length > 0 && (
        <footer className="paper-card p-4 rounded-xl space-y-2">
          <h4 className="font-bold text-sm flex items-center gap-1.5 text-[#6b5a45]">
            <BookOpen className="w-4 h-4" /> 廚藝翻車錄（最近紀錄）
          </h4>
          <ul className="text-xs text-[#6b5a45] space-y-1 list-disc list-inside">
            {failLog.map((log, i) => (
              <li key={i}>{log}</li>
            ))}
          </ul>
        </footer>
      )}
      <AnimatePresence>
        {showShop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c241b]/70 backdrop-blur-sm p-4"
            onClick={() => setShowShop(false)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="paper-card max-w-md w-full p-6 rounded-2xl space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#d4c3a3] pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#8c2d19]">食肆修繕帳房</h3>
                  <p className="text-xs text-[#6b5a45]">
                    目前擁有：{coins} 銅錢 ｜ {fame} 名聲
                  </p>
                </div>
                <button
                  onClick={() => setShowShop(false)}
                  className="text-sm text-[#6b5a45] hover:text-[#2c241b]"
                >
                  關閉 ✕
                </button>
              </div>

              <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
                {SHOP_UPGRADES.map((item) => {
                  const owned = hasUpgrade(item.id);
                  const canAfford = coins >= item.cost && fame >= item.minFame;
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${owned
                        ? "bg-[#e8f0e4] border-[#8aa37c]"
                        : "bg-[#f8f1e1] border-[#d4c3a3]"
                        }`}
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold text-sm flex items-center gap-1.5">
                          <span>{item.icon}</span>
                          <span>{item.name}</span>
                        </div>
                        <p className="text-xs text-[#6b5a45]">{item.desc}</p>
                        {!owned && item.minFame > 0 && (
                          <p className="text-[11px] text-[#8c2d19]">
                            需要名聲 ≥ {item.minFame}
                          </p>
                        )}
                      </div>

                      <button
                        disabled={owned || !canAfford}
                        onClick={() => buyUpgrade(item)}
                        className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition ${owned
                          ? "bg-[#6b8a5b] text-white cursor-default"
                          : canAfford
                            ? "bg-[#b9382c] hover:bg-[#962c22] text-white"
                            : "bg-[#d4c3a3] text-[#6b5a45] cursor-not-allowed"
                          }`}
                      >
                        {owned ? "已購置" : `${item.cost} 銅錢`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showReveal && (
          <DishRevealOverlay
            title={recipe.title}
            image={recipe.image}
            book={recipe.book}
            onFinish={() => {
              setShowReveal(false);
              setPhase("story");
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showCompendium && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c241b]/75 backdrop-blur-sm p-4"
            onClick={() => setShowCompendium(false)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="paper-card max-w-lg w-full p-6 rounded-2xl space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#d4c3a3] pb-3">
                <h3 className="text-lg font-bold text-[#8c2d19]">📖 百味典籍圖鑑</h3>
                <button
                  onClick={() => setShowCompendium(false)}
                  className="text-sm text-[#6b5a45] hover:text-[#2c241b]"
                >
                  關閉 ✕
                </button>
              </div>

              {/* 雙分頁切換 */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    playSfx(playClickSound);
                    setCompendiumTab("good");
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${compendiumTab === "good"
                    ? "bg-[#8c2d19] text-white"
                    : "bg-[#e6d5b8] text-[#5c4d3c]"
                    }`}
                >
                  正統名菜 ({unlockedRecipes.length}/{CHAPTER_ONE_RECIPES.length})
                </button>
                <button
                  onClick={() => {
                    playSfx(playClickSound);
                    setCompendiumTab("dark");
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${compendiumTab === "dark"
                    ? "bg-[#2c241b] text-[#f4ebd9]"
                    : "bg-[#e6d5b8] text-[#5c4d3c]"
                    }`}
                >
                  黑暗料理 ({unlockedDarkDishes.length}/{DARK_DISHES.length})
                </button>
              </div>

              {/* 內容列表 */}
              <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                {compendiumTab === "good"
                  ? CHAPTER_ONE_RECIPES.map((r) => {
                    const unlocked = unlockedRecipes.includes(r.title);
                    return (
                      <div
                        key={r.title}
                        className={`p-3 rounded-xl border ${unlocked
                          ? "bg-[#f8f1e1] border-[#d4a64a]"
                          : "bg-[#ebe4d6] border-[#d4c3a3] opacity-70"
                          }`}
                      >
                        <div className="font-bold text-sm text-[#8c2d19]">
                          {unlocked ? `✨ ${r.title}` : "？？？"}
                        </div>
                        <p className="text-xs text-[#6b5a45] mt-1">
                          {unlocked ? `出處：《${r.book}》` : "尚未還原此道經典名菜"}
                        </p>
                      </div>
                    );
                  })
                  : DARK_DISHES.map((d) => {
                    const unlocked = unlockedDarkDishes.includes(d.id);
                    return (
                      <div
                        key={d.id}
                        className={`p-3 rounded-xl border ${unlocked
                          ? "bg-[#efe6df] border-[#7a5a52]"
                          : "bg-[#ebe4d6] border-[#d4c3a3] opacity-70"
                          }`}
                      >
                        <div className="font-bold text-sm flex items-center gap-1.5 text-[#2c241b]">
                          <span>{unlocked ? d.icon : "❔"}</span>
                          <span>{unlocked ? d.name : "未解鎖黑暗料理"}</span>
                        </div>
                        <p className="text-xs text-[#6b5a45] mt-1">
                          {unlocked ? d.desc : `解鎖提示：${d.triggerHint}`}
                        </p>
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}