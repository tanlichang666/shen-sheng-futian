import React, { useState } from 'react';
import { BLESSING_MAP, MINI_LESSONS, QUIZ_BANK, type MiniLesson } from '../data/gameData';
import type { GameState } from '../store/useGameState';
import { CheckCircle2, Droplets, Volume2, X } from 'lucide-react';
import { soundEngine, type VoiceClipId } from '../utils/audio';

interface LearnTabProps {
  state: GameState;
  onCompleteLesson: (id: string, dew: number, isPrereq?: boolean) => void;
  onCompleteQuiz: (id: string) => void;
  onEveningSign: (note: string) => void;
  onJoinOffline: (type: 'charity' | 'banquet') => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

const SIMPLE_GOOD_DEEDS = [
  '今天夸一夸老伴或孩子',
  '给老友发一句平安问候',
  '感恩今天舒心的好时光',
];

const LESSON_CLIP_MAP: Record<string, VoiceClipId> = {
  'lesson-prereq': 'lesson_prereq',
  'lesson-2': 'lesson_2',
  'lesson-3': 'lesson_3',
  'lesson-4': 'lesson_4',
};

export const LearnTab: React.FC<LearnTabProps> = ({
  state,
  onCompleteLesson,
  onCompleteQuiz,
  onEveningSign,
  onJoinOffline,
  onNotify,
}) => {
  const [openLesson, setOpenLesson] = useState<MiniLesson | null>(null);
  const [quizIndex, setQuizIndex] = useState(() => {
    const idx = QUIZ_BANK.findIndex((q) => !state.answeredQuizIds.includes(q.id));
    return idx >= 0 ? idx : 0;
  });
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [pickedDeed, setPickedDeed] = useState(SIMPLE_GOOD_DEEDS[0]);

  const currentQuiz = QUIZ_BANK[quizIndex];
  const quizAlreadyDone = state.answeredQuizIds.includes(currentQuiz.id);

  const handleOpenLesson = (lesson: MiniLesson) => {
    soundEngine.playTap();
    setOpenLesson(lesson);
    const clip = LESSON_CLIP_MAP[lesson.id];
    if (clip) soundEngine.playClip(clip);
  };

  const handleQuizAnswer = (optIdx: number) => {
    setSelectedOpt(optIdx);
    const correct = optIdx === currentQuiz.answerIndex;
    setQuizFeedback({
      correct,
      text: correct ? '答对啦！+10 善缘露 +5 福气！' : '差一点点，换一个再点试试！',
    });
    if (correct) {
      soundEngine.playClip('quiz_right');
      if (!quizAlreadyDone) {
        onCompleteQuiz(currentQuiz.id);
        onNotify('答对啦！+10 善缘露 +5 福气！', 'success');
      }
    } else {
      soundEngine.playClip('quiz_wrong');
    }
  };

  return (
    <div className="space-y-4 pb-4">
      {/* 1. 听课领善缘露（大字清爽卡片） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">
            🎧 听一课 · 领善缘露
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4FA] px-3 py-1 text-base font-extrabold text-[#165277]">
            <Droplets className="h-4 w-4" />
            {state.dew}
          </span>
        </div>

        <div className="space-y-3">
          {MINI_LESSONS.slice(0, 3).map((lesson) => {
            const done = state.completedLessonIds.includes(lesson.id);
            const speaker = BLESSING_MAP[lesson.speakerId];
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleOpenLesson(lesson)}
                className={`w-full rounded-2xl p-3.5 border-2 text-left space-y-2.5 active:scale-[0.98] ${
                  lesson.isPrerequisite && !done
                    ? 'bg-[#FFF5E4] border-[#C62B30] animate-golden-pulse'
                    : 'bg-white border-[#DEC9A2]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={speaker.avatar}
                    alt={speaker.name}
                    className="h-14 w-14 rounded-full border-2 border-[#C89D53] shrink-0 object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-lg font-extrabold text-[#1F1813] leading-snug">
                      {lesson.isPrerequisite ? '先明因果，再种福田' : lesson.title.split('：')[1] || lesson.title}
                    </div>
                    <div className="mt-0.5 text-base font-extrabold text-[#2F5F3D]">
                      {speaker.name}主讲 · {done ? '✓ 已领完' : `+${lesson.dewReward} 善缘露`}
                    </div>
                  </div>
                </div>
                <div
                  className={`w-full rounded-xl py-2.5 text-center text-base font-extrabold ${
                    done ? 'bg-[#E7F1E8] text-[#224B2D]' : 'cinnabar-btn'
                  }`}
                >
                  {done ? '🔊 再听一遍' : `🔊 点我听课 · 领 +${lesson.dewReward} 露`}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 每日大字语音问答 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">❓ 答一题 +10露</h3>
          <button
            type="button"
            onClick={() => soundEngine.playClip(`quiz_${currentQuiz.id}` as VoiceClipId)}
            className="gold-btn rounded-full px-3.5 py-1.5 text-base font-extrabold flex items-center gap-1.5 active:scale-95"
          >
            <Volume2 className="h-5 w-5" />
            读题
          </button>
        </div>

        <p className="text-xl font-extrabold text-[#1F1813] leading-relaxed">{currentQuiz.question}</p>

        <div className="space-y-2.5">
          {currentQuiz.options.map((opt, idx) => {
            const isChosen = selectedOpt === idx;
            const isRight = idx === currentQuiz.answerIndex;
            let cls = 'bg-white border-[#D4B47C] text-[#1F1813]';
            if (isChosen && isRight) cls = 'bg-[#2F5F3D] border-[#2F5F3D] text-white';
            else if (isChosen && !isRight) cls = 'bg-[#FCE8E8] border-[#C62B30] text-[#9E1B20]';

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleQuizAnswer(idx)}
                className={`w-full rounded-2xl border-2 p-3.5 text-left text-lg font-extrabold transition active:scale-[0.98] ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {quizFeedback && (
          <div
            className={`rounded-2xl p-3 text-base font-extrabold text-center ${
              quizFeedback.correct ? 'bg-[#E7F1E8] text-[#224B2D]' : 'bg-[#FFF3D8] text-[#8A4809]'
            }`}
          >
            {quizFeedback.text}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setQuizIndex((quizIndex + 1) % QUIZ_BANK.length);
            setSelectedOpt(null);
            setQuizFeedback(null);
          }}
          className="w-full rounded-2xl bg-[#EFE6D4] py-3 text-base font-extrabold text-[#3E3024]"
        >
          换下一题 ({quizIndex + 1}/{QUIZ_BANK.length})
        </button>
      </section>

      {/* 3. 晚签写一善（3个大按钮，不用打字！） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">
          ✍️ 今日一善 +10露
        </h3>
        <div className="space-y-2">
          {SIMPLE_GOOD_DEEDS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setPickedDeed(d);
              }}
              className={`w-full rounded-2xl py-3 px-4 text-left text-lg font-extrabold border-2 ${
                pickedDeed === d ? 'bg-[#FFF3D8] border-[#A81F24] text-[#A81F24]' : 'bg-white border-[#DEC9A2] text-[#2B231D]'
              }`}
            >
              {pickedDeed === d ? '● ' : '○ '}
              {d}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={state.stepsDone.eveningSign}
          onClick={() => {
            onEveningSign(pickedDeed);
            onNotify('今日一善已打卡！+10 善缘露', 'success');
          }}
          className={`w-full rounded-2xl py-4 text-xl font-extrabold ${
            state.stepsDone.eveningSign ? 'bg-[#E5DEC9] text-[#7D6C5A]' : 'cinnabar-btn active:scale-95'
          }`}
        >
          {state.stepsDone.eveningSign ? '✓ 今日已打卡' : '点我打卡领 10 露'}
        </button>
      </section>

      {/* 4. 线下门店活动（2个大按钮） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-2xl font-extrabold text-[#1F1813]">📍 本周门店活动</h3>
        <div className="grid grid-cols-1 gap-3">
          <button
            type="button"
            disabled={state.communityJoined}
            onClick={() => {
              onJoinOffline('charity');
              onNotify('公益签到成功！+50 善缘露！', 'success');
            }}
            className={`rounded-2xl p-4 text-left flex items-center justify-between border-2 ${
              state.communityJoined ? 'bg-[#EFE6D4] border-[#D4C4A8] text-[#7D6C5A]' : 'bg-[#EBF4EC] border-[#2F5F3D]/50 text-[#1F1813]'
            }`}
          >
            <div>
              <div className="text-lg font-extrabold">♻️ 周六社区公益行</div>
              <div className="text-base font-bold text-[#2F5F3D]">扫码领 +50 善缘露</div>
            </div>
            <span className="rounded-xl bg-[#2F5F3D] px-3.5 py-2 text-base font-extrabold text-white shrink-0">
              {state.communityJoined ? '✓ 已签' : '签到'}
            </span>
          </button>

          <button
            type="button"
            disabled={state.banquetJoined}
            onClick={() => {
              onJoinOffline('banquet');
              onNotify('人参宴签到成功！送高级参籽×1 +40露！', 'success');
            }}
            className={`rounded-2xl p-4 text-left flex items-center justify-between border-2 ${
              state.banquetJoined ? 'bg-[#EFE6D4] border-[#D4C4A8] text-[#7D6C5A]' : 'bg-[#FFF6E5] border-[#D59F43] text-[#1F1813]'
            }`}
          >
            <div>
              <div className="text-lg font-extrabold">🍲 周日门店人参宴</div>
              <div className="text-base font-bold text-[#8A4809]">送高级参籽 +40 露</div>
            </div>
            <span className="rounded-xl bg-[#B68332] px-3.5 py-2 text-base font-extrabold text-white shrink-0">
              {state.banquetJoined ? '✓ 已签' : '签到'}
            </span>
          </button>
        </div>
      </section>

      {/* Big-Font Audio Lesson Modal */}
      {openLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1813]/75 p-4 backdrop-blur-xs">
          <div className="animate-unfurl w-full max-w-[420px] max-h-[90dvh] overflow-y-auto rounded-3xl scroll-card border-2 border-[#B68332] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={BLESSING_MAP[openLesson.speakerId].avatar}
                  alt=""
                  className="h-14 w-14 rounded-full border-2 border-[#A81F24]"
                />
                <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">
                  {BLESSING_MAP[openLesson.speakerId].name}主讲
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.stopSpeech();
                  setOpenLesson(null);
                }}
                className="rounded-full p-2 bg-[#EFE7D6]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const clip = LESSON_CLIP_MAP[openLesson.id];
                if (clip) soundEngine.playClip(clip);
              }}
              className="gold-btn w-full rounded-2xl py-3 text-lg font-extrabold flex items-center justify-center gap-2"
            >
              <Volume2 className="h-6 w-6" />
              重新语音播放
            </button>

            <div className="space-y-3 rounded-2xl bg-white p-4 border-2 border-[#E5D7BC] text-lg font-bold leading-relaxed text-[#1F1813]">
              {openLesson.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.stopSpeech();
                if (!state.completedLessonIds.includes(openLesson.id)) {
                  onCompleteLesson(openLesson.id, openLesson.dewReward, openLesson.isPrerequisite);
                  onNotify(`听完啦！+${openLesson.dewReward} 善缘露！`, 'success');
                }
                setOpenLesson(null);
              }}
              className="cinnabar-btn w-full rounded-2xl py-4 text-xl font-extrabold flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="h-6 w-6" />
              {state.completedLessonIds.includes(openLesson.id)
                ? '听完返回'
                : `我明白啦 · 领 +${openLesson.dewReward} 露`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
