import React, { useState } from 'react';
import { BLESSING_CHARACTERS } from './data/gameData';
import { useGameState, type HatchReport } from './store/useGameState';
import { WelcomeModal } from './components/WelcomeModal';
import { FarmTab } from './components/FarmTab';
import { StoreTreeTab } from './components/StoreTreeTab';
import { BlessingsTab } from './components/BlessingsTab';
import { LearnTab } from './components/LearnTab';
import { MineTab } from './components/MineTab';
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

  const navItems: { key: TabKey; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      key: 'farm',
      label: '福田',
      icon: <Sprout className="h-7 w-7" />,
      badge: readyPlotsCount > 0 ? '熟' : undefined,
    },
    {
      key: 'store',
      label: '门店',
      icon: <Trees className="h-7 w-7" />,
      badge: !state.morningBellClaimed ? '福' : undefined,
    },
    {
      key: 'blessings',
      label: '五福',
      icon: <Sparkles className="h-7 w-7" />,
      badge: canSynthNow ? '合' : canHatchNow ? '孵' : undefined,
    },
    {
      key: 'learn',
      label: '听课',
      icon: <BookOpen className="h-7 w-7" />,
      badge: !state.prereqDone ? '领' : undefined,
    },
    {
      key: 'mine',
      label: '领礼',
      icon: <Home className="h-7 w-7" />,
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#E8DFCE] flex justify-center">
      <div className="relative w-full max-w-[460px] min-h-screen rice-paper-bg shadow-2xl border-x border-[#D4B47C]/50 flex flex-col overflow-x-hidden">
        {/* === 极简大字顶栏：清爽无杂字，一眼看懂 === */}
        <header className="sticky top-0 z-30 bg-[#FAF5EB]/96 backdrop-blur-sm border-b-2 border-[#D4B47C]/60 px-2.5 pt-2.5 pb-2 shadow-xs">
          {/* Row 1: Logo + Title + 超大字 + 语音开关 */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <img
                src="./assets/logo-seal.png"
                alt="长白山人参"
                className="h-8 w-8 rounded-lg bg-white p-0.5 border border-[#A81F24]/30 shrink-0"
              />
              <span className="font-serif-cn text-xl font-extrabold text-[#A81F24] tracking-wide whitespace-nowrap">
                参生福田
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={game.toggleGiantText}
                className={`rounded-full px-2.5 py-1 text-sm font-extrabold border-2 transition active:scale-95 whitespace-nowrap ${
                  state.giantText
                    ? 'bg-[#A81F24] text-white border-[#A81F24]'
                    : 'bg-white text-[#2B231D] border-[#C89D53]'
                }`}
              >
                {state.giantText ? '超大字✓' : '超大字'}
              </button>
              <button
                type="button"
                onClick={game.toggleVoice}
                aria-label="语音开关"
                className={`rounded-full p-1.5 border-2 transition active:scale-95 ${
                  state.voiceOn
                    ? 'bg-[#E7F1E8] text-[#224B2D] border-[#3F6A4A]/60'
                    : 'bg-[#EFE6D4] text-[#7D6C5A] border-[#C8B28E]'
                }`}
              >
                {state.voiceOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Row 2: 善缘露 + 福气值 + 真人语音听指引 */}
          <div className="mt-2 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setTab('learn');
                }}
                className="flex items-center gap-1 rounded-full bg-[#E8F4FA] border-2 border-[#6BA5C7]/70 px-2.5 py-1 text-sm font-extrabold text-[#165277] active:scale-95 whitespace-nowrap"
              >
                <Droplets className="h-4 w-4 text-[#237AB0] shrink-0" />
                <span>露 {state.dew}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setTab('mine');
                }}
                className="flex items-center gap-1 rounded-full bg-[#FFF3DB] border-2 border-[#D59F43]/80 px-2.5 py-1 text-sm font-extrabold text-[#8A4809] active:scale-95 whitespace-nowrap"
              >
                <span>🏮 {state.fuqi}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={speakContextGuide}
              className="flex items-center gap-1 rounded-full bg-white border-2 border-[#C62B30] pl-1 pr-2.5 py-0.5 text-sm font-extrabold text-[#A81F24] shadow-xs active:scale-95 whitespace-nowrap shrink-0"
            >
              <img
                src="./assets/avatar-xiaofu.webp"
                alt="参小福"
                className="h-6 w-6 rounded-full object-cover border border-[#D4A653]"
              />
              <span>听指引</span>
            </button>
          </div>
        </header>

        {/* === 大字提示条 === */}
        {toast && (
          <div className="fixed top-[116px] left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[430px] pointer-events-none">
            <div
              className={`animate-unfurl rounded-2xl px-4 py-3 text-center text-base font-extrabold shadow-xl border-2 ${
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
        <main className="flex-1 px-3 pt-3 pb-[96px]">
          {tab === 'farm' && (
            <FarmTab
              state={state}
              onNavigate={(t) => setTab(t)}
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
              onCompleteLesson={game.completeLesson}
              onCompleteQuiz={game.completeQuiz}
              onEveningSign={game.submitEveningSign}
              onJoinOffline={game.joinOfflineEvent}
              onNotify={showNotify}
            />
          )}

          {tab === 'mine' && (
            <MineTab
              state={state}
              onSetIdentity={game.setIdentity}
              onBuyDecor={game.buyDecor}
              onRedeemGift={game.redeemGift}
              onToggleDelegation={game.toggleFamilyDelegation}
              onSetPoolRatio={game.setPoolRatio}
              onToggleDemoFast={game.toggleDemoFastMode}
              onResetDemo={game.resetDemo}
              onNotify={showNotify}
            />
          )}
        </main>

        {/* === 大字高对比底部五导航 === */}
        <nav
          aria-label="底部导航"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[460px] bg-[#FFFDF8]/98 backdrop-blur-md border-t-2 border-[#D4B47C]/70 px-1.5 py-1.5 shadow-[0_-4px_16px_rgba(31,24,19,0.1)]"
        >
          <div className="grid grid-cols-5 gap-1">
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
                  className={`relative flex flex-col items-center justify-center rounded-2xl py-2 transition active:scale-95 ${
                    active ? 'bg-[#A81F24] text-white shadow' : 'text-[#3E3024]'
                  }`}
                >
                  {item.badge && !active && (
                    <span className="absolute -top-1 right-1 rounded-full bg-[#C62B30] px-1.5 py-0.5 text-xs font-extrabold text-white shadow">
                      {item.badge}
                    </span>
                  )}
                  {item.icon}
                  <span className="mt-0.5 text-sm font-extrabold">{item.label}</span>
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
      </div>
    </div>
  );
}
