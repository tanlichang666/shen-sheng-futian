import React, { useEffect, useState } from 'react';
import { BLESSING_CHARACTERS, MINI_LESSONS, type MiniLesson } from './data/gameData';
import { useGameState, type HatchReport } from './store/useGameState';
import { WelcomeModal } from './components/WelcomeModal';
import { FarmTab } from './components/FarmTab';
import { StoreTreeTab } from './components/StoreTreeTab';
import { BlessingsTab } from './components/BlessingsTab';
import { LearnTab } from './components/LearnTab';
import { MineTab } from './components/MineTab';
import { SettingsModal } from './components/SettingsModal';
import { VideoCoursePlayer } from './components/VideoCoursePlayer';
import { HatchCelebrateModal } from './components/VoiceAndModals';
import { soundEngine, type VoiceClipId } from './utils/audio';
import {
  BookOpen,
  Droplets,
  Home,
  Sparkles,
  Sprout,
  Trees,
  Volume2,
  VolumeX,
} from 'lucide-react';

type TabKey = 'farm' | 'store' | 'blessings' | 'learn' | 'mine';

export default function App() {
  const game = useGameState();
  const { state } = game;

  const [tab, setTab] = useState<TabKey>('farm');
  const [toast, setToast] = useState<{ text: string; type: 'info' | 'success' | 'warn'; id: number } | null>(null);
  const [hatchModal, setHatchModal] = useState<HatchReport | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeCourse, setActiveCourse] = useState<MiniLesson | null>(null);

  // If user unbinds store while sitting on 'store' tab, return cleanly to home panorama
  useEffect(() => {
    if (!state.storeBound && tab === 'store') {
      setTab('farm');
    }
  }, [state.storeBound, tab]);

  const showNotify = (text: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const id = Date.now();
    setToast({ text, type, id });
    setTimeout(() => {
      setToast((cur) => (cur?.id === id ? null : cur));
    }, 3000);
  };

  const uniqueBlessings = BLESSING_CHARACTERS.filter((c) => (state.blessingCards[c.id] || 0) > 0).length;
  const readyPlotsCount = state.plots.filter((p) => p.unlocked && p.status === 'ready').length;
  const canHatchNow = state.mainHatchProgress >= 100;
  const canSynthNow = uniqueBlessings === 5;
  const isFarmHome = tab === 'farm';

  const speakContextGuide = () => {
    if (!state.voiceOn) {
      game.toggleVoice();
      return;
    }
    const map: Record<TabKey, VoiceClipId> = {
      farm: 'guide_farm',
      store: 'guide_store',
      blessings: 'guide_blessings',
      learn: 'guide_learn',
      mine: 'guide_mine',
    };
    soundEngine.playClip(map[tab]);
  };

  const textScaleLabel =
    state.textScale === 'giant' ? '巨字' : state.textScale === 'xlarge' ? '超大' : '大字';

  const navItems: { key: TabKey; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      key: 'farm',
      label: '福田',
      icon: <Sprout className="h-6 w-6" />,
      badge: readyPlotsCount > 0 ? '熟' : undefined,
    },
    ...(state.storeBound
      ? [
          {
            key: 'store' as TabKey,
            label: '门店',
            icon: <Trees className="h-6 w-6" />,
            badge: !state.morningBellClaimed ? '福' : undefined,
          },
        ]
      : []),
    {
      key: 'blessings',
      label: '五福',
      icon: <Sparkles className="h-6 w-6" />,
      badge: canSynthNow ? '合' : canHatchNow ? '孵' : undefined,
    },
    {
      key: 'learn',
      label: '听课',
      icon: <BookOpen className="h-6 w-6" />,
      badge: !state.stepsDone.morningLesson ? '领' : undefined,
    },
    {
      key: 'mine',
      label: '我的',
      icon: <Home className="h-6 w-6" />,
    },
  ];

  const handleCompleteCourse = (lesson: MiniLesson) => {
    if (!state.completedLessonIds.includes(lesson.id)) {
      game.completeLesson(lesson.id, lesson.dewReward, lesson.isPrerequisite);
      showNotify(`听完啦！+${lesson.dewReward} 善缘露！`, 'success');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#E8DFCE] flex justify-center">
      <div className="relative w-full max-w-[460px] min-h-screen rice-paper-bg shadow-2xl border-x border-[#D4B47C]/50 flex flex-col overflow-x-hidden">
        {/* === 极简大字顶栏（首页透明融合长白山天幕，内页实底宣纸栏） === */}
        <header
          className={`z-30 px-2.5 pt-2 pb-1.5 transition-colors ${
            isFarmHome
              ? 'fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] bg-gradient-to-b from-[#FAF5EB]/96 via-[#FAF5EB]/85 to-transparent'
              : 'sticky top-0 bg-[#FAF5EB]/97 backdrop-blur-sm border-b-2 border-[#D4B47C]/60 shadow-xs'
          }`}
        >
          {/* Row 1: 官方红白印章 + 参生福田 + 语音 + 大字/超大/巨字 */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <img
                src="./assets/logo-seal.png"
                alt="长白山人参"
                className="h-8 w-8 rounded-lg bg-white p-0.5 border border-[#A81F24]/30 shrink-0 shadow-xs"
              />
              <span className="font-serif-cn text-xl font-extrabold text-[#A81F24] tracking-wide whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                参生福田
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={speakContextGuide}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold border-2 transition active:scale-95 whitespace-nowrap shadow-xs ${
                  state.voiceOn
                    ? 'bg-[#FFFDF8]/96 text-[#224B2D] border-[#3F6A4A]/65'
                    : 'bg-[#EFE6D4] text-[#7D6C5A] border-[#C8B28E]'
                }`}
              >
                {state.voiceOn ? <Volume2 className="h-4 w-4 shrink-0" /> : <VolumeX className="h-4 w-4 shrink-0" />}
                <span>语音</span>
              </button>

              <button
                type="button"
                onClick={game.cycleTextScale}
                className={`rounded-full px-2.5 py-1 text-xs font-extrabold border-2 transition active:scale-95 whitespace-nowrap shadow-xs ${
                  state.textScale !== 'large'
                    ? 'bg-[#A81F24] text-white border-[#A81F24]'
                    : 'bg-[#FFFDF8]/96 text-[#2B231D] border-[#C89D53]'
                }`}
              >
                {textScaleLabel}
              </button>
            </div>
          </div>

          {/* Row 2: 两大高对比数值胶囊（💧 善缘露 / 🏮 福气） */}
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setTab('learn');
              }}
              className="flex items-center justify-center gap-1 rounded-full bg-[#FFFDF8]/95 border-2 border-[#6BA5C7]/80 px-2.5 py-1 text-sm font-extrabold text-[#165277] shadow-xs active:scale-95 whitespace-nowrap"
            >
              <Droplets className="h-4 w-4 text-[#237AB0] shrink-0" />
              <span>善缘露 {state.dew}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setTab('mine');
              }}
              className="flex items-center justify-center gap-1 rounded-full bg-[#FFFDF8]/95 border-2 border-[#D59F43]/85 px-2.5 py-1 text-sm font-extrabold text-[#8A4809] shadow-xs active:scale-95 whitespace-nowrap"
            >
              <span>🏮 福气 {state.fuqi}</span>
            </button>
          </div>
        </header>

        {/* === 大字提示条 === */}
        {toast && (
          <div className="fixed top-[98px] left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[430px] pointer-events-none">
            <div
              className={`animate-unfurl rounded-2xl px-4 py-2.5 text-center text-sm font-extrabold shadow-xl border-2 ${
                toast.type === 'success'
                  ? 'bg-[#265232] text-white border-[#82C994]'
                  : toast.type === 'warn'
                    ? 'bg-[#A81F24] text-white border-[#F7B5B7]'
                    : 'bg-[#2B231D] text-[#FFF8EB] border-[#D59F43]'
              }`}
            >
              {toast.text}
            </div>
          </div>
        )}

        {/* === 主内容区 === */}
        <main className={isFarmHome ? 'flex-1 p-0' : 'flex-1 px-3 pt-3 pb-[92px]'}>
          {tab === 'farm' && (
            <FarmTab
              state={state}
              onNavigate={(t) => setTab(t)}
              onOpenCourse={(lesson) => setActiveCourse(lesson)}
              onSow={game.sowPlot}
              onCare={game.carePlot}
              onSpringRain={game.useSpringRain}
              onHarvest={game.harvestPlot}
              onHatch={game.hatchBlessing}
              onGerminate={game.germinatePremiumSeed}
              onInvite={game.inviteNewFriend}
              onHelpFriend={game.helpFriend}
              onClaimFullAttendance={game.claimFullAttendance}
              onRename={game.renameGinseng}
              onNotify={showNotify}
              onShowHatchModal={(rep) => setHatchModal(rep)}
            />
          )}

          {tab === 'store' && (
            <StoreTreeTab
              state={state}
              onClaimBell={game.claimMorningBell}
              onHangWish={game.hangWishTag}
              onOpenSettings={() => setSettingsOpen(true)}
              onNotify={showNotify}
            />
          )}

          {tab === 'blessings' && (
            <BlessingsTab
              state={state}
              onHatch={game.hatchBlessing}
              onExchangeCard={game.exchangeDuplicateCard}
              onSynthesize={game.synthesizeDazhuang}
              onSetFormation={game.setFormation}
              onShowHatchModal={(rep) => setHatchModal(rep)}
              onNotify={showNotify}
            />
          )}

          {tab === 'learn' && (
            <LearnTab
              state={state}
              onOpenCourse={(lesson) => setActiveCourse(lesson)}
              onCompleteQuiz={game.completeQuiz}
              onEveningSign={game.submitEveningSign}
              onJoinOffline={game.joinOfflineEvent}
              onNotify={showNotify}
            />
          )}

          {tab === 'mine' && (
            <MineTab
              state={state}
              onBuyDecor={game.buyDecor}
              onRedeemGift={game.redeemGift}
              onToggleDelegation={game.toggleFamilyDelegation}
              onOpenSettings={() => setSettingsOpen(true)}
              onNotify={showNotify}
            />
          )}
        </main>

        {/* === 大字高对比底部导航（已绑门店5栏 / 未绑门店自动精简4栏） === */}
        <nav
          aria-label="底部导航"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[460px] bg-[#FFFDF8]/98 backdrop-blur-md border-t-2 border-[#D4B47C]/70 px-1.5 py-1.5 shadow-[0_-4px_16px_rgba(31,24,19,0.12)]"
        >
          <div className={`grid gap-1 ${state.storeBound ? 'grid-cols-5' : 'grid-cols-4'}`}>
            {navItems.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setTab(item.key);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative flex flex-col items-center justify-center rounded-2xl py-1.5 transition active:scale-95 ${
                    active ? 'bg-[#A81F24] text-white shadow' : 'text-[#3E3024]'
                  }`}
                >
                  {item.badge && !active && (
                    <span className="absolute -top-1 right-1 rounded-full bg-[#C62B30] px-1.5 py-0.2 text-[0.62rem] font-extrabold text-white shadow">
                      {item.badge}
                    </span>
                  )}
                  {item.icon}
                  <span className="mt-0.5 text-xs font-extrabold whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {!state.hasCompletedWelcome && (
          <WelcomeModal initialName={state.ginsengName} onStart={game.completeWelcome} />
        )}

        {hatchModal && (
          <HatchCelebrateModal
            report={hatchModal}
            onClose={() => setHatchModal(null)}
            onGoBlessings={() => setTab('blessings')}
          />
        )}

        {settingsOpen && (
          <SettingsModal
            state={state}
            onClose={() => setSettingsOpen(false)}
            onSetTextScale={game.setTextScale}
            onToggleVoice={game.toggleVoice}
            onToggleSlowSpeech={game.toggleSlowSpeech}
            onToggleStoreBound={game.toggleStoreBound}
            onSetIdentity={game.setIdentity}
            onSetPoolRatio={game.setPoolRatio}
            onToggleDemoFast={game.toggleDemoFastMode}
            onResetDemo={game.resetDemo}
            onNotify={showNotify}
          />
        )}

        {activeCourse && (
          <VideoCoursePlayer
            lesson={activeCourse}
            allLessons={MINI_LESSONS}
            completedIds={state.completedLessonIds}
            onSelectLesson={(next) => setActiveCourse(next)}
            onComplete={handleCompleteCourse}
            onClose={() => setActiveCourse(null)}
          />
        )}
      </div>
    </div>
  );
}
