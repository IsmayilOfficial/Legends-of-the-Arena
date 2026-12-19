import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Disc3,
  Music,
  Pause,
  Pin,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { STAGE_LIST } from '../../data/stages/stages';
import { arcadeAudio, STAGE_TRACK_INFO } from '../../game/audio/audioEngine';
import type { GameSettings, StageId } from '../../game/types';

interface MusicJukeboxScreenProps {
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onBack: () => void;
}

export function MusicJukeboxScreen({
  settings,
  onUpdateSettings,
  onBack,
}: MusicJukeboxScreenProps) {
  const initialStage: StageId =
    settings.jukeboxTrackOverride && settings.jukeboxTrackOverride !== 'stage_default'
      ? settings.jukeboxTrackOverride
      : STAGE_LIST[0].id;

  const [selectedStageId, setSelectedStageId] = useState<StageId>(initialStage);
  const [playback, setPlayback] = useState(() => arcadeAudio.getPlaybackState());

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlayback(arcadeAudio.getPlaybackState());
    }, 90);
    return () => {
      window.clearInterval(id);
    };
  }, []);

  // Stop audition track cleanly when leaving Jukebox
  useEffect(() => {
    return () => {
      arcadeAudio.stopMusic();
    };
  }, []);

  const currentStage =
    STAGE_LIST.find((s) => s.id === selectedStageId) ?? STAGE_LIST[0];
  const currentInfo = STAGE_TRACK_INFO[selectedStageId];
  const isPlayingSelected = playback.playing && playback.stageId === selectedStageId;
  const pinnedStageId = settings.jukeboxTrackOverride ?? 'stage_default';
  const isPinned = pinnedStageId === selectedStageId;

  const playTrack = (stageId: StageId) => {
    setSelectedStageId(stageId);
    arcadeAudio.unlock();
    arcadeAudio.startJukeboxTrack(stageId);
    setPlayback(arcadeAudio.getPlaybackState());
  };

  const togglePlay = () => {
    if (isPlayingSelected) {
      arcadeAudio.stopMusic();
      setPlayback(arcadeAudio.getPlaybackState());
    } else {
      playTrack(selectedStageId);
    }
  };

  const stepTrack = (offset: number) => {
    const idx = STAGE_LIST.findIndex((s) => s.id === selectedStageId);
    const nextIdx = (idx + offset + STAGE_LIST.length) % STAGE_LIST.length;
    playTrack(STAGE_LIST[nextIdx].id);
  };

  const togglePinAsBattleBgm = () => {
    arcadeAudio.playMenuConfirm();
    onUpdateSettings({
      jukeboxTrackOverride: isPinned ? 'stage_default' : selectedStageId,
    });
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0d0b10] px-5 py-5 sm:px-10 sm:py-6 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between border-b border-stone-800 pb-3">
        <button
          type="button"
          onClick={() => {
            arcadeAudio.stopMusic();
            onBack();
          }}
          className="flex items-center gap-2 text-sm font-semibold text-stone-300 hover:text-amber-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <h1 className="font-display flex items-center gap-2.5 text-3xl font-extrabold italic tracking-wider text-amber-300 sm:text-4xl">
          <Disc3 className={`h-7 w-7 ${playback.playing ? 'animate-spin' : ''}`} />
          ARCADE JUKEBOX
        </h1>

        <button
          type="button"
          onClick={() => onUpdateSettings({ muted: !settings.muted })}
          aria-label={settings.muted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-9 w-9 items-center justify-center border border-stone-700 bg-[#15111a] text-stone-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer"
        >
          {settings.muted ? (
            <VolumeX className="h-4 w-4 text-red-400" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="mx-auto mt-6 grid w-full max-w-4xl gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* Active Deck & Visualizer */}
        <section className="flex flex-col justify-between border border-amber-400/50 bg-[#15111a] p-5">
          <div>
            <div className="relative h-44 w-full overflow-hidden border border-stone-700">
              <img
                src={currentStage.imagePath}
                alt={currentStage.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#15111a] via-[#15111a]/45 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <div className="font-mono-nums text-[10px] font-bold uppercase tracking-[0.25em] text-amber-300">
                    {currentStage.name} · {currentInfo.bpm} BPM
                  </div>
                  <h2 className="font-display text-3xl font-extrabold italic leading-none text-white">
                    {currentInfo.title}
                  </h2>
                </div>
                {isPinned && (
                  <span className="flex items-center gap-1 border border-emerald-400/80 bg-emerald-500/20 px-2 py-0.5 font-mono-nums text-[10px] font-bold uppercase text-emerald-200">
                    <Pin className="h-3 w-3" />
                    Battle BGM
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-300">
              <span>{currentInfo.keyLabel}</span>
              <span className="text-stone-400">{currentInfo.style}</span>
            </div>

            {/* 16-Step Sequencer Visualizer */}
            <div className="mt-4 border border-stone-800 bg-[#0d0b10] p-3">
              <div className="mb-1.5 flex items-center justify-between font-mono-nums text-[10px] uppercase tracking-wider text-stone-400">
                <span>16-Step Web Audio Synth</span>
                <span>{isPlayingSelected ? `STEP ${playback.step + 1}/16` : 'STANDBY'}</span>
              </div>
              <div className="grid grid-cols-16 gap-1">
                {Array.from({ length: 16 }).map((_, idx) => {
                  const isActive = isPlayingSelected && playback.step === idx;
                  const accentHeight = idx % 4 === 0 ? 'h-8' : idx % 2 === 0 ? 'h-6' : 'h-4';
                  return (
                    <div key={idx} className="flex h-9 items-end">
                      <div
                        className={`w-full transition-all duration-75 ${
                          isActive
                            ? 'h-9 bg-gradient-to-t from-amber-500 to-yellow-200 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                            : `${accentHeight} bg-stone-800`
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {/* Transport Controls */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepTrack(-1)}
                  aria-label="Previous track"
                  className="flex h-10 w-10 items-center justify-center border border-stone-700 bg-stone-900 text-stone-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="font-display flex items-center gap-2 bg-amber-400 px-6 py-2 text-xl font-extrabold italic tracking-wider text-stone-950 hover:bg-amber-300 cursor-pointer"
                >
                  {isPlayingSelected ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" />
                      STOP
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      PLAY TRACK
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  aria-label="Next track"
                  className="flex h-10 w-10 items-center justify-center border border-stone-700 bg-stone-900 text-stone-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={togglePinAsBattleBgm}
                className={`flex items-center gap-1.5 border px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                  isPinned
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                    : 'border-stone-600 bg-stone-900 text-stone-200 hover:border-amber-400 hover:text-amber-300'
                }`}
              >
                {isPinned ? <Check className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                {isPinned ? 'Pinned for Battles' : 'Pin for Battles'}
              </button>
            </div>

            {/* Volume */}
            <label className="block space-y-1 text-xs text-stone-300">
              <div className="flex justify-between">
                <span>Music Volume</span>
                <span className="font-mono-nums">{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.musicVolume}
                onChange={(e) => onUpdateSettings({ musicVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-400"
              />
            </label>
          </div>
        </section>

        {/* Tracklist */}
        <section className="flex flex-col gap-2.5 border border-stone-800 bg-[#15111a] p-5">
          <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
            <h2 className="font-display flex items-center gap-2 text-2xl font-bold italic text-stone-100">
              <Music className="h-5 w-5 text-amber-300" />
              STAGE SOUNDTRACKS (5)
            </h2>
            {pinnedStageId !== 'stage_default' && (
              <button
                type="button"
                onClick={() => onUpdateSettings({ jukeboxTrackOverride: 'stage_default' })}
                className="text-[11px] font-semibold text-amber-300 hover:underline cursor-pointer"
              >
                Reset to Arena Default
              </button>
            )}
          </div>

          <div className="space-y-2">
            {STAGE_LIST.map((stage, idx) => {
              const info = STAGE_TRACK_INFO[stage.id];
              const isSelected = stage.id === selectedStageId;
              const isTrackPlaying = playback.playing && playback.stageId === stage.id;
              const isTrackPinned = pinnedStageId === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => playTrack(stage.id)}
                  className={`flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-amber-400 bg-amber-400/12'
                      : 'border-stone-800 bg-[#110e16] hover:border-stone-600'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-nums w-5 text-xs font-bold text-amber-300">
                      0{idx + 1}
                    </span>
                    <img
                      src={stage.imagePath}
                      alt={stage.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-16 shrink-0 object-cover border border-stone-700"
                    />
                    <div className="min-w-0">
                      <div className="font-display text-lg font-bold italic leading-tight text-white truncate">
                        {info.title}
                      </div>
                      <div className="text-[11px] text-stone-400 truncate">
                        {stage.name} · {info.keyLabel}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isTrackPinned && (
                      <Pin className="h-3.5 w-3.5 text-emerald-300" aria-label="Pinned battle BGM" />
                    )}
                    <span className="font-mono-nums text-[11px] text-stone-300">
                      {info.bpm} BPM
                    </span>
                    {isTrackPlaying && (
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-auto pt-2 text-[11px] leading-relaxed text-stone-400">
            Active battle mode:{' '}
            <strong className="text-stone-200">
              {pinnedStageId === 'stage_default'
                ? 'Match Arena Default'
                : `${STAGE_TRACK_INFO[pinnedStageId].title} (Pinned)`}
            </strong>
          </p>
        </section>
      </div>
    </div>
  );
}
