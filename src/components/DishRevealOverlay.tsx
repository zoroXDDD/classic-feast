import { motion } from "framer-motion";

interface DishRevealOverlayProps {
  title: string;
  image: string;
  book: string;
  onFinish: () => void;
}

const STEAM_PARTICLES = [
  { left: "25%", delay: 0 },
  { left: "40%", delay: 0.2 },
  { left: "55%", delay: 0.1 },
  { left: "70%", delay: 0.35 }
];

export default function DishRevealOverlay({
  title,
  image,
  book,
  onFinish
}: DishRevealOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c241b]/75 backdrop-blur-sm p-4"
      onClick={onFinish}
    >
      {/* 旋轉金色光芒背景 */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        className="w-[460px] h-[460px] rounded-full opacity-30 pointer-events-none absolute"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, #f5c962 20deg, transparent 40deg, transparent 90deg, #f5c962 110deg, transparent 130deg, transparent 180deg, #f5c962 200deg, transparent 220deg, transparent 270deg, #f5c962 290deg, transparent 310deg)"
        }}
      />

      {/* 中央菜色揭示卡 */}
      <motion.div
        initial={{ scale: 0.5, y: 40, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="relative paper-card max-w-sm w-full p-8 rounded-2xl text-center space-y-5 border-2 border-[#d4a64a] shadow-2xl overflow-hidden"
      >
        {/* 熱氣上升粒子 */}
        <div className="relative h-52 flex items-end justify-center">
          {STEAM_PARTICLES.map((p, idx) => (
            <motion.div
              key={idx}
              initial={{ y: 20, opacity: 0, scale: 0.6 }}
              animate={{ y: -70, opacity: [0, 0.7, 0], scale: 1.5 }}
              transition={{
                duration: 2,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeOut"
              }}
              style={{ left: p.left }}
              className="absolute bottom-4 w-8 h-8 rounded-full bg-white/60 blur-md pointer-events-none"
            />
          ))}

          <div className="relative z-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#fffdf7] to-[#f8e1a6] border-4 border-[#fff6e0] shadow-lg flex items-center justify-center">
            <img
              src={image}
              alt={title}
              className="w-36 h-36 object-contain drop-shadow-xl"
            />
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-bold tracking-widest text-[#a87924]">
            《{book}》名菜復刻成功
          </p>
          <h2 className="text-3xl font-bold text-[#8c2d19] tracking-wide">
            {title}
          </h2>
        </div>

        {/* 考究度 100% 硃砂印章重擊 */}
        <motion.div
          initial={{ scale: 3, opacity: 0, rotate: -25 }}
          animate={{ scale: 1, opacity: 1, rotate: -8 }}
          transition={{ delay: 0.45, type: "spring", stiffness: 480, damping: 16 }}
          className="inline-block px-4 py-1.5 border-2 border-[#b9382c] text-[#b9382c] font-bold text-lg rounded bg-[#fbf6ea] shadow-md"
        >
          還原度 100%
        </motion.div>

        <p className="text-xs text-[#6b5a45] pt-2">
          點擊畫面繼續端菜給客人 →
        </p>
      </motion.div>
    </motion.div>
  );
}