import React, { useState } from 'react';
import { BLESSING_MAP, MINI_LESSONS, QUIZ_BANK, type MiniLesson } from '../data/gameData';
import type { GameState } from '../store/useGameState';
import { Droplets, Play, Volume2 } from 'lucide-react';
import { soundEngine, type VoiceClipId } from '../utils/audio';

interface LearnTabProps {
  state: GameState;
  onOpenCourse: (lesson: MiniLesson) => void;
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

export const LearnTab: React.FC<LearnTabProps> = ({
  state,
  onOpenCourse,
  onCompleteQuiz,
  onEveningSign,
  onJoinOffline,
  onNotify,
}) => {
  const [quizIndex, setQuizIndex] = useState(() => {
    const idx = QUIZ_BANK.findIndex((q) => !state.answeredQuizIds.includes(q.id));
    return idx >= 0 ? idx : 0;
  });
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [pickedDeed, setPickedDeed] = useState(SIMPLE_GOOD_DEEDS[0]);

  const currentQuiz = QUIZ_BANK[quizIndex];
  const quizAlreadyDone = state.answeredQuizIds.includes(currentQuiz.id);
  const teacherLessons = MINI_LESSONS.filter((l) => l.mediaType === 'teacher-audio');
  const prereqLesson = MINI_LESSONS.find((l) => l.isPrerequisite);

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
      {/* 1. 缘觉老师真人原声 · 视频微课（核心主打！） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-serif-cn text-lg font-extrabold text-[#1F1813] whitespace-nowrap">
              🎬 缘觉老师 · 原声微课
            </h2>
            <p className="text-xs font-bold text-[#6B5847] mt-0.5">
              真人录音 · 超大字幕 · 听完领善缘露
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4FA] border border-[#6BA5C7]/60 px-2.5 py-1 text-sm font-extrabold text-[#165277] shrink-0 whitespace-nowrap">
            <Droplets className="h-4 w-4" />
            {state.dew}
          </span>
        </div>

        {/* 16:9 Featured Video Card (Teacher Episode 1) */}
        {teacherLessons[0] && (() => {
          const feat = teacherLessons[0];
          const done = state.completedLessonIds.includes(feat.id);
          return (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenCourse(feat);
              }}
              className="w-full overflow-hidden rounded-2xl border-2 border-[#A81F24]/75 bg-white shadow-md text-left active:scale-[0.98] transition"
            >
              <div className="relative aspect-video w-full bg-[#1F1813] overflow-hidden">
                <img
                  src={feat.coverImg || './assets/scene-main.webp'}
                  alt={feat.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/15" />
                <span className="absolute left-2.5 top-2.5 rounded-md bg-[#A81F24] px-2 py-0.5 text-xs font-extrabold text-white shadow">
                  真人原声 · {feat.duration}
                </span>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-13 w-13 items-center justify-center rounded-full bg-[#A81F24]/92 border-2 border-[#FCE4B3] shadow-xl">
                    <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                  </div>
                </div>
                <div className="absolute inset-x-3 bottom-2 text-base font-extrabold text-[#FFF9E6] drop-shadow leading-snug">
                  {feat.title.replace('缘觉老师讲《道德经》：', '')}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#FFF9ED]">
                <span className="text-xs font-extrabold text-[#4A3B2E]">
                  缘觉老师主讲 · 含同步大字字幕
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap ${
                  done ? 'bg-[#E7F1E8] text-[#224B2D]' : 'bg-[#A81F24] text-white'
                }`}>
                  {done ? '✓ 再看一遍' : `+${feat.dewReward} 露`}
                </span>
              </div>
            </button>
          );
        })()}

        {/* Rest of Teacher Episodes + Prereq */}
        <div className="space-y-2.5">
          {[...teacherLessons.slice(1), ...(prereqLesson ? [prereqLesson] : [])].map((lesson) => {
            const done = state.completedLessonIds.includes(lesson.id);
            const speaker = BLESSING_MAP[lesson.speakerId];
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onOpenCourse(lesson);
                }}
                className={`w-full rounded-2xl p-2.5 border-2 text-left flex items-center gap-2.5 active:scale-[0.98] transition ${
                  lesson.isPrerequisite && !done
                    ? 'bg-[#FFF5E4] border-[#C62B30]'
                    : 'bg-white border-[#DEC9A2]'
                }`}
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-[#241B14]">
                  <img
                    src={lesson.coverImg || speaker.sprite}
                    alt={lesson.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/28 flex items-center justify-center">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#A81F24]/92 text-white">
                      <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                    </span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-extrabold text-[#1F1813] leading-snug line-clamp-2">
                    {lesson.title.replace('缘觉老师讲《道德经》：', '')}
                  </div>
                  <div className="mt-1 flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#6B5847]">
                      {lesson.teacherName || speaker.name} · {lesson.duration}
                    </span>
                    <span className={`rounded-full px-2 py-px text-[0.66rem] font-extrabold ${
                      done ? 'bg-[#E7F1E8] text-[#224B2D]' : 'bg-[#FFF2D1] text-[#A81F24]'
                    }`}>
                      {done ? '✓ 已领' : `+${lesson.dewReward}露`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 每日大字语音问答 */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">❓ 答一题 +10露</h3>
          <button
            type="button"
            onClick={() => soundEngine.playClip(`quiz_${currentQuiz.id}` as VoiceClipId)}
            className="gold-btn rounded-full px-3 py-1.5 text-sm font-extrabold flex items-center gap-1 active:scale-95 whitespace-nowrap"
          >
            <Volume2 className="h-4 w-4" />
            读题
          </button>
        </div>

        <p className="text-lg font-extrabold text-[#1F1813] leading-relaxed">{currentQuiz.question}</p>

        <div className="space-y-2">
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
                className={`w-full rounded-2xl border-2 p-3 text-left text-base font-extrabold transition active:scale-[0.98] ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {quizFeedback && (
          <div
            className={`rounded-2xl p-2.5 text-sm font-extrabold text-center ${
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
          className="w-full rounded-2xl bg-[#EFE6D4] py-2.5 text-sm font-extrabold text-[#3E3024]"
        >
          换下一题 ({quizIndex + 1}/{QUIZ_BANK.length})
        </button>
      </section>

      {/* 3. 晚签写一善（3个大按钮，不用打字） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">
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
              className={`w-full rounded-2xl py-2.5 px-3.5 text-left text-base font-extrabold border-2 ${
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
          className={`w-full rounded-2xl py-3.5 text-lg font-extrabold ${
            state.stepsDone.eveningSign ? 'bg-[#E5DEC9] text-[#7D6C5A]' : 'cinnabar-btn active:scale-95'
          }`}
        >
          {state.stepsDone.eveningSign ? '✓ 今日已打卡' : '点我打卡领 10 露'}
        </button>
      </section>

      {/* 4. 线下门店活动（仅绑定门店时凸显） */}
      {state.storeBound && (
        <section className="scroll-card rounded-3xl p-4 space-y-3">
          <h3 className="font-serif-cn text-xl font-extrabold text-[#1F1813]">📍 本周门店活动</h3>
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              disabled={state.communityJoined}
              onClick={() => {
                onJoinOffline('charity');
                onNotify('公益签到成功！+50 善缘露！', 'success');
              }}
              className={`rounded-2xl p-3.5 text-left flex items-center justify-between gap-2 border-2 ${
                state.communityJoined ? 'bg-[#EFE6D4] border-[#D4C4A8] text-[#7D6C5A]' : 'bg-[#EBF4EC] border-[#2F5F3D]/50 text-[#1F1813]'
              }`}
            >
              <div className="min-w-0">
                <div className="text-base font-extrabold">♻️ 周六社区公益行</div>
                <div className="text-xs font-bold text-[#2F5F3D]">扫码领 +50 善缘露</div>
              </div>
              <span className="rounded-xl bg-[#2F5F3D] px-3 py-1.5 text-sm font-extrabold text-white shrink-0">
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
              className={`rounded-2xl p-3.5 text-left flex items-center justify-between gap-2 border-2 ${
                state.banquetJoined ? 'bg-[#EFE6D4] border-[#D4C4A8] text-[#7D6C5A]' : 'bg-[#FFF6E5] border-[#D59F43] text-[#1F1813]'
              }`}
            >
              <div className="min-w-0">
                <div className="text-base font-extrabold">🍲 周日门店人参宴</div>
                <div className="text-xs font-bold text-[#8A4809]">送高级参籽 +40 露</div>
              </div>
              <span className="rounded-xl bg-[#B68332] px-3 py-1.5 text-sm font-extrabold text-white shrink-0">
                {state.banquetJoined ? '✓ 已签' : '签到'}
              </span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
