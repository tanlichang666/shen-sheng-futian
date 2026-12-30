import React from 'react';

interface GinsengPlantSvgProps {
  stage: 1 | 2 | 3 | 4 | 5; // 1=新芽, 2=展叶, 3=参花, 4=红果, 5=百年金参
  isPremium?: boolean;
  isMain?: boolean;
  size?: number;
}

export const GinsengPlantSvg: React.FC<GinsengPlantSvgProps> = ({
  stage,
  isPremium = false,
  isMain = false,
  size = 110,
}) => {
  const leafMain = stage >= 5 || isPremium ? '#3D7A4E' : '#4E8258';
  const leafLight = stage >= 5 || isPremium ? '#6BA872' : '#7CB07E';
  const rootColor = stage >= 5 ? '#E7B953' : '#E7CFA3';
  const rootStroke = stage >= 5 ? '#9A6918' : '#7E5A30';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className="animate-sway select-none drop-shadow-sm"
      aria-hidden="true"
    >
      {/* Golden aura for LV5 or Main or Premium ready */}
      {(stage >= 4 || isMain) && (
        <circle
          cx="60"
          cy="62"
          r={stage >= 5 ? 46 : 36}
          fill={stage >= 5 || isPremium ? 'rgba(232, 185, 82, 0.22)' : 'rgba(130, 178, 126, 0.16)'}
        />
      )}

      {/* Soil mound base */}
      <ellipse cx="60" cy="100" rx="34" ry="10" fill="#5D422A" fillOpacity="0.28" />

      {/* Ginseng root peeking out for stage >= 3 or Main */}
      {(stage >= 3 || isMain) && (
        <g>
          <path
            d="M52 86 C48 93, 46 101, 51 106 C55 109, 65 109, 69 106 C74 101, 72 93, 68 86 Z"
            fill={rootColor}
            stroke={rootStroke}
            strokeWidth="2.2"
          />
          <path d="M51 96 C43 99, 39 103, 35 105" stroke={rootStroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M69 96 C77 99, 81 103, 85 105" stroke={rootStroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M57 104 C55 109, 53 113, 50 115" stroke={rootStroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M63 104 C65 109, 67 113, 70 115" stroke={rootStroke} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {/* Main Stem */}
      <path
        d={stage === 1 ? 'M60 95 Q58 82 60 72' : 'M60 90 Q59 68 60 44'}
        stroke="#416B46"
        strokeWidth={stage === 1 ? 3 : 3.6}
        strokeLinecap="round"
      />

      {/* Stage 1: Tender twin sprout leaves */}
      {stage === 1 && (
        <g>
          <path d="M60 74 C52 65, 42 66, 40 73 C46 78, 54 78, 60 74 Z" fill={leafLight} stroke="#2E5135" strokeWidth="1.8" />
          <path d="M60 74 C68 65, 78 66, 80 73 C74 78, 66 78, 60 74 Z" fill={leafMain} stroke="#2E5135" strokeWidth="1.8" />
        </g>
      )}

      {/* Stage >= 2: Classic Ginseng Palmate Leaves (三出/五出复叶) */}
      {stage >= 2 && (
        <g>
          {/* Left branch */}
          <path d="M60 66 Q44 58 32 54" stroke="#416B46" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="26" cy="52" rx="13" ry="6.5" transform="rotate(-18 26 52)" fill={leafMain} stroke="#2C4D33" strokeWidth="1.7" />
          <ellipse cx="36" cy="44" rx="11" ry="5.5" transform="rotate(-48 36 44)" fill={leafLight} stroke="#2C4D33" strokeWidth="1.6" />
          <ellipse cx="36" cy="61" rx="10" ry="5" transform="rotate(20 36 61)" fill={leafLight} stroke="#2C4D33" strokeWidth="1.6" />

          {/* Right branch */}
          <path d="M60 66 Q76 58 88 54" stroke="#416B46" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="94" cy="52" rx="13" ry="6.5" transform="rotate(18 94 52)" fill={leafMain} stroke="#2C4D33" strokeWidth="1.7" />
          <ellipse cx="84" cy="44" rx="11" ry="5.5" transform="rotate(48 84 44)" fill={leafLight} stroke="#2C4D33" strokeWidth="1.6" />
          <ellipse cx="84" cy="61" rx="10" ry="5" transform="rotate(-20 84 61)" fill={leafLight} stroke="#2C4D33" strokeWidth="1.6" />
        </g>
      )}

      {/* Stage >= 3: Extra upper leaves + delicate white ginseng blossom */}
      {stage === 3 && (
        <g>
          <path d="M60 44 L60 32" stroke="#416B46" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="60" cy="27" r="5" fill="#FFFDF7" stroke="#B68332" strokeWidth="1.5" />
          <circle cx="53" cy="31" r="4" fill="#FFFDF7" stroke="#B68332" strokeWidth="1.4" />
          <circle cx="67" cy="31" r="4" fill="#FFFDF7" stroke="#B68332" strokeWidth="1.4" />
          <circle cx="60" cy="28" r="2.2" fill="#E3A93C" />
        </g>
      )}

      {/* Stage >= 4: Iconic Changbaishan Crimson Ginseng Berries (长白山红参果) */}
      {stage >= 4 && (
        <g>
          <path d="M60 46 L60 28" stroke="#416B46" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="53" cy="27" r="5.2" fill="#C72B30" stroke="#7A1317" strokeWidth="1.4" />
          <circle cx="67" cy="27" r="5.2" fill="#C72B30" stroke="#7A1317" strokeWidth="1.4" />
          <circle cx="60" cy="20" r="5.5" fill="#D9363B" stroke="#7A1317" strokeWidth="1.4" />
          <circle cx="55" cy="34" r="4.6" fill="#B52227" stroke="#7A1317" strokeWidth="1.3" />
          <circle cx="65" cy="34" r="4.6" fill="#B52227" stroke="#7A1317" strokeWidth="1.3" />
          <circle cx="60" cy="28" r="5.4" fill="#E04044" stroke="#7A1317" strokeWidth="1.4" />
          {/* Gloss highlights */}
          <circle cx="58.5" cy="18.5" r="1.5" fill="#FFD9D9" />
          <circle cx="51.5" cy="25.5" r="1.4" fill="#FFD9D9" />
          <circle cx="65.5" cy="25.5" r="1.4" fill="#FFD9D9" />
        </g>
      )}

      {/* Stage 5 / Premium Sparkles */}
      {(stage >= 5 || isPremium) && (
        <g fill="#E6AE3C">
          <path d="M22 28 L24 23 L26 28 L31 30 L26 32 L24 37 L22 32 L17 30 Z" />
          <path d="M95 24 L96.8 20 L98.5 24 L102.5 25.8 L98.5 27.5 L96.8 31.5 L95 27.5 L91 25.8 Z" />
          <circle cx="42" cy="18" r="2.2" />
          <circle cx="79" cy="19" r="2" />
        </g>
      )}
    </svg>
  );
};
