import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BLESSING_MAP, type MiniLesson } from '../data/gameData';
import {
  CheckCircle2,
  ListVideo,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface VideoCoursePlayerProps {
  lesson: MiniLesson;
  allLessons: MiniLesson[];
  completedIds: string[];
  onSelectLesson: (lesson: MiniLesson) => void;
  onComplete: (lesson: MiniLesson) => void;
  onClose: () => void;
}

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export const VideoCoursePlayer: React.FC<VideoCoursePlayerProps> = ({
  lesson,
  allLessons,
  completedIds,
  onSelectLesson,
  onComplete,
  onClose,
}) => {
  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const autoDoneRef = useRef<Record<string, boolean>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(lesson.durationSec || 90);
  const [playbackRate, setPlaybackRate] = useState<0.85 | 1.0>(1.0);
  const [showSubs, setShowSubs] = useState(true);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [hasError, setHasError] = useState(false);

  const isCompleted = completedIds.includes(lesson.id);
  const isVideoFile = Boolean(lesson.videoUrl);
  const mediaSrc = lesson.videoUrl || lesson.audioUrl || '';
  const speaker = BLESSING_MAP[lesson.speakerId];

  const stageImages = useMemo(
    () =>
      lesson.stageImages && lesson.stageImages.length > 0
        ? lesson.stageImages
        : [lesson.coverImg || './assets/scene-main.webp'],
    [lesson]
  );

  // Stop background soundEngine voice clips when video player takes over
  useEffect(() => {
    soundEngine.stopSpeech();
    return () => {
      const el = mediaRef.current;
      if (el) {
        try {
          el.pause();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Reset playback cleanly when switching episodes
  useEffect(() => {
    setCurrentTime(0);
    setDuration(lesson.durationSec || 90);
    setImgIdx(0);
    setHasError(false);
    const el = mediaRef.current;
    if (el && mediaSrc) {
      el.currentTime = 0;
      el.playbackRate = playbackRate;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
  }, [lesson.id, mediaSrc]);

  useEffect(() => {
    if (mediaRef.current) {
      mediaRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Slowly cycle animated ink-wash illustrations like a real lecture video
  useEffect(() => {
    if (!isPlaying || isVideoFile || stageImages.length <= 1) return;
    const timer = window.setInterval(() => {
      setImgIdx((i) => (i + 1) % stageImages.length);
    }, 11000);
    return () => window.clearInterval(timer);
  }, [isPlaying, isVideoFile, stageImages.length]);

  // Current active subtitle cue
  const activeCue = useMemo(() => {
    if (!lesson.subtitles || lesson.subtitles.length === 0) return null;
    const hit = lesson.subtitles.find(
      (c) => currentTime >= c.start && currentTime < c.end
    );
    if (hit) return hit;
    if (currentTime <= 0.1) return lesson.subtitles[0];
    return lesson.subtitles[lesson.subtitles.length - 1];
  }, [lesson.subtitles, currentTime]);

  const togglePlay = () => {
    const el = mediaRef.current;
    if (!el) return;
    soundEngine.playTap();
    if (el.paused) {
      soundEngine.stopSpeech();
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const skipBy = (delta: number) => {
    const el = mediaRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(duration || 100, el.currentTime + delta));
    el.currentTime = next;
    setCurrentTime(next);
    soundEngine.playTap();
  };

  const handleSeek = (val: number) => {
    const el = mediaRef.current;
    setCurrentTime(val);
    if (el) el.currentTime = val;
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLMediaElement>) => {
    const el = e.currentTarget;
    setCurrentTime(el.currentTime);
    if (el.duration && Number.isFinite(el.duration)) {
      setDuration(el.duration);
      // Auto-complete at >=92% listened so elders get rewarded effortlessly!
      if (!isCompleted && !autoDoneRef.current[lesson.id] && el.currentTime / el.duration >= 0.92) {
        autoDoneRef.current[lesson.id] = true;
        onComplete(lesson);
      }
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    if (!isCompleted && !autoDoneRef.current[lesson.id]) {
      autoDoneRef.current[lesson.id] = true;
      onComplete(lesson);
    }
  };

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const teacherLabel = lesson.teacherName || speaker.name;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#1A1410] text-[#FFF9EE] overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#241B14] border-b border-[#B68332]/40 shrink-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="shrink-0 rounded-md bg-[#A81F24] px-2 py-0.5 text-[0.68rem] font-extrabold text-white">
              {lesson.mediaType === 'teacher-audio' ? '缘觉老师原声' : '视频微课'}
            </span>
            <span className="truncate text-sm font-extrabold text-[#F5E0B3]">
              {lesson.chapterLabel || lesson.tag}
            </span>
          </div>
          <h2 className="mt-0.5 truncate font-serif-cn text-base font-extrabold text-white">
            {lesson.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            mediaRef.current?.pause();
            onClose();
          }}
          aria-label="关闭课程播放器"
          className="shrink-0 rounded-full bg-white/12 p-2 text-white hover:bg-white/20 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Stage + Controls + Transcript */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[460px] flex flex-col min-h-full">
          {/* 16:9 HD Ink-Wash Video Course Stage */}
          <div
            onClick={togglePlay}
            className="relative w-full aspect-video bg-[#110D0A] overflow-hidden cursor-pointer select-none shrink-0"
          >
            {isVideoFile ? (
              <video
                ref={mediaRef as React.RefObject<HTMLVideoElement>}
                src={lesson.videoUrl}
                poster={lesson.coverImg}
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  if (Number.isFinite(e.currentTarget.duration)) {
                    setDuration(e.currentTarget.duration);
                  }
                }}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleEnded}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={() => setHasError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <img
                  key={stageImages[imgIdx]}
                  src={stageImages[imgIdx]}
                  alt={lesson.title}
                  className={`h-full w-full object-cover transition-opacity duration-700 ${
                    isPlaying ? 'animate-ken-burns' : 'scale-105'
                  }`}
                />
                {/* Warm ink vignette so captions pop effortlessly */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120C]/92 via-[#1A120C]/20 to-[#1A120C]/45" />

                {/* Floating golden dust particles */}
                {isPlaying && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <span className="animate-sparkle absolute left-[18%] bottom-[28%] h-2 w-2 rounded-full bg-[#FBE29D]" />
                    <span
                      className="animate-sparkle absolute left-[52%] bottom-[38%] h-1.5 w-1.5 rounded-full bg-[#FBE29D]"
                      style={{ animationDelay: '0.9s' }}
                    />
                    <span
                      className="animate-sparkle absolute right-[20%] bottom-[30%] h-2 w-2 rounded-full bg-[#FBE29D]"
                      style={{ animationDelay: '1.7s' }}
                    />
                  </div>
                )}

                {/* Audio track element (hidden, drives audio + controls) */}
                <audio
                  ref={mediaRef as React.RefObject<HTMLAudioElement>}
                  src={lesson.audioUrl}
                  preload="metadata"
                  onLoadedMetadata={(e) => {
                    if (Number.isFinite(e.currentTarget.duration)) {
                      setDuration(e.currentTarget.duration);
                    }
                  }}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={handleEnded}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setHasError(true)}
                />
              </>
            )}

            {/* Top-left speaker pill + audio equalizer */}
            <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-2 rounded-full bg-black/55 border border-[#E8D5A8]/45 pl-1 pr-3 py-1 backdrop-blur-xs">
              <img
                src={speaker.avatar}
                alt={teacherLabel}
                className="h-7 w-7 rounded-full object-cover border border-[#E8D5A8]"
              />
              <span className="text-xs font-extrabold text-[#FFF6DE]">{teacherLabel}主讲</span>
              <div className="flex items-end gap-[2px] h-3.5 ml-0.5">
                {[0, 0.2, 0.4, 0.1].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-[3px] rounded-full bg-[#F7C666] h-full ${
                      isPlaying ? 'animate-wave-bar' : 'scale-y-30 opacity-60'
                    }`}
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
            </div>

            {/* Center play icon overlay when paused */}
            {!isPlaying && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#A81F24]/92 border-2 border-[#FCE4B3] shadow-2xl">
                  <Play className="h-8 w-8 text-white fill-white ml-1" />
                </div>
              </div>
            )}

            {/* On-Video Huge Clear Subtitle */}
            {showSubs && activeCue && (
              <div className="pointer-events-none absolute inset-x-2 bottom-2.5 text-center">
                <span className="inline-block rounded-xl bg-black/72 px-3 py-1.5 text-base font-extrabold leading-snug text-[#FFF8DC] shadow-lg">
                  {activeCue.text}
                </span>
              </div>
            )}

            {hasError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80 px-4 text-center text-sm font-bold text-[#FCE4B3]">
                音频加载稍慢，请点击重试或检查网络。
              </div>
            )}
          </div>

          {/* Elder-friendly Giant Controls Panel */}
          <div className="bg-[#231A14] border-b border-[#B68332]/35 px-4 py-3.5 space-y-3">
            {/* Scrubber + Timestamps */}
            <div className="space-y-1">
              <input
                type="range"
                min={0}
                max={Math.max(1, duration)}
                step={0.5}
                value={Math.min(currentTime, duration)}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                aria-label="播放进度"
                className="course-scrubber w-full"
                style={{
                  background: `linear-gradient(to right, #D8A143 0%, #CC2D32 ${pct}%, #4A392C ${pct}%, #4A392C 100%)`,
                }}
              />
              <div className="flex items-center justify-between text-xs font-extrabold tabular-nums text-[#E8D5A8]">
                <span>{fmtTime(currentTime)}</span>
                <span>{fmtTime(duration)}</span>
              </div>
            </div>

            {/* Big Play / Rewind 15s / Forward 15s */}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => skipBy(-15)}
                className="flex flex-col items-center justify-center rounded-2xl bg-white/10 border border-[#E8D5A8]/25 px-3.5 py-2 text-[#FFF3D8] active:scale-95"
              >
                <RotateCcw className="h-5 w-5" />
                <span className="text-[0.65rem] font-extrabold mt-0.5">退15秒</span>
              </button>

              <button
                type="button"
                onClick={togglePlay}
                className="cinnabar-btn flex h-15 w-15 items-center justify-center rounded-full border-2 border-[#FCE4B3]/80 active:scale-95"
                aria-label={isPlaying ? '暂停' : '播放'}
              >
                {isPlaying ? (
                  <Pause className="h-7 w-7 text-white fill-white" />
                ) : (
                  <Play className="h-7 w-7 text-white fill-white ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => skipBy(15)}
                className="flex flex-col items-center justify-center rounded-2xl bg-white/10 border border-[#E8D5A8]/25 px-3.5 py-2 text-[#FFF3D8] active:scale-95"
              >
                <RotateCw className="h-5 w-5" />
                <span className="text-[0.65rem] font-extrabold mt-0.5">进15秒</span>
              </button>
            </div>

            {/* Speed / Subtitle / Episode List */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setPlaybackRate((r) => (r === 1.0 ? 0.85 : 1.0));
                }}
                className={`rounded-xl py-2 text-xs font-extrabold border ${
                  playbackRate === 0.85
                    ? 'bg-[#D8A143] text-[#1F1813] border-[#FCE4B3]'
                    : 'bg-white/10 text-[#F5E0B3] border-white/15'
                }`}
              >
                {playbackRate === 0.85 ? '慢速 0.85×' : '正常 1.0×'}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setShowSubs((s) => !s);
                }}
                className={`rounded-xl py-2 text-xs font-extrabold border flex items-center justify-center gap-1 ${
                  showSubs
                    ? 'bg-[#2F5F3D] text-white border-[#82C994]/60'
                    : 'bg-white/10 text-[#F5E0B3] border-white/15'
                }`}
              >
                <Subtitles className="h-4 w-4" />
                字幕{showSubs ? '开' : '关'}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setShowPlaylist((p) => !p);
                }}
                className={`rounded-xl py-2 text-xs font-extrabold border flex items-center justify-center gap-1 ${
                  showPlaylist
                    ? 'bg-[#A81F24] text-white border-[#FCE4B3]'
                    : 'bg-white/10 text-[#F5E0B3] border-white/15'
                }`}
              >
                <ListVideo className="h-4 w-4" />
                选集({allLessons.length})
              </button>
            </div>
          </div>

          {/* Episode Switcher Drawer */}
          {showPlaylist && (
            <div className="bg-[#2D221A] border-b border-[#B68332]/40 p-3 space-y-2 animate-unfurl">
              <div className="text-xs font-extrabold text-[#F5E0B3]">点击切换课程：</div>
              {allLessons.map((item, idx) => {
                const active = item.id === lesson.id;
                const done = completedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      onSelectLesson(item);
                      setShowPlaylist(false);
                    }}
                    className={`w-full rounded-xl px-3 py-2.5 text-left flex items-center justify-between gap-2 border ${
                      active
                        ? 'bg-[#A81F24] border-[#FCE4B3] text-white'
                        : 'bg-white/8 border-white/12 text-[#FFF3D8]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-extrabold">
                        第{idx + 1}集 · {item.title.replace(/^.*?：/, '')}
                      </div>
                      <div className="text-xs text-[#F5E0B3]/85 font-bold mt-0.5">
                        {item.duration} · {done ? '✓ 已领善缘露' : `+${item.dewReward} 善缘露`}
                      </div>
                    </div>
                    {active && <Play className="h-4 w-4 shrink-0 fill-white" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Big-Font Reading Card & Claim Button */}
          <div className="flex-1 bg-[#FAF5EB] text-[#1F1813] p-4 space-y-3.5">
            <div className="rounded-2xl bg-white border-2 border-[#DEC9A2] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#A81F24] whitespace-nowrap">📜 本节大字讲义</span>
                <span className="text-xs font-extrabold text-[#2F5F3D] whitespace-nowrap">
                  {lesson.mediaType === 'teacher-audio' ? '点字幕跳播' : '同步跟读'}
                </span>
              </div>

              {lesson.subtitles && lesson.subtitles.length > 0 ? (
                <div className="max-h-[210px] overflow-y-auto space-y-1.5 pr-1">
                  {lesson.subtitles.map((cue, idx) => {
                    const isActive = activeCue === cue;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSeek(cue.start)}
                        className={`w-full text-left rounded-xl px-2.5 py-1.5 text-base font-bold leading-relaxed transition ${
                          isActive
                            ? 'bg-[#FFF2D1] text-[#A81F24] border border-[#D4A653]'
                            : 'text-[#3A2D22] hover:bg-[#FAF5EB]'
                        }`}
                      >
                        <span className="mr-1.5 text-xs font-extrabold tabular-nums text-[#8A6138]">
                          {fmtTime(cue.start)}
                        </span>
                        {cue.text}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2 text-base font-bold leading-relaxed text-[#2B231D]">
                  {lesson.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isCompleted) {
                  onComplete(lesson);
                }
                mediaRef.current?.pause();
                onClose();
              }}
              className="cinnabar-btn w-full rounded-2xl py-3.5 text-lg font-extrabold flex items-center justify-center gap-2 active:scale-95"
            >
              <CheckCircle2 className="h-5 w-5" />
              {isCompleted
                ? '✓ 已领奖励，返回继续种参'
                : `学完领 +${lesson.dewReward} 善缘露`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
