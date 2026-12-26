import { motion } from "framer-motion";
import { getPortrait } from "../data/portraits";

interface PortraitFrameProps {
  speaker: string;
  moodOverride?: string;
  size?: "md" | "lg";
}

export default function PortraitFrame({
  speaker,
  moodOverride,
  size = "md"
}: PortraitFrameProps) {
  const portrait = getPortrait(speaker);
  const sizeClasses = size === "lg" ? "w-44 h-60" : "w-32 h-44 md:w-36 md:h-48";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`relative ${sizeClasses} shrink-0 rounded-xl border-2 border-[#c8b28e] bg-gradient-to-b ${portrait.bgGradient} shadow-inner overflow-hidden flex flex-col items-center justify-center`}
    >
      {/* 角落宣紙邊框裝飾 */}
      <div className="absolute inset-1.5 border border-dashed border-[#8c7a5b]/40 rounded-lg pointer-events-none" />

      {portrait.imageUrl ? (
        <motion.img
          src={portrait.imageUrl}
          alt={portrait.label}
          className="w-full h-full object-cover"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : (
        /* 佔位立繪（呼吸微動） */
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2 z-10 px-2 text-center"
        >
          <div
            className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 flex items-center justify-center text-3xl md:text-4xl font-bold bg-[#fbf6ea]/70 shadow-sm"
            style={{ borderColor: portrait.accentColor, color: portrait.accentColor }}
          >
            {portrait.symbol}
          </div>
          <span className="text-[11px] text-[#5c4d3c] font-semibold tracking-wider">
            ［立繪佔位區］
          </span>
        </motion.div>
      )}

      {/* 底部表情標籤 */}
      <div className="absolute bottom-2 inset-x-2 bg-[#2c241b]/80 text-[#f4ebd9] text-[10px] py-0.5 px-2 rounded text-center truncate">
        {moodOverride || portrait.mood}
      </div>
    </motion.div>
  );
}