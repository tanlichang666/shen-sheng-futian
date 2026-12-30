import React from 'react';

interface GinsengPlantSvgProps {
  stage: 1 | 2 | 3 | 4 | 5; // 1=新芽, 2=展叶, 3=参花, 4=红果野山参, 5=百年金参
  isPremium?: boolean;
  isMain?: boolean;
  size?: number;
}

const STAGE_IMG_MAP: Record<1 | 2 | 3 | 4 | 5, { src: string; alt: string }> = {
  1: { src: './assets/ginseng-s1.webp', alt: '长白山人参新芽' },
  2: { src: './assets/ginseng-s2.webp', alt: '长白山人参展叶期' },
  3: { src: './assets/ginseng-s3.webp', alt: '长白山人参参花期' },
  4: { src: './assets/ginseng-s4.webp', alt: '长白山红果野山参' },
  5: { src: './assets/ginseng-s5.webp', alt: '长白山百年金参' },
};

export const GinsengPlantSvg: React.FC<GinsengPlantSvgProps> = ({
  stage,
  isPremium = false,
  isMain = false,
  size = 112,
}) => {
  // For the Permanent Main Ginseng (LV3+), showcase the iconic stone-ringed golden centerpiece;
  // rotation plots progress authentically through s1 -> s2 -> s3 -> s4 -> s5!
  const displayStage: 1 | 2 | 3 | 4 | 5 = isMain && stage >= 3 ? 5 : stage;
  const info = STAGE_IMG_MAP[displayStage];
  const showAura = stage >= 4 || isPremium || isMain;

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {showAura && (
        <div
          className="pointer-events-none absolute inset-1 rounded-full blur-md"
          style={{
            background:
              stage >= 5 || isPremium
                ? 'radial-gradient(circle, rgba(235,190,82,0.38) 0%, rgba(235,190,82,0) 72%)'
                : 'radial-gradient(circle, rgba(210,175,110,0.24) 0%, rgba(210,175,110,0) 70%)',
          }}
        />
      )}
      <img
        src={info.src}
        alt={info.alt}
        draggable={false}
        className="relative z-10 h-full w-full object-contain animate-sway drop-shadow-sm"
      />
    </div>
  );
};
