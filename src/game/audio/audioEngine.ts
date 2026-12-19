class ArcadeAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicInterval: number | null = null;
  private stepIdx = 0;

  private musicVolume = 0.42;
  private sfxVolume = 0.72;
  private muted = false;
  private unlocked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.unlocked = true;
  }

  public configure(musicVolume: number, sfxVolume: number, muted: boolean): void {
    this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    this.muted = muted;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(this.muted ? 0 : this.musicVolume * 0.24, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : this.sfxVolume * 0.45, now, 0.02);
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    dest: AudioNode | null,
  ): void {
    if (!this.ctx || !dest || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume: number, cutoffHz: number): void {
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const bufferSize = Math.max(256, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoffHz;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    source.start(now);
  }

  public startStageMusic(bpm = 126, rootHz = 146.83): void {
    this.stopMusic();
    if (!this.unlocked) this.unlock();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const beatMs = Math.round((60 / bpm / 2) * 1000); // 8th notes
    const bassPattern = [0, 0, 3, 5, 0, 0, 7, 5, 0, 3, 5, 8, 7, 5, 3, 2];
    const leadPattern = [12, -1, 15, 14, 12, -1, 10, 12, 17, -1, 15, 14, 12, 10, 7, -1];
    this.stepIdx = 0;

    this.musicInterval = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const i = this.stepIdx % 16;
      const bassSemi = bassPattern[i];
      const leadSemi = leadPattern[i];

      const bassFreq = rootHz * Math.pow(2, bassSemi / 12);
      this.playTone(bassFreq, bassFreq * 0.99, 0.14, 'sawtooth', 0.22, this.musicGain);

      if (leadSemi >= 0) {
        const leadFreq = rootHz * Math.pow(2, leadSemi / 12);
        this.playTone(leadFreq, leadFreq, 0.13, 'square', 0.085, this.musicGain);
      }

      if (i % 4 === 0) {
        this.playTone(115, 42, 0.09, 'sine', 0.34, this.musicGain);
      }
      if (i % 4 === 2) {
        this.playNoise(0.05, 0.08, 3200);
      }
      this.stepIdx++;
    }, beatMs);
  }

  public stopMusic(): void {
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public playMenuClick(): void {
    this.unlock();
    this.playTone(540, 760, 0.065, 'square', 0.18, this.sfxGain);
  }

  public playMenuConfirm(): void {
    this.unlock();
    this.playTone(440, 880, 0.09, 'square', 0.22, this.sfxGain);
    setTimeout(() => this.playTone(660, 1120, 0.12, 'triangle', 0.2, this.sfxGain), 55);
  }

  public playJump(): void {
    this.playTone(180, 420, 0.12, 'triangle', 0.2, this.sfxGain);
  }

  public playSwing(heavy = false): void {
    this.playNoise(heavy ? 0.14 : 0.08, heavy ? 0.22 : 0.14, heavy ? 1100 : 2100);
  }

  public playHit(heavy = false): void {
    this.playTone(heavy ? 185 : 240, heavy ? 52 : 76, heavy ? 0.16 : 0.09, 'sawtooth', heavy ? 0.5 : 0.34, this.sfxGain);
    this.playNoise(heavy ? 0.12 : 0.07, heavy ? 0.42 : 0.28, heavy ? 1900 : 2600);
  }

  public playBlock(): void {
    this.playTone(680, 320, 0.075, 'square', 0.22, this.sfxGain);
    this.playNoise(0.05, 0.18, 4200);
  }

  public playSpecial(): void {
    this.playTone(220, 920, 0.24, 'sawtooth', 0.36, this.sfxGain);
    this.playTone(165, 580, 0.28, 'square', 0.22, this.sfxGain);
    this.playNoise(0.22, 0.28, 2800);
  }

  public playKo(): void {
    this.playTone(220, 48, 0.55, 'sawtooth', 0.55, this.sfxGain);
    this.playNoise(0.45, 0.42, 1200);
  }

  public playRoundStart(): void {
    this.playTone(392, 523.25, 0.14, 'square', 0.24, this.sfxGain);
    setTimeout(() => this.playTone(523.25, 783.99, 0.2, 'square', 0.28, this.sfxGain), 130);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n, 0.22, 'square', 0.24, this.sfxGain), i * 110);
    });
  }

  public playDefeat(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 0.96, 0.24, 'sawtooth', 0.2, this.sfxGain), i * 140);
    });
  }
}

export const arcadeAudio = new ArcadeAudioEngine();
