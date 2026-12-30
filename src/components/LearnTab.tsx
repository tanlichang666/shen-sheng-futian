import React, { useState } from 'react';
import {
  BLESSING_MAP,
  EVENING_REFLECTION_PROMPTS,
  MINI_LESSONS,
  QUIZ_BANK,
  type MiniLesson,
} from '../data/gameData';
import type { GameState } from '../store/useGameState';
import { BookOpen, CheckCircle2, Droplets, HelpCircle, Heart, MapPin, Volume2, X } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface LearnTabProps {
  state: GameState;
  onCompleteLesson: (id: string, dew: number, isPrereq?: boolean) => void;
  onCompleteQuiz: (id: string) => void;
  onEveningSign: (note: string) => void;
  onJoinOffline: (type: 'charity' | 'banquet') => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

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
  const [noteInput, setNoteInput] = useState(state.eveningNote || EVENING_REFLECTION_PROMPTS[0]);

  const currentQuiz = QUIZ_BANK[quizIndex];
  const quizAlreadyDone = state.answeredQuizIds.includes(currentQuiz.id);

  const handleOpenLesson = (lesson: MiniLesson) => {
    soundEngine.playTap();
    setOpenLesson(lesson);
    soundEngine.speak(`${lesson.title}。${lesson.paragraphs.join(' ')}`);
  };

  const handleQuizAnswer = (optIdx: number) => {
    setSelectedOpt(optIdx);
    const correct = optIdx === currentQuiz.answerIndex;
    setQuizFeedback({
      correct,
      text: correct ? currentQuiz.explanation : '差一点点哦，再想想看，点另一个选项试试！',
    });
    if (correct) {
      soundEngine.speak(currentQuiz.explanation);
      if (!quizAlreadyDone) {
        onCompleteQuiz(currentQuiz.id);
        onNotify('答对啦！获赠 +10 善缘露 +5 福气值！', 'success');
      }
    } else {
      soundEngine.playTap();
      soundEngine.speak('没关系，咱们再选一次试试看！');
    }
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* 1. 善缘露说明横幅 */}
      <section className="rounded-3xl bg-gradient-to-r from-[#3B6B49] to-[#2F583B] p-4 text-white shadow-md">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs text-[#CBE9D2] font-bold">杜绝打卡流于形式 · 真修实得</div>
            <h2 className="mt-0.5 font-serif-cn text-2xl font-bold">听课问答 · 领「善缘露」</h2>
          </div>
          <div className="rounded-2xl bg-white/15 px-3 py-2 text-center backdrop-blur-xs shrink-0 whitespace-nowrap">
            <div className="text-[11px] text-[#DFF5E4]">现有善缘露</div>
            <div className="text-xl font-extrabold flex items-center justify-center gap-1">
              <Droplets className="h-4 w-4 text-[#9CE3FF]" />
              {state.dew}
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-[#E4F4E7] leading-relaxed">
          浇水、松土、除草、驱兽都用「善缘露」——每天听一节因果微课、答一道大字题、写一句晚签善行，善缘露源源不断！
        </p>
      </section>

      {/* 2. 置顶必修：前置因果规律微课 & 五福小剧场 */}
      <section className="scroll-card rounded-3xl p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
            <BookOpen className="h-5 w-5 text-[#A81F24]" />
            因果微课 & 五福小剧场
          </h3>
          <span className="text-xs font-bold text-[#3F6A4A]">点开即可语音听讲</span>
        </div>

        <div className="space-y-2.5">
          {MINI_LESSONS.map((lesson) => {
            const done = state.completedLessonIds.includes(lesson.id);
            const speaker = BLESSING_MAP[lesson.speakerId];
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleOpenLesson(lesson)}
                className={`w-full rounded-2xl p-3 border text-left flex items-center gap-3 transition active:scale-[0.98] ${
                  lesson.isPrerequisite && !done
                    ? 'bg-[#FFF5E4] border-2 border-[#C62B30] animate-golden-pulse'
                    : 'bg-white border-[#DEC9A2]'
                }`}
              >
                <img
                  src={speaker.avatar}
                  alt={speaker.name}
                  className="h-14 w-14 rounded-full border-2 border-[#C89D53] shrink-0 object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        lesson.isPrerequisite ? 'bg-[#A81F24] text-white' : 'bg-[#EFE6D4] text-[#6B502B]'
                      }`}
                    >
                      {lesson.tag}
                    </span>
                    <span className="text-xs font-bold text-[#3F6A4A]">+{lesson.dewReward} 善缘露</span>
                  </div>
                  <div className="mt-1 font-bold text-base text-[#2B231D] leading-snug">{lesson.title}</div>
                  <div className="text-xs text-[#6B5847] mt-0.5">
                    主讲：{speaker.name} · {lesson.duration}
                  </div>
                </div>
                <div className="shrink-0">
                  {done ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E7F1E8] px-2.5 py-1 text-xs font-bold text-[#2F5B3A]">
                      <CheckCircle2 className="h-4 w-4" /> 已听
                    </span>
                  ) : (
                    <span className="rounded-xl bg-[#A81F24] px-3 py-2 text-xs font-bold text-white">去听</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. 每日大字语音问答（福田心法 + 长白山人参百科，零医疗疗效宣传） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
            <HelpCircle className="h-5 w-5 text-[#B68332]" />
            每日大字问答
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => soundEngine.speak(`${currentQuiz.question}。${currentQuiz.options.join('。')}`)}
              className="rounded-full bg-[#FFF3D8] border border-[#D4A653] px-2.5 py-1 text-xs font-bold text-[#8A5410] flex items-center gap-1"
            >
              <Volume2 className="h-3.5 w-3.5" /> 读题
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setQuizIndex((quizIndex + 1) % QUIZ_BANK.length);
                setSelectedOpt(null);
                setQuizFeedback(null);
              }}
              className="rounded-full bg-[#EFE6D4] px-2.5 py-1 text-xs font-bold text-[#5C4B3B]"
            >
              换一题 ({quizIndex + 1}/{QUIZ_BANK.length})
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FFFDF8] border border-[#DEC9A2] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#E7F1E8] px-2.5 py-0.5 text-xs font-bold text-[#2F5B3A]">
              {currentQuiz.category}
            </span>
            <span className="text-xs font-bold text-[#A81F24]">
              {quizAlreadyDone ? '✓ 本题已领奖' : '答对领 +10 善缘露 +5 福气'}
            </span>
          </div>
          <p className="text-lg font-bold text-[#2B231D] leading-relaxed">{currentQuiz.question}</p>

          <div className="space-y-2">
            {currentQuiz.options.map((opt, idx) => {
              const isChosen = selectedOpt === idx;
              const isRight = idx === currentQuiz.answerIndex;
              let btnStyle = 'bg-[#FAF5EB] border-[#D4B47C]/70 text-[#2B231D]';
              if (isChosen && isRight) btnStyle = 'bg-[#3F6A4A] border-[#3F6A4A] text-white';
              else if (isChosen && !isRight) btnStyle = 'bg-[#FCE8E8] border-[#C62B30] text-[#9E1B20]';

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleQuizAnswer(idx)}
                  className={`w-full rounded-xl border-2 p-3 text-left text-base font-bold transition active:scale-[0.98] ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {quizFeedback && (
            <div
              className={`rounded-xl p-3 text-sm font-bold leading-relaxed ${
                quizFeedback.correct
                  ? 'bg-[#E7F1E8] text-[#264E30] border border-[#3F6A4A]/40'
                  : 'bg-[#FFF3D8] text-[#8E5611] border border-[#D4A653]'
              }`}
            >
              {quizFeedback.correct ? '🎉 ' : '💡 '}
              {quizFeedback.text}
            </div>
          )}
        </div>
      </section>

      {/* 4. 每日生活化修行晚签（防腻味 · 文化融入生活） */}
      <section className="scroll-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
              <Heart className="h-5 w-5 text-[#C62B30]" />
              晚签 · 写下今日一善
            </h3>
            <p className="text-xs text-[#6B5847]">把好德融入日常过日子，满级也不腻！</p>
          </div>
          <span className="rounded-full bg-[#FFF3D8] px-2.5 py-0.5 text-xs font-bold text-[#8E5611]">
            +10 善缘露
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EVENING_REFLECTION_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setNoteInput(prompt);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-bold border transition ${
                noteInput === prompt
                  ? 'bg-[#A81F24] text-white border-[#A81F24]'
                  : 'bg-white text-[#5C4B3B] border-[#D4B47C]'
              }`}
            >
              {prompt}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
          placeholder="点上面一句，或写下今天夸夸家人、感恩的小事…"
          className="w-full rounded-xl border-2 border-[#D4B47C] bg-white p-3 text-base font-bold text-[#2B231D] focus:border-[#A81F24] focus:outline-none"
        />

        <button
          type="button"
          disabled={state.stepsDone.eveningSign}
          onClick={() => {
            onEveningSign(noteInput);
            onNotify('今日晚签善行已记入功德录，+10 善缘露！', 'success');
          }}
          className={`w-full rounded-2xl py-3 text-base font-bold transition ${
            state.stepsDone.eveningSign ? 'bg-[#E5DEC9] text-[#857560]' : 'cinnabar-btn active:scale-95'
          }`}
        >
          {state.stepsDone.eveningSign ? '✓ 今日晚签已完成，福气满满' : '✨ 记录今日善行 · 领 10 善缘露'}
        </button>
      </section>

      {/* 5. 线下门店与社区公益活动（线上引流到店 O2O 钩子） */}
      <section className="scroll-card rounded-3xl p-4 space-y-2.5">
        <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] flex items-center gap-1.5">
          <MapPin className="h-5 w-5 text-[#3F6A4A]" />
          本周线下活动（到场扫码领大额善缘露）
        </h3>

        <div className="rounded-2xl bg-[#EBF4EC] border border-[#3F6A4A]/40 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-base text-[#264E30]">♻️ 周六上午 · 社区捡垃圾公益行</span>
            <span className="rounded-full bg-[#3F6A4A] px-2.5 py-0.5 text-xs font-bold text-white">+50露 +25贡献</span>
          </div>
          <p className="text-xs text-[#3D6346]">
            由祈福新村店福长带队，老友结伴散步做公益，现场扫码领 50 滴善缘露 + 公益勋章！
          </p>
          <button
            type="button"
            disabled={state.communityJoined}
            onClick={() => {
              onJoinOffline('charity');
              onNotify('模拟公益扫码签到成功！+50 善缘露 +25 贡献值！', 'success');
            }}
            className={`w-full rounded-xl py-2.5 text-sm font-bold ${
              state.communityJoined ? 'bg-white/70 text-[#5D7A64]' : 'pine-btn active:scale-95'
            }`}
          >
            {state.communityJoined ? '✓ 已完成本次公益签到' : '模拟现场扫码签到（体验 O2O 发露）'}
          </button>
        </div>

        <div className="rounded-2xl bg-[#FFF6E5] border border-[#D4A653]/60 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-base text-[#8A4F10]">🍲 周日下午 · 门店长白山人参宴品鉴会</span>
            <span className="rounded-full bg-[#B68332] px-2.5 py-0.5 text-xs font-bold text-white">送高级参籽!</span>
          </div>
          <p className="text-xs text-[#6B4A23]">
            免费品鉴长白山鲜参茶与人参美食，到场签到领 +40 善缘露 + 1 粒高级参籽 + 50 贡献值！
          </p>
          <button
            type="button"
            disabled={state.banquetJoined}
            onClick={() => {
              onJoinOffline('banquet');
              onNotify('模拟门店人参宴签到成功！获赠高级参籽×1、+40 善缘露、+50 贡献值！', 'success');
            }}
            className={`w-full rounded-xl py-2.5 text-sm font-bold ${
              state.banquetJoined ? 'bg-white/70 text-[#8A7557]' : 'gold-btn active:scale-95'
            }`}
          >
            {state.banquetJoined ? '✓ 已签到人参宴并获赠高级参籽' : '模拟人参宴签到（领高级参籽去培育台）'}
          </button>
        </div>
      </section>

      {/* Lesson Reader Modal */}
      {openLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B231D]/70 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="animate-unfurl w-full max-w-[420px] rounded-3xl scroll-card border-2 border-[#B68332] p-5 space-y-3.5 my-auto">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={BLESSING_MAP[openLesson.speakerId].avatar}
                  alt=""
                  className="h-12 w-12 rounded-full border-2 border-[#A81F24]"
                />
                <div>
                  <span className="text-xs font-bold text-[#A81F24]">{openLesson.tag}</span>
                  <h3 className="font-serif-cn text-xl font-bold text-[#2B231D] leading-snug">{openLesson.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.stopSpeech();
                  setOpenLesson(null);
                }}
                className="rounded-full p-2 bg-[#EFE7D6] shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => soundEngine.speak(openLesson.paragraphs.join(' '))}
              className="w-full rounded-xl bg-[#FFF3D8] border border-[#D4A653] py-2.5 text-sm font-bold text-[#8E5611] flex items-center justify-center gap-1.5"
            >
              <Volume2 className="h-4 w-4" />
              点击让{BLESSING_MAP[openLesson.speakerId].name}大声朗读给您听
            </button>

            <div className="space-y-3 rounded-2xl bg-white p-4 border border-[#E5D7BC] text-base leading-relaxed text-[#2B231D]">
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
                  onNotify(`听课完成！获赠 +${openLesson.dewReward} 善缘露！`, 'success');
                }
                setOpenLesson(null);
              }}
              className="cinnabar-btn w-full rounded-2xl py-3.5 text-lg font-bold"
            >
              {state.completedLessonIds.includes(openLesson.id)
                ? '已读完 · 返回'
                : `✓ 我听明白啦！领取 +${openLesson.dewReward} 善缘露`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
