import React from 'react';
import type { NaturalEventType } from '../data/gameData';

interface GinsengPlantSvgProps {
  stage: 1 | 2 | 3 | 4 | 5; // 1=新芽, 2=展叶, 3=参花, 4=红果野山参, 5=百年金参
  event?: NaturalEventType;
  isPremium?: boolean;
  isMain?: boolean;
  size?: number;
  className?: string;
}

const STAGE_IMG_MAP: Record<1 | 2 | 3 | 4 | 5, { src: string; alt: string }> = {
  1: { src: './assets/ginseng-s1.webp', alt: '长白山人参新芽' },
  2: { src: './assets/ginseng-s2.webp', alt: '长白山人参展叶期' },
  3: { src: './assets/ginseng-s3.webp', alt: '长白山人参参花期' },
  4: { src: './assets/ginseng-s4.webp', alt: '长白山红果野山参' },
  5: { src: './assets/ginseng-s5.webp', alt: '长白山百年金参' },
};

const EVENT_IMG_MAP: Partial<Record<Exclude<NaturalEventType, null>, { src: string; alt: string }>> = {
  water: { src: './assets/ginseng-thirsty.webp', alt: '缺水微蔫的参苗，请浇水' },
  shade: { src: './assets/ginseng-sun.webp', alt: '日头太晒的参苗，需要林荫遮阳' },
  weed: { src: './assets/ginseng-weed.webp', alt: '周围长杂草的参苗，请除草' },
  bug: { src: './assets/ginseng-bug.webp', alt: '叶上有小虫的参苗，请网兜捉虫' },
  beast: { src: './assets/ginseng-beast.webp', alt: '松鼠山雀来访的参苗，请摇铃驱赶' },
};

export const GINSENG_STATE_GALLERY: {
  key: Exclude<NaturalEventType, null>;
  label: string;
  action: string;
  img: string;
}[] = [
  { key: 'water', label: '缺水微蔫', action: '浇水', img: './assets/ginseng-thirsty.webp' },
  { key: 'shade', label: '日晒需荫', action: '遮阳', img: './assets/ginseng-sun.webp' },
  { key: 'weed', label: '长杂草', action: '除草', img: './assets/ginseng-weed.webp' },
  { key: 'bug', label: '有小虫', action: '捉虫', img: './assets/ginseng-bug.webp' },
  { key: 'beast', label: '松鼠山雀', action: '驱兽', img: './assets/ginseng-beast.webp' },
];

export const GinsengPlantSvg: React.FC<GinsengPlantSvgProps> = ({
  stage,
  event = null,
  isPremium = false,
  isMain = false,
  size = 112,
  className = '',
}) => {
  const displayStage: 1 | 2 | 3 | 4 | 5 = isMain && stage >= 3 ? 5 : stage;
  const eventVisual = !isMain && event ? EVENT_IMG_MAP[event] : undefined;
  const info = eventVisual || STAGE_IMG_MAP[displayStage];
  const showAura = isMain || (!eventVisual && (stage >= 4 || isPremium));

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {showAura && (
        <div
          className="pointer-events-none absolute inset-1 rounded-full blur-md"
          style={{
            background:
              stage >= 5 || isPremium
                ? 'radial-gradient(circle, rgba(235,190,82,0.44) 0%, rgba(235,190,82,0) 72%)'
                : 'radial-gradient(circle, rgba(210,175,110,0.28) 0%, rgba(210,175,110,0) 70%)',
          }}
        />
      )}
      <img
        src={info.src}
        alt={info.alt}
        draggable={false}
        className={`relative z-10 h-full w-full object-contain drop-shadow-sm ${
          event === 'beast' ? 'animate-bob' : 'animate-sway'
        }`}
      />
    </div>
  );
};
