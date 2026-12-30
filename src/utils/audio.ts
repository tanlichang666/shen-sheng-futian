// Real Human Neural Voice Player (45 pre-recorded MP3 clips, 100% accurate "参=shēn" pronunciation!)
// + Web Audio gentle Chinese pentatonic sound effects + Polyphone-safe Web Speech fallback
// Zero external CDN requests — instant in Mainland China & WeChat mobile browser!

export type VoiceClipId =
  | 'welcome'
  | 'start_farm'
  | 'guide_farm'
  | 'guide_store'
  | 'guide_blessings'
  | 'guide_learn'
  | 'guide_mine'
  | 'care_water'
  | 'care_soil'
  | 'care_weed'
  | 'care_bug'
  | 'care_beast'
  | 'care_shade'
  | 'sow_normal'
  | 'sow_premium'
  | 'germinate'
  | 'spring_rain'
  | 'harvest'
  | 'char_zhanglao'
  | 'char_fugui'
  | 'char_kangning'
  | 'char_shoupo'
  | 'char_xiaofu'
  | 'synth_dazhuang'
  | 'help_friend'
  | 'low_dew'
  | 'redeem_ok'
  | 'invite_ok'
  | 'bell_pouch'
  | 'wish_tag'
  | 'evening_done'
  | 'full_attend'
  | 'quiz_right'
  | 'quiz_wrong'
  | 'lesson_done'
  | 'lesson_prereq'
  | 'lesson_2'
  | 'lesson_3'
  | 'lesson_4'
  | 'quiz_q1'
  | 'quiz_q2'
  | 'quiz_q3'
  | 'quiz_q4'
  | 'quiz_q5'
  | 'quiz_q6';

/**
 * Fix Chinese polyphone "参" for TTS engines:
 * Keep cān (参加/参与/参考/参数/参观/参会/参照),
 * convert EVERY ginseng-related "参" (参生/参小福/参长老/主参/种参/参茶/参田/参大壮/好参/金参...)
 * to exact 1st-tone homophone "申" (shēn) so TTS NEVER reads it as "cān (餐)"!
 */
export function fixShenPronunciation(text: string): string {
  const canWords = ['参加', '参与', '参考', '参数', '参观', '参会', '参照', '参谋', '参赛', '参演', '参选', '参军'];
  let out = text;
  const placeholders: [string, string][] = [];
  canWords.forEach((w, i) => {
    if (out.includes(w)) {
      const ph = `__CAN_${i}__`;
      placeholders.push([ph, w]);
      out = out.split(w).join(ph);
    }
  });
  // Keep "人参" intact (dictionary word pronounced rénshēn), replace all other "参" with "申"
  out = out.split('人参').join('__RENSHEN__');
  out = out.split('参').join('申');
  out = out.split('__RENSHEN__').join('人参');
  placeholders.forEach(([ph, w]) => {
    out = out.split(ph).join(w);
  });
  return out;
}

class SoundAndVoiceEngine {
  private ctx: AudioContext | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private audioCache: Map<string, HTMLAudioElement> = new Map();
  public voiceEnabled = true;
  public slowSpeech = true;
  public soundEnabled = true;

  private getCtx(): AudioContext | null {
    if (!this.soundEnabled || typeof window === 'undefined') return null;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.ctx && AC) {
        this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.13, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.playTone(523.25, 0.08, 'sine', 0.08);
  }

  playWater() {
    this.playTone(587.33, 0.14, 'sine', 0.1, 0);
    this.playTone(783.99, 0.16, 'sine', 0.1, 0.08);
    this.playTone(1046.5, 0.22, 'sine', 0.08, 0.16);
  }

  playFarmCare() {
    this.playTone(440, 0.12, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.18, 'sine', 0.1, 0.07);
  }

  playBell() {
    this.playTone(392.0, 0.65, 'sine', 0.13, 0);
    this.playTone(784.0, 0.45, 'sine', 0.05, 0.02);
    this.playTone(587.33, 0.55, 'sine', 0.08, 0.18);
  }

  playHarvest() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.32, 'sine', 0.1, idx * 0.07);
    });
  }

  playCelebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.42, 'triangle', 0.1, idx * 0.085);
    });
  }

  stopSpeech() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  /** Play pre-recorded studio-quality Neural Human Voice MP3 */
  playClip(clipId: VoiceClipId, fallbackText?: string) {
    if (!this.voiceEnabled || typeof window === 'undefined') return;
    this.stopSpeech();
    try {
      const src = `./audio/${clipId}.mp3`;
      let audio = this.audioCache.get(clipId);
      if (!audio) {
        audio = new Audio(src);
        audio.preload = 'auto';
        this.audioCache.set(clipId, audio);
      }
      audio.currentTime = 0;
      audio.volume = 1.0;
      this.currentAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If audio file fails or blocked, silently fallback if text provided
          if (fallbackText) this.speakFallback(fallbackText);
        });
      }
    } catch {
      if (fallbackText) this.speakFallback(fallbackText);
    }
  }

  /** Fallback polyphone-safe Web Speech (only if MP3 unavailable) */
  speakFallback(text: string) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const fixed = fixShenPronunciation(text);
      const utter = new SpeechSynthesisUtterance(fixed);
      utter.lang = 'zh-CN';
      utter.rate = this.slowSpeech ? 0.85 : 1.0;
      utter.pitch = 1.0;
      utter.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find(
          (v) =>
            v.lang.includes('zh') &&
            (v.name.includes('Xiaoxiao') ||
              v.name.includes('Xiaoyi') ||
              v.name.includes('Ting') ||
              v.name.includes('Natural'))
        ) || voices.find((v) => v.lang.toLowerCase().includes('zh'));
      if (zhVoice) utter.voice = zhVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  }

  /** Compatibility alias -> uses polyphone-safe speech */
  speak(text: string) {
    this.speakFallback(text);
  }
}

export const soundEngine = new SoundAndVoiceEngine();
