import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ScrollText, Utensils, Coins, Award, HelpCircle,
  CheckCircle2, RotateCcw, BookOpen, Volume2, VolumeX
} from "lucide-react";
import {
  CHAPTER_ONE_RECIPES,
  ALL_INGREDIENTS,
  ALL_PREPS,
  ALL_COOKS,
  type Recipe
} from "./data/recipes";
import { INTRO_SLIDES } from "./data/intro";
import {
  playClickSound,
  playStampSound,
  playSuccessSound,
  playFailSound
} from "./utils/sound";

import PortraitFrame from "./components/PortraitFrame";
import DishRevealOverlay from "./components/DishRevealOverlay";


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
  const [recipeIndex, setRecipeIndex] = useState(0);
  const [coins, setCoins] = useState(100);
  const [fame, setFame] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [selectedPrep, setSelectedPrep] = useState<string>("");
  const [selectedCook, setSelectedCook] = useState<string>("");
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [phase, setPhase] = useState<"intro" | "cooking" | "story" | "clear">("intro");
  const [introStep, setIntroStep] = useState(0);
  const [storyResult, setStoryResult] = useState<string | null>(null);
  const [failLog, setFailLog] = useState<string[]>([]);
  const [hintRevealed, setHintRevealed] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [showReveal, setShowReveal] = useState(false);

  const recipe: Recipe = CHAPTER_ONE_RECIPES[recipeIndex];

  const playSfx = (fn: () => void) => {
    if (soundEnabled) fn();
  };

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
      setFailLog((prev) => [`${recipe.title}（${selectedPrep}＋${selectedCook}）：${feedback}`, ...prev.slice(0, 4)]);
    }

    setEvaluation({
      ingredientStamps,
      prepStamp,
      cookStamp,
      feedback,
      isPerfect,
      attemptId: Date.now()
    });

    if (isPerfect) {
      setShowReveal(true); // 觸發全螢幕出鍋特效
    }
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
    if (coins < 20) {
      playSfx(playFailSound);
      alert("銅錢不夠啦（需要 20 銅錢）！");
      return;
    }
    playSfx(playClickSound);
    const missing = recipe.requiredIngredients.find((ing) => !selectedIngredients.includes(ing));
    setCoins((c) => c - 20);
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
    const rewardCoins = isCorrect ? recipe.price * 2 : recipe.price;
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
        ? `🎉 答對了！${recipe.storyQuestion.explanation}（雙倍賞銀 +${rewardCoins}、名聲 +${rewardFame}）`
        : `可惜差一點～${recipe.storyQuestion.explanation}（獲得賞銀 +${rewardCoins}、名聲 +${rewardFame}）`
    );
  };

  const nextRecipe = () => {
    playSfx(playClickSound);
    if (recipeIndex + 1 < CHAPTER_ONE_RECIPES.length) {
      setRecipeIndex((i) => i + 1);
      setSelectedIngredients([]);
      setSelectedPrep("");
      setSelectedCook("");
      setEvaluation(null);
      setPhase("cooking");
      setStoryResult(null);
      setHintRevealed(null);
    } else {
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
          <h1 className="text-3xl font-bold text-[#8c2d19]">第一章「市井初鳴」圓滿通關！</h1>
          <p className="text-lg">你已成功還原《水滸傳》、《射鵰英雄傳》、《西遊記》、《紅樓夢》共 5 道經典名菜！</p>
          <div className="flex justify-center gap-8 text-xl font-semibold">
            <span className="flex items-center gap-2 text-amber-700"><Coins /> 總銅錢：{coins}</span>
            <span className="flex items-center gap-2 text-[#8c2d19]"><Award /> 總名聲：{fame}</span>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-[#8c2d19] text-white rounded-lg hover:bg-[#6e2212] transition"
          >
            重新體驗第一章
          </button>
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
        <div>
          <h1 className="text-2xl font-bold text-[#8c2d19]">百味典籍：名著食肆</h1>
          <p className="text-sm text-[#6b5a45]">
            第一章・進度 {recipeIndex + 1} / {CHAPTER_ONE_RECIPES.length}
          </p>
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
            {bgmPlaying ? "🎵 BGM：開" : "🔇 BGM：關"}
          </button>
        </div>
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

        <div className="p-4 bg-[#f8f1e1] border-l-4 border-[#b9382c] text-lg leading-relaxed">
          「
          {recipe.clues.map((seg, idx) =>
            seg.hint ? (
              <span key={idx} className="relative group inline-block cursor-help">
                <span className="border-b-2 border-dotted border-[#b9382c] text-[#8c2d19] font-semibold">
                  {seg.text}
                </span>
                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2 bg-[#2c241b] text-[#f4ebd9] text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition z-20">
                  {seg.hint}
                </span>
              </span>
            ) : (
              <span key={idx}>{seg.text}</span>
            )
          )}
          」
          <div className="text-xs text-[#8a7962] mt-2">
            （本菜色需 {recipe.requiredIngredients.length} 種食材）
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
            <div className="paper-card p-5 rounded-xl space-y-3 md:col-span-2">
              <h3 className="font-bold flex items-center gap-2 border-b border-[#d4c3a3] pb-2">
                <Utensils className="w-4 h-4 text-[#8c2d19]" /> 1. 挑選食材（已選 {selectedIngredients.length} / {recipe.requiredIngredients.length}）
              </h3>
              <div className="flex flex-wrap gap-2">
                {ALL_INGREDIENTS.map((ing) => {
                  const isSelected = selectedIngredients.includes(ing);
                  const stamp = evaluation?.ingredientStamps[ing];
                  return (
                    <motion.button
                      key={ing}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => toggleIngredient(ing)}
                      className={`relative px-3 py-2 rounded-lg border text-sm transition ${isSelected
                        ? "bg-[#8c2d19] text-white border-[#8c2d19]"
                        : "bg-white/60 hover:bg-white border-[#cbb897]"
                        }`}
                    >
                      {ing}
                      {stamp === "red" && (
                        <motion.span
                          key={`red-${evaluation?.attemptId}-${ing}`}
                          variants={stampVariants}
                          initial="hidden"
                          animate="visible"
                          className="seal-red absolute -top-2 -right-2 bg-[#fbf6ea] text-[10px] font-bold px-1 rounded shadow-sm"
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
                          className="seal-gray absolute -top-2 -right-2 bg-[#fbf6ea] text-[10px] font-bold px-1 rounded shadow-sm"
                        >
                          ✕
                        </motion.span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* 右欄：刀工與火候 */}
            <div className="paper-card p-5 rounded-xl space-y-5">
              <div className="space-y-2">
                <h3 className="font-bold border-b border-[#d4c3a3] pb-2 flex items-center justify-between">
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
                <div className="flex flex-wrap gap-2">
                  {ALL_PREPS.map((prep) => (
                    <motion.button
                      key={prep}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleSelectPrep(prep)}
                      className={`px-3 py-1.5 rounded border text-sm transition ${selectedPrep === prep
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
                <h3 className="font-bold border-b border-[#d4c3a3] pb-2 flex items-center justify-between">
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
                <div className="flex flex-wrap gap-2">
                  {ALL_COOKS.map((cook) => (
                    <motion.button
                      key={cook}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleSelectCook(cook)}
                      className={`px-3 py-1.5 rounded border text-sm transition ${selectedCook === cook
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
    </div>
  );
}