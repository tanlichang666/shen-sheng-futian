// Web Audio gentle Chinese ink-wash sound effects + Web Speech API 参小福慢语速语音伴读
// Zero external files — 100% instant in Mainland China!

class SoundAndVoiceEngine {
  private ctx: AudioContext | null = null;
  public voiceEnabled = true;
  public slowSpeech = true;
  public soundEnabled = true;

  private getCtx(): AudioContext | null {
    if (!this.soundEnabled || typeof window === 'undefined') return null;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.14, delay = 0) {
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
    this.playTone(523.25, 0.09, 'sine', 0.09);
  }

  playWater() {
    // Gentle rising pentatonic water droplets
    this.playTone(587.33, 0.14, 'sine', 0.11, 0);
    this.playTone(783.99, 0.16, 'sine', 0.11, 0.08);
    this.playTone(1046.5, 0.22, 'sine', 0.09, 0.16);
  }

  playFarmCare() {
    // Crisp wooden-chime care sound
    this.playTone(440, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.18, 'sine', 0.12, 0.07);
  }

  playBell() {
    // Warm temple/morning bell
    this.playTone(392.0, 0.65, 'sine', 0.14, 0);
    this.playTone(784.0, 0.45, 'sine', 0.06, 0.02);
    this.playTone(587.33, 0.55, 'sine', 0.09, 0.18);
  }

  playHarvest() {
    // Joyful Chinese pentatonic ascending chord (宫商角徵羽)
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'sine', 0.12, idx * 0.07);
    });
  }

  playCelebrate() {
    // Grand hatch / Five Blessings celebration
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.45, 'triangle', 0.12, idx * 0.085);
    });
  }

  speak(text: string) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = this.slowSpeech ? 0.86 : 1.04;
      utter.pitch = 1.05;
      utter.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => v.lang.includes('zh') && (v.name.includes('Xiaoxiao') || v.name.includes('Ting') || v.name.includes('Meijia') || v.name.includes('Natural'))) ||
        voices.find((v) => v.lang.toLowerCase().includes('zh'));
      if (zhVoice) utter.voice = zhVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // Gracefully ignore on browsers without TTS support
    }
  }

  stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }
}

export const soundEngine = new SoundAndVoiceEngine();
