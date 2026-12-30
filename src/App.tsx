import React, { useState } from 'react';
import { BLESSING_CHARACTERS, IDENTITY_LEVELS } from './data/gameData';
import { getMainStage, useGameState, type HatchReport } from './store/useGameState';
import { WelcomeModal } from './components/WelcomeModal';
import { FarmTab } from './components/FarmTab';
import { StoreTreeTab } from './components/StoreTreeTab';
import { BlessingsTab } from './components/BlessingsTab';
import { LearnTab } from './components/LearnTab';
import { MineTab } from './components/MineTab';
import { HatchCelebrateModal } from './components/VoiceAndModals';
import { soundEngine } from './utils/audio';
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
    }, 3200);
  };

  const uniqueBlessings = BLESSING_CHARACTERS.filter((c) => (state.blessingCards[c.id] || 0) > 0).length;
  const readyPlotsCount = state.plots.filter((p) => p.unlocked && p.status === 'ready').length;
  const canHatchNow = state.mainHatchProgress >= 100;
  const canSynthNow = uniqueBlessings === 5;
  const { current: mainStage } = getMainStage(state.mainNutrientTotal);

  const speakContextGuide = () => {
    if (!state.voiceOn) {
      game.toggleVoice();
      return;
    }
    soundEngine.playTap();
    if (tab === 'farm') {
      const harvestHint =
        readyPlotsCount > 0
          ? `您有${readyPlotsCount}块参田已经熟透啦，点一下就能丰收！`
          : '点下方的大按钮，用善缘露浇水松土就能帮参苗长大！';
      const hatchHint = canHatchNow ? '您的永久主参养分也满一百啦，点金色按钮就能孵化新五福！' : '';
      soundEngine.speak(
        `您好呀！您的永久主参「${state.ginsengName}」现在是${mainStage.level}级${mainStage.name}，永远不会降级。现有善缘露${state.dew}滴，福气值${state.fuqi}点。${harvestHint}${hatchHint}`
      );
    } else if (tab === 'store') {
      soundEngine.speak(
        `这里是${state.storeName}的门店主参大榕树，名字叫${state.storeTotem}。布施越多大树越壮，全店会员收成加百分之三！可以点挂朱红福签和领晨钟福包哦！`
      );
    } else if (tab === 'blessings') {
      soundEngine.speak(
        `您已经集齐了${uniqueBlessings}位新五福参灵！好德是因，富贵、康宁、长寿、智慧是果。集齐五位就能一键合成参大壮，去门店免费换大礼盒和五福收藏摆件！`
      );
    } else if (tab === 'learn') {
      soundEngine.speak(
        '这里是听课问答页！点开置顶的因果规律微课，听完马上领三十滴善缘露；答对一道大字问答再领十滴善缘露！'
      );
    } else {
      soundEngine.speak(
        `这里是您的福田花坊！您有${state.fuqi}点可用福气值，可以免费生成核销码去${state.storeName}领长白山热参茶和试听课，全程不收一分钱！`
      );
    }
  };

  const navItems: { key: TabKey; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    {
      key: 'farm',
      label: '福田',
      icon: <Sprout className="h-6 w-6" />,
      badge: readyPlotsCount > 0 ? '熟' : undefined,
    },
    {
      key: 'store',
      label: '门店树',
      icon: <Trees className="h-6 w-6" />,
      badge: !state.morningBellClaimed ? '福' : undefined,
    },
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
      badge: !state.prereqDone ? '+30' : undefined,
    },
    {
      key: 'mine',
      label: '我的',
      icon: <Home className="h-6 w-6" />,
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#E8DFCE] flex justify-center">
      {/* Centered Mobile-First H5 Container (full-width on phone, sleek 460px scroll frame on PC) */}
      <div className="relative w-full max-w-[460px] min-h-screen rice-paper-bg shadow-2xl border-x border-[#D4B47C]/45 flex flex-col">
        {/* === TOP STICKY HEADER (适老大字 + 巨字/语音一键切换 + 资源直读) === */}
        <header className="sticky top-0 z-30 bg-[#FAF5EB]/95 backdrop-blur-sm border-b-2 border-[#D4B47C]/50 px-3 pt-2.5 pb-2 shadow-xs">
          {/* Row 1: Brand + Role + Elderly Quick Toggles */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="./assets/logo-seal.png"
                alt="长白山人参"
                className="h-8 w-8 rounded-lg bg-white p-0.5 border border-[#A81F24]/25 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif-cn text-lg font-extrabold text-[#A81F24] tracking-wide truncate">
                    参生福田
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setTab('mine');
                    }}
                    className="rounded-full bg-[#A81F24]/10 border border-[#A81F24]/30 px-2 py-0.5 text-[11px] font-bold text-[#A81F24] shrink-0"
                  >
                    {IDENTITY_LEVELS[state.identity].short}
                  </button>
                </div>
              </div>
            </div>

            {/* Elderly Toggles: 巨字模式 / 静音 */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={game.toggleGiantText}
                className={`rounded-full px-2.5 py-1 text-xs font-extrabold border transition active:scale-95 whitespace-nowrap ${
                  state.giantText
                    ? 'bg-[#A81F24] text-white border-[#A81F24]'
                    : 'bg-[#FFFDF8] text-[#5C4B3B] border-[#C89D53]'
                }`}
              >
                {state.giantText ? '巨字✓' : '巨字'}
              </button>
              <button
                type="button"
                onClick={game.toggleVoice}
                aria-label="切换语音开关"
                className={`rounded-full p-1.5 border transition active:scale-95 ${
                  state.voiceOn
                    ? 'bg-[#E7F1E8] text-[#2F5B3A] border-[#3F6A4A]/50'
                    : 'bg-[#EFE6D4] text-[#857560] border-[#C8B28E]'
                }`}
              >
                {state.voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Row 2: Resource Pills (善缘露 + 福气值) + 参小福一键语音播报 (Spacious even in 巨字 mode!) */}
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setTab('learn');
                }}
                className="flex items-center gap-1 rounded-full bg-[#E8F4FA] border border-[#6BA5C7]/55 px-2.5 py-1 text-xs font-extrabold text-[#1E5C82] active:scale-95 whitespace-nowrap"
              >
                <Droplets className="h-3.5 w-3.5 text-[#2B82B8] shrink-0" />
                <span>善缘露 {state.dew}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setTab('mine');
                }}
                className="flex items-center gap-1 rounded-full bg-[#FFF3DB] border border-[#D59F43]/70 px-2.5 py-1 text-xs font-extrabold text-[#9A5610] active:scale-95 whitespace-nowrap"
              >
                <span>🏮 福气 {state.fuqi}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={speakContextGuide}
              aria-label="参小福语音播报"
              className="flex items-center gap-1 rounded-full bg-[#FFFDF8] border border-[#C62B30]/75 pl-0.5 pr-2.5 py-0.5 text-xs font-extrabold text-[#A81F24] shadow-xs active:scale-95 whitespace-nowrap shrink-0"
            >
              <img
                src="./assets/avatar-xiaofu.webp"
                alt="参小福"
                className="h-6 w-6 rounded-full object-cover border border-[#D4A653]"
              />
              <span>听播报</span>
            </button>
          </div>
        </header>

        {/* === TOAST NOTIFICATION BAR === */}
        {toast && (
          <div className="fixed top-[104px] left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[430px] pointer-events-none">
            <div
              className={`animate-unfurl rounded-2xl px-4 py-2.5 text-center text-sm font-bold shadow-lg border ${
                toast.type === 'success'
                  ? 'bg-[#2E5B3A] text-white border-[#82C994]'
                  : toast.type === 'warn'
                    ? 'bg-[#A81F24] text-white border-[#F7B5B7]'
                    : 'bg-[#2B231D] text-[#FFF8EB] border-[#D59F43]'
              }`}
            >
              {toast.text}
            </div>
          </div>
        )}

        {/* === MAIN SCROLLABLE CONTENT === */}
        <main className="flex-1 px-3 pt-3 pb-[88px]">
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
              onClaimOrder={game.claimOrder}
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

        {/* === BOTTOM 5-TAB NAVIGATION BAR (适老高对比大按钮) === */}
        <nav
          aria-label="主导航"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[460px] bg-[#FFFDF8]/98 backdrop-blur-md border-t-2 border-[#D4B47C]/65 px-1.5 py-1.5 shadow-[0_-4px_16px_rgba(43,35,29,0.08)]"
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
                  className={`relative flex flex-col items-center justify-center rounded-2xl py-1.5 transition active:scale-95 ${
                    active
                      ? 'bg-[#A81F24] text-white shadow-sm'
                      : 'text-[#5C4B3B] hover:bg-[#F5ECE0]'
                  }`}
                >
                  {item.badge && !active && (
                    <span className="absolute -top-1 right-1 rounded-full bg-[#C62B30] px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                      {item.badge}
                    </span>
                  )}
                  {item.icon}
                  <span className="mt-0.5 text-xs font-extrabold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* === FIRST-VISIT WELCOME & NAMING SCROLL === */}
        {!state.hasCompletedWelcome && (
          <WelcomeModal initialName={state.ginsengName} onStart={game.completeWelcome} />
        )}

        {/* === HATCH CELEBRATION MODAL === */}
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
