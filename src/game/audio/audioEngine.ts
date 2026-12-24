import type { StageId } from '../types';

export interface StageTrackInfo {
  stageId: StageId;
  title: string;
  keyLabel: string;
  bpm: number;
  rootHz: number;
  style: string;
}

export const STAGE_TRACK_INFO: Record<StageId, StageTrackInfo> = {
  waterfall_forest: {
    stageId: 'waterfall_forest',
    title: 'Emerald Currents',
    keyLabel: 'D3 Pentatonic',
    bpm: 126,
    rootHz: 146.83,
    style: 'Square Lead · Triangle Bass',
  },
  ancient_temple: {
    stageId: 'ancient_temple',
    title: 'Ember Taiko Ritual',
    keyLabel: 'C3 Phrygian',
    bpm: 118,
    rootHz: 130.81,
    style: 'Triangle Lead · Saw Bass',
  },
  city_rooftop: {
    stageId: 'city_rooftop',
    title: 'Midnight Skyline Drive',
    keyLabel: 'E3 Synth-Rock',
    bpm: 136,
    rootHz: 164.81,
    style: '90s Arcade Synth-Rock',
  },
  mountain_dojo: {
    stageId: 'mountain_dojo',
    title: 'Blossom Shamisen',
    keyLabel: 'G3 Staccato',
    bpm: 112,
    rootHz: 196.0,
    style: 'Shamisen Pluck · Crisp Snare',
  },
  underground_arena: {
    stageId: 'underground_arena',
    title: 'Iron Pit Overdrive',
    keyLabel: 'A2 Industrial',
    bpm: 140,
    rootHz: 110.0,
    style: 'Heavy Sawtooth Industrial',
  },
};

interface StageMusicTrack {
  bass: number[];
  lead: number[];
  harmony: number[];
  bassWave: OscillatorType;
  leadWave: OscillatorType;
  kickSteps: number[];
  snareSteps: number[];
  bassDur: number;
  leadDur: number;
}

const STAGE_TRACKS: Record<StageId, StageMusicTrack> = {
  // Flowing D-minor pentatonic bamboo/arcade melody
  waterfall_forest: {
    bass: [0, 0, 5, 3, 0, 0, 7, 5, -2, -2, 3, 5, 7, 5, 3, 0],
    lead: [12, 15, 19, 17, 15, -1, 12, 10, 12, 14, 15, -1, 19, 17, 15, 14],
    harmony: [7, -1, -1, -1, 10, -1, -1, -1, 5, -1, -1, -1, 12, -1, -1, -1],
    bassWave: 'triangle',
    leadWave: 'square',
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    bassDur: 0.16,
    leadDur: 0.15,
  },
  // Mystical Phrygian dominant chant with heavy taiko pulse
  ancient_temple: {
    bass: [0, 0, 1, 0, 0, 0, 5, 4, 0, 0, 1, 4, 7, 5, 4, 1],
    lead: [12, -1, 13, 16, 17, -1, 16, 13, 19, -1, 17, 16, 13, 12, -1, 13],
    harmony: [7, -1, 7, -1, 8, -1, 7, -1, 12, -1, 10, -1, 8, -1, 7, -1],
    bassWave: 'sawtooth',
    leadWave: 'triangle',
    kickSteps: [0, 3, 6, 8, 11, 14],
    snareSteps: [4, 10, 12],
    bassDur: 0.18,
    leadDur: 0.19,
  },
  // Driving 90s synth-rock skyline groove
  city_rooftop: {
    bass: [0, 12, 0, 12, 3, 15, 3, 15, 5, 17, 5, 17, 7, 19, 10, 7],
    lead: [19, 19, 17, 15, 12, -1, 15, 17, 19, 22, 19, 17, 15, 17, 14, -1],
    harmony: [7, -1, 10, -1, 10, -1, 12, -1, 12, -1, 14, -1, 14, -1, 10, -1],
    bassWave: 'sawtooth',
    leadWave: 'square',
    kickSteps: [0, 2, 6, 8, 10, 14],
    snareSteps: [4, 12, 15],
    bassDur: 0.11,
    leadDur: 0.12,
  },
  // Disciplined shamisen-style staccato dojo riff
  mountain_dojo: {
    bass: [0, -1, 0, 7, 5, -1, 3, 0, -2, -1, 0, 5, 7, -1, 5, 3],
    lead: [12, 12, 17, 15, 12, 10, 7, -1, 10, 12, 15, 17, 19, 15, 12, 10],
    harmony: [-1, 7, -1, -1, 10, -1, 7, -1, -1, 5, -1, -1, 12, -1, 7, -1],
    bassWave: 'triangle',
    leadWave: 'sawtooth',
    kickSteps: [0, 5, 8, 13],
    snareSteps: [2, 6, 10, 14],
    bassDur: 0.11,
    leadDur: 0.1,
  },
  // Heavy gritty underground industrial riff
  underground_arena: {
    bass: [0, 0, 0, 3, 0, 0, 6, 5, 0, 0, 3, 0, 7, 6, 5, 3],
    lead: [12, -1, 15, -1, 18, 17, 15, -1, 12, 12, 18, 17, 15, 13, 12, -1],
    harmony: [0, -1, 6, -1, 0, -1, 7, -1, 0, -1, 6, -1, 10, -1, 7, -1],
    bassWave: 'sawtooth',
    leadWave: 'square',
    kickSteps: [0, 1, 6, 8, 9, 14],
    snareSteps: [4, 12],
    bassDur: 0.14,
    leadDur: 0.13,
  },
};

class ArcadeAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicInterval: number | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private stepIdx = 0;
  private activeTrackStage: StageId | null = null;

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
      this.ambientGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.ambientGain.connect(this.ctx.destination);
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
    if (!this.ctx || !this.musicGain || !this.ambientGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(this.muted ? 0 : this.musicVolume * 0.24, now, 0.03);
    this.ambientGain.gain.setTargetAtTime(this.muted ? 0 : Math.max(0.02, this.musicVolume * 0.14), now, 0.06);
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

  public startStageMusic(
    bpm = 126,
    rootHz = 146.83,
    stageId: StageId = 'waterfall_forest',
    withAmbience = true,
  ): void {
    this.stopMusic();
    if (!this.unlocked) this.unlock();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const track = STAGE_TRACKS[stageId] ?? STAGE_TRACKS.waterfall_forest;
    const beatMs = Math.round((60 / bpm / 2) * 1000); // 8th notes
    this.stepIdx = 0;
    this.activeTrackStage = stageId;

    this.musicInterval = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const i = this.stepIdx % 16;
      const bassSemi = track.bass[i];
      const leadSemi = track.lead[i];
      const harmSemi = track.harmony[i];

      if (bassSemi > -99 && bassSemi !== -1) {
        const bassFreq = rootHz * Math.pow(2, bassSemi / 12);
        this.playTone(bassFreq, bassFreq * 0.99, track.bassDur, track.bassWave, 0.21, this.musicGain);
      }

      if (leadSemi >= 0) {
        const leadFreq = rootHz * Math.pow(2, leadSemi / 12);
        this.playTone(leadFreq, leadFreq, track.leadDur, track.leadWave, 0.085, this.musicGain);
      }

      if (harmSemi >= 0) {
        const harmFreq = rootHz * Math.pow(2, harmSemi / 12);
        this.playTone(harmFreq, harmFreq, 0.12, 'triangle', 0.055, this.musicGain);
      }

      if (track.kickSteps.includes(i)) {
        this.playTone(
          stageId === 'ancient_temple' ? 140 : 118,
          stageId === 'ancient_temple' ? 38 : 42,
          0.11,
          'sine',
          0.34,
          this.musicGain,
        );
      }
      if (track.snareSteps.includes(i)) {
        this.playNoise(
          stageId === 'mountain_dojo' ? 0.035 : 0.06,
          stageId === 'underground_arena' ? 0.13 : 0.085,
          stageId === 'mountain_dojo' ? 4100 : 3000,
        );
      }
      this.stepIdx++;
    }, beatMs);

    if (withAmbience) {
      this.startStageAmbience(stageId);
    }
  }

  public startJukeboxTrack(stageId: StageId): void {
    const info = STAGE_TRACK_INFO[stageId] ?? STAGE_TRACK_INFO.waterfall_forest;
    this.startStageMusic(info.bpm, info.rootHz, info.stageId, false);
  }

  public getPlaybackState(): { playing: boolean; stageId: StageId | null; step: number } {
    return {
      playing: this.musicInterval !== null,
      stageId: this.activeTrackStage,
      step: this.stepIdx % 16,
    };
  }

  public startStageAmbience(stageId: StageId): void {
    this.stopAmbience();
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;

    // 2-second seamless filtered noise bed unique to each arena environment
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // Slightly brown-smoothed noise for natural water/wind/rumble texture
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    if (stageId === 'waterfall_forest') {
      filter.type = 'bandpass';
      filter.frequency.value = 680;
      filter.Q.value = 0.65;
    } else if (stageId === 'ancient_temple') {
      filter.type = 'lowpass';
      filter.frequency.value = 310;
    } else if (stageId === 'city_rooftop') {
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 1.2;
    } else if (stageId === 'mountain_dojo') {
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 1.5;
    } else {
      // underground_arena pit hum
      filter.type = 'lowpass';
      filter.frequency.value = 165;
    }

    src.connect(filter);
    filter.connect(this.ambientGain);
    src.start();
    this.ambientSource = src;
    this.ambientFilter = filter;
  }

  public stopAmbience(): void {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
      } catch {
        // Ignore already-stopped nodes
      }
      this.ambientSource.disconnect();
      this.ambientSource = null;
    }
    if (this.ambientFilter) {
      this.ambientFilter.disconnect();
      this.ambientFilter = null;
    }
  }

  public stopMusic(): void {
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.activeTrackStage = null;
    this.stopAmbience();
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

  public playDash(isBack = false): void {
    this.playNoise(0.09, 0.18, isBack ? 2900 : 1850);
    this.playTone(isBack ? 420 : 280, isBack ? 180 : 520, 0.085, 'triangle', 0.16, this.sfxGain);
  }

  public playThrow(): void {
    this.playTone(150, 62, 0.2, 'sawtooth', 0.42, this.sfxGain);
    this.playTone(320, 140, 0.14, 'square', 0.22, this.sfxGain);
    this.playNoise(0.16, 0.34, 1500);
  }

  public playSwing(heavy = false, weapon: 'katana' | 'gauntlets' | 'kunai' | 'none' = 'none'): void {
    if (weapon === 'katana') {
      this.playTone(1450, 620, heavy ? 0.14 : 0.09, 'triangle', 0.14, this.sfxGain);
      this.playNoise(heavy ? 0.11 : 0.07, 0.2, 4600);
      return;
    }
    if (weapon === 'kunai') {
      this.playTone(1900, 980, 0.065, 'sine', 0.12, this.sfxGain);
      this.playNoise(0.06, 0.16, 5200);
      return;
    }
    if (weapon === 'gauntlets') {
      this.playTone(heavy ? 120 : 165, 58, heavy ? 0.14 : 0.09, 'sawtooth', 0.2, this.sfxGain);
      this.playNoise(heavy ? 0.14 : 0.09, 0.24, 900);
      return;
    }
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

  public playParry(): void {
    this.playTone(1046.5, 1568, 0.14, 'triangle', 0.34, this.sfxGain);
    setTimeout(() => this.playTone(1568, 2093, 0.18, 'sine', 0.28, this.sfxGain), 35);
    this.playNoise(0.06, 0.2, 5400);
  }

  public playCounter(): void {
    this.playTone(260, 740, 0.12, 'sawtooth', 0.36, this.sfxGain);
    this.playNoise(0.09, 0.34, 3400);
  }

  public playWallBounce(): void {
    this.playTone(140, 38, 0.22, 'sawtooth', 0.48, this.sfxGain);
    this.playTone(95, 32, 0.26, 'sine', 0.52, this.sfxGain);
    this.playNoise(0.18, 0.38, 920);
  }

  public playGuardCrush(): void {
    this.playTone(980, 140, 0.28, 'sawtooth', 0.44, this.sfxGain);
    this.playTone(520, 68, 0.34, 'square', 0.36, this.sfxGain);
    this.playNoise(0.28, 0.46, 3600);
  }

  public playSpecial(): void {
    this.playTone(220, 920, 0.24, 'sawtooth', 0.36, this.sfxGain);
    this.playTone(165, 580, 0.28, 'square', 0.22, this.sfxGain);
    this.playNoise(0.22, 0.28, 2800);
  }

  public playSuper(): void {
    this.playTone(110, 880, 0.42, 'sawtooth', 0.48, this.sfxGain);
    this.playTone(220, 1175, 0.38, 'square', 0.28, this.sfxGain);
    this.playTone(65, 42, 0.52, 'sine', 0.5, this.sfxGain);
    this.playNoise(0.35, 0.36, 3600);
  }

  public playSlowMoKo(): void {
    this.playTone(280, 38, 0.95, 'sawtooth', 0.62, this.sfxGain);
    this.playTone(140, 28, 1.05, 'sine', 0.65, this.sfxGain);
    this.playNoise(0.65, 0.48, 950);
  }

  public playKo(): void {
    this.playTone(220, 48, 0.55, 'sawtooth', 0.55, this.sfxGain);
    this.playNoise(0.45, 0.42, 1200);
  }

  public playSuperDash(): void {
    this.playTone(280, 960, 0.22, 'triangle', 0.34, this.sfxGain);
    this.playTone(420, 1280, 0.18, 'sawtooth', 0.18, this.sfxGain);
    this.playNoise(0.18, 0.26, 3600);
  }

  public playRageActivate(): void {
    this.playTone(130, 440, 0.32, 'sawtooth', 0.38, this.sfxGain);
    setTimeout(() => this.playTone(196, 587.33, 0.26, 'square', 0.26, this.sfxGain), 70);
    this.playNoise(0.22, 0.3, 1800);
  }

  public playPropBreak(): void {
    this.playTone(210, 64, 0.18, 'sawtooth', 0.38, this.sfxGain);
    this.playTone(480, 140, 0.12, 'square', 0.24, this.sfxGain);
    this.playNoise(0.24, 0.42, 2200);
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
