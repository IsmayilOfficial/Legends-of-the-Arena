export interface AnnounceOptions {
  priority?: 'high' | 'normal';
  pitch?: number;
  rate?: number;
  cooldownKey?: string;
  cooldownMs?: number;
}

/**
 * Web Speech API Arcade Announcer.
 * Safely degrades to a no-op in Node/Vitest or browsers without speechSynthesis.
 */
class ArcadeAnnouncer {
  private enabled = true;
  private muted = false;
  private volume = 0.72;
  private lastSpoken = new Map<string, number>();

  public configure(volume: number, muted: boolean, enabled: boolean): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    this.enabled = enabled;
    if ((muted || !enabled) && this.isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech errors safely
      }
    }
  }

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance === 'function'
    );
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    if (!this.isSupported()) return null;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return null;
      const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
      if (english.length === 0) return voices[0];
      const preferred = english.find((v) =>
        /daniel|alex|fred|google us english|microsoft david|microsoft mark|arthur/i.test(v.name),
      );
      return preferred ?? english[0];
    } catch {
      return null;
    }
  }

  public announce(text: string, options: AnnounceOptions = {}): void {
    if (!this.enabled || this.muted || this.volume <= 0.01) return;
    if (!this.isSupported()) return;

    const now = Date.now();
    const key = options.cooldownKey ?? text.toLowerCase();
    const cooldownMs = options.cooldownMs ?? (options.priority === 'high' ? 400 : 1200);
    const prev = this.lastSpoken.get(key) ?? 0;
    if (now - prev < cooldownMs) return;
    this.lastSpoken.set(key, now);

    try {
      const synth = window.speechSynthesis;
      if (options.priority === 'high') {
        synth.cancel();
      } else if (synth.speaking) {
        return;
      }

      const utter = new SpeechSynthesisUtterance(text);
      utter.volume = Math.min(1, Math.max(0.25, this.volume));
      utter.rate = options.rate ?? 1.06;
      utter.pitch = options.pitch ?? 0.78;
      const voice = this.pickVoice();
      if (voice) utter.voice = voice;
      synth.speak(utter);
    } catch {
      // Never break gameplay if speech synthesis throws or is blocked by autoplay policy
    }
  }

  public announceRound(roundNumber: number, isFinal = false): void {
    const label = isFinal
      ? 'Final Round! Fight!'
      : roundNumber === 1
        ? 'Round One! Fight!'
        : roundNumber === 2
          ? 'Round Two! Fight!'
          : roundNumber === 3
            ? 'Round Three! Fight!'
            : `Round ${roundNumber}! Fight!`;
    this.announce(label, { priority: 'high', pitch: 0.76, rate: 1.02 });
  }

  public announceFight(): void {
    this.announce('Fight!', { priority: 'high', pitch: 0.85, rate: 1.15 });
  }

  public announceKo(perfect = false): void {
    this.announce(perfect ? 'K.O.! Perfect!' : 'K.O.!', {
      priority: 'high',
      pitch: 0.72,
      rate: 0.96,
    });
  }

  public announceTimeout(): void {
    this.announce('Time Over!', { priority: 'high', pitch: 0.76, rate: 1.0 });
  }

  public announceWinner(name: string, champion = false): void {
    this.announce(
      champion ? `${name} is the Champion!` : `${name} wins!`,
      { priority: 'high', pitch: 0.8, rate: 1.0 },
    );
  }

  public announceCallout(kind: 'parry' | 'counter' | 'guard_crush' | 'super' | 'ex' | 'trial_clear'): void {
    switch (kind) {
      case 'parry':
        this.announce('Parry!', { priority: 'normal', pitch: 0.95, rate: 1.2, cooldownKey: 'parry', cooldownMs: 1100 });
        break;
      case 'counter':
        this.announce('Counter!', { priority: 'normal', pitch: 0.88, rate: 1.15, cooldownKey: 'counter', cooldownMs: 1100 });
        break;
      case 'guard_crush':
        this.announce('Guard Crush!', { priority: 'high', pitch: 0.74, rate: 1.05, cooldownKey: 'guard_crush', cooldownMs: 1200 });
        break;
      case 'super':
        this.announce('Super Finish!', { priority: 'high', pitch: 0.82, rate: 1.08, cooldownKey: 'super', cooldownMs: 1400 });
        break;
      case 'ex':
        this.announce('E X!', { priority: 'normal', pitch: 0.92, rate: 1.18, cooldownKey: 'ex', cooldownMs: 1000 });
        break;
      case 'trial_clear':
        this.announce('Trial Clear!', { priority: 'high', pitch: 0.92, rate: 1.05, cooldownKey: 'trial_clear', cooldownMs: 800 });
        break;
    }
  }
}

export const arcadeAnnouncer = new ArcadeAnnouncer();
