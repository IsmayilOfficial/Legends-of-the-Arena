import { Trophy } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { evaluateNewAchievements, getAchievementById } from './data/achievements';
import {
  buildArcadeLadder,
  FIGHTER_ROSTER,
  getCustomPaletteMeta,
  getFighterById,
} from './data/characters/roster';
import { STAGE_LIST } from './data/stages/stages';
import { MAX_SAVED_REPLAYS } from './game/config/constants';
import { arcadeAudio } from './game/audio/audioEngine';
import { arcadeAnnouncer } from './game/audio/announcer';
import {
  evaluateCustomPaletteUnlocks,
  evaluateGalleryUnlocks,
} from './game/combat/frameData';
import { ArenaGameController } from './game/systems/gameController';
import {
  advanceTournamentBracket,
  createTournamentBracket,
  getNextPlayerMatch,
  type TournamentBracket,
} from './game/tournament/bracket';
import type { BattleLaunchConfig } from './game/scenes/BattleScene';
import type {
  AppScreen,
  Difficulty,
  FighterId,
  GameMode,
  GameSettings,
  HudSnapshot,
  MatchResultSummary,
  PaletteVariant,
  SaveData,
  SavedReplay,
  StageId,
  TrainingStats,
} from './game/types';
import {
  attachHardwareBackHandler,
  isTouchCapableDevice,
} from './platform/mobile/capacitor';
import {
  loadSaveData,
  persistSaveData,
  recordHighScore,
  resetSaveData,
} from './storage/saveSystem';
import { BattleHud } from './ui/components/BattleHud';
import { CrtOverlay } from './ui/components/CrtOverlay';
import { VirtualControls } from './ui/components/VirtualControls';
import { ArcadeEndingModal } from './ui/screens/ArcadeEndingModal';
import { CharacterSelectScreen } from './ui/screens/CharacterSelectScreen';
import { ComboTrialsScreen } from './ui/screens/ComboTrialsScreen';
import { GalleryScreen } from './ui/screens/GalleryScreen';
import { HighScoresScreen } from './ui/screens/HighScoresScreen';
import { LoadingScreen } from './ui/screens/LoadingScreen';
import { MainMenuScreen } from './ui/screens/MainMenuScreen';
import { MusicJukeboxScreen } from './ui/screens/MusicJukeboxScreen';
import { PauseModal } from './ui/screens/PauseModal';
import { ReplayTheaterScreen } from './ui/screens/ReplayTheaterScreen';
import { ResultModal } from './ui/screens/ResultModal';
import { SettingsScreen } from './ui/screens/SettingsScreen';
import { StageSelectScreen } from './ui/screens/StageSelectScreen';
import { TournamentBracketScreen } from './ui/screens/TournamentBracketScreen';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<AppScreen>('loading');
  const [returnScreenFromSettings, setReturnScreenFromSettings] = useState<AppScreen>('menu');
  const [mode, setMode] = useState<GameMode>('arcade');
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<MatchResultSummary | null>(null);

  // Progression state for Arcade, Survival & Tournament
  const [arcadeLadder, setArcadeLadder] = useState<FighterId[]>([]);
  const [arcadeStageIndex, setArcadeStageIndex] = useState(0);
  const [survivalWins, setSurvivalWins] = useState(0);
  const [carryScore, setCarryScore] = useState(0);
  const [carryHp, setCarryHp] = useState<number | undefined>(undefined);
  const [tournamentBracket, setTournamentBracket] = useState<TournamentBracket | null>(null);
  const [activeTrialId, setActiveTrialId] = useState<string | undefined>(undefined);
  const [showArcadeEnding, setShowArcadeEnding] = useState(false);
  const [newlyUnlockedToasts, setNewlyUnlockedToasts] = useState<string[]>([]);
  const [activeMatchKey, setActiveMatchKey] = useState(0);
  const [battleOpponentId, setBattleOpponentId] = useState<FighterId>('akira');
  const [battleStageId, setBattleStageId] = useState<StageId>('waterfall_forest');
  const [pendingReplay, setPendingReplay] = useState<SavedReplay | null>(null);
  const [replaySaved, setReplaySaved] = useState(false);

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ArenaGameController | null>(null);
  const saveRef = useRef<SaveData>(save);
  const tournamentBracketRef = useRef<TournamentBracket | null>(tournamentBracket);
  saveRef.current = save;
  tournamentBracketRef.current = tournamentBracket;
  const isTouch = isTouchCapableDevice();

  // Keep audio engine and Web Speech announcer synced with settings
  useEffect(() => {
    arcadeAudio.configure(
      save.settings.musicVolume,
      save.settings.sfxVolume,
      save.settings.muted,
    );
    arcadeAnnouncer.configure(
      save.settings.sfxVolume,
      save.settings.muted,
      save.settings.announcerEnabled,
    );
  }, [
    save.settings.musicVolume,
    save.settings.sfxVolume,
    save.settings.muted,
    save.settings.announcerEnabled,
  ]);

  // Auto-dismiss achievement unlock toast
  useEffect(() => {
    if (newlyUnlockedToasts.length === 0) return;
    const timer = window.setTimeout(() => setNewlyUnlockedToasts([]), 4200);
    return () => window.clearTimeout(timer);
  }, [newlyUnlockedToasts]);

  // Persist save changes
  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      saveRef.current = next;
      persistSaveData(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<GameSettings>) => {
      updateSave((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
      if (patch.showHitboxes !== undefined) {
        controllerRef.current?.setShowHitboxes(patch.showHitboxes);
      }
      if ('keyBindingsP1' in patch) {
        controllerRef.current?.setCustomP1Bindings(patch.keyBindingsP1);
      }
    },
    [updateSave],
  );

  const toggleMute = useCallback(() => {
    arcadeAudio.unlock();
    updateSettings({ muted: !save.settings.muted });
  }, [save.settings.muted, updateSettings]);

  const stopBattle = useCallback(() => {
    arcadeAudio.stopMusic();
    controllerRef.current?.destroy();
    controllerRef.current = null;
    setHud(null);
    setPaused(false);
    setResult(null);
    setPendingReplay(null);
    setReplaySaved(false);
    setShowArcadeEnding(false);
  }, []);

  const handleMatchEnd = useCallback(
    (summary: MatchResultSummary) => {
      const isTrackedMode =
        summary.mode === 'arcade' ||
        summary.mode === 'survival' ||
        summary.mode === 'tournament';
      let isNewBest = false;
      let tournamentWon = false;

      if (summary.mode === 'tournament' && tournamentBracketRef.current) {
        const updatedBracket = advanceTournamentBracket(
          tournamentBracketRef.current,
          summary.won,
        );
        tournamentBracketRef.current = updatedBracket;
        setTournamentBracket(updatedBracket);
        tournamentWon = updatedBracket.champion === updatedBracket.playerId;
      }

      if (summary.mode !== 'training') {
        const prev = saveRef.current;
        let next: SaveData = {
          ...prev,
          totalWins: prev.totalWins + (summary.won ? 1 : 0),
          totalLosses: prev.totalLosses + (summary.won ? 0 : 1),
          arcadeVictories: prev.arcadeVictories + (summary.arcadeCompleted ? 1 : 0),
          tournamentVictories: (prev.tournamentVictories ?? 0) + (tournamentWon ? 1 : 0),
          bestSurvivalStreak: Math.max(prev.bestSurvivalStreak, summary.survivalWins),
        };
        if (isTrackedMode && summary.score > 0) {
          const scored = recordHighScore(next, {
            fighterId: summary.p1Id,
            mode: summary.mode,
            difficulty: summary.difficulty,
            score: summary.score,
            wins: summary.mode === 'survival' ? summary.survivalWins : summary.roundsWon,
          });
          next = scored.next;
          isNewBest = scored.isNewBest;
        }
        const newlyUnlocked = evaluateNewAchievements(next, summary, tournamentWon);
        const newPaletteFighters = evaluateCustomPaletteUnlocks(next, summary);
        const newGalleryFighters = evaluateGalleryUnlocks(next, summary);
        const toastLabels: string[] = [];

        if (newlyUnlocked.length > 0) {
          next = {
            ...next,
            unlockedAchievements: [...(next.unlockedAchievements ?? []), ...newlyUnlocked],
          };
          for (const id of newlyUnlocked) {
            const t = getAchievementById(id)?.title;
            if (t) toastLabels.push(t);
          }
        }
        if (newPaletteFighters.length > 0) {
          next = {
            ...next,
            unlockedCustomPalettes: [
              ...(next.unlockedCustomPalettes ?? []),
              ...newPaletteFighters,
            ],
          };
          for (const fId of newPaletteFighters) {
            toastLabels.push(`${getCustomPaletteMeta(fId).name} Palette`);
          }
        }
        if (newGalleryFighters.length > 0) {
          next = {
            ...next,
            unlockedGallery: [
              ...(next.unlockedGallery ?? ['kairo']),
              ...newGalleryFighters,
            ],
          };
          for (const fId of newGalleryFighters) {
            toastLabels.push(`${getFighterById(fId).name} Gallery Dossier`);
          }
        }
        if (toastLabels.length > 0) {
          setNewlyUnlockedToasts(toastLabels);
        }
        saveRef.current = next;
        persistSaveData(next);
        setSave(next);
      }

      if (summary.arcadeCompleted) {
        setShowArcadeEnding(true);
      }
      setPendingReplay(controllerRef.current?.getLastReplay() ?? null);
      setReplaySaved(false);
      setResult({ ...summary, newHighScore: isNewBest });
    },
    [],
  );

  const launchBattle = useCallback(
    (params: {
      mode: GameMode;
      p1Id: FighterId;
      p2Id: FighterId;
      stageId: StageId;
      arcadeIdx: number;
      arcadeTotal: number;
      survivalStreak: number;
      scoreCarry: number;
      hpCarry?: number;
    }) => {
      arcadeAudio.unlock();
      setMode(params.mode);
      setBattleOpponentId(params.p2Id);
      setBattleStageId(params.stageId);
      setArcadeStageIndex(params.arcadeIdx);
      setSurvivalWins(params.survivalStreak);
      setCarryScore(params.scoreCarry);
      setCarryHp(params.hpCarry);
      setResult(null);
      setPendingReplay(null);
      setReplaySaved(false);
      setPaused(false);
      setScreen('battle');
      setActiveMatchKey((k) => k + 1);
    },
    [],
  );

  // Mount Phaser canvas whenever battle screen enters or restarts
  useEffect(() => {
    if (screen !== 'battle' || !canvasHostRef.current) {
      return;
    }

    const controller = new ArenaGameController();
    controllerRef.current = controller;

    const chosenPalette = save.selectedPalettes?.[save.selectedP1] ?? 'default';
    const validP1Palette: PaletteVariant =
      chosenPalette === 'custom' && !save.unlockedCustomPalettes.includes(save.selectedP1)
        ? 'default'
        : chosenPalette;

    const launchConfig: BattleLaunchConfig = {
      mode,
      difficulty: save.settings.difficulty,
      p1Id: save.selectedP1,
      p2Id: battleOpponentId,
      p1Palette: validP1Palette,
      stageId: battleStageId,
      bgmOverride: save.settings.jukeboxTrackOverride ?? 'stage_default',
      roundsToWin: save.settings.roundsToWin,
      survivalHealRatio: save.settings.survivalHealRatio,
      showHitboxes: save.settings.showHitboxes,
      keyBindingsP1: save.settings.keyBindingsP1,
      trialId: activeTrialId,
      completedTrials: save.completedTrials,
      onTrialComplete: (trialId) => {
        const unlockedNames: string[] = [];
        updateSave((prev) => {
          const nextTrials = prev.completedTrials.includes(trialId)
            ? prev.completedTrials
            : [...prev.completedTrials, trialId];
          const withTrial: SaveData = { ...prev, completedTrials: nextTrials };
          const newPalettes = evaluateCustomPaletteUnlocks(withTrial);
          const newGallery = evaluateGalleryUnlocks(withTrial);
          for (const fId of newPalettes) {
            unlockedNames.push(`${getCustomPaletteMeta(fId).name} Palette`);
          }
          for (const fId of newGallery) {
            unlockedNames.push(`${getFighterById(fId).name} Gallery Dossier`);
          }
          return {
            ...withTrial,
            unlockedCustomPalettes: [
              ...(prev.unlockedCustomPalettes ?? []),
              ...newPalettes,
            ],
            unlockedGallery: [
              ...(prev.unlockedGallery ?? ['kairo']),
              ...newGallery,
            ],
          };
        });
        if (unlockedNames.length > 0) {
          setNewlyUnlockedToasts(unlockedNames);
        }
      },
      arcadeStageIndex,
      arcadeTotalStages: Math.max(1, arcadeLadder.length),
      survivalWins,
      carryScore,
      carryP1Hp: carryHp,
      onHudUpdate: (snapshot) => setHud(snapshot),
      onMatchEnd: handleMatchEnd,
    };

    controller.mount(canvasHostRef.current, launchConfig);

    return () => {
      arcadeAudio.stopMusic();
      controller.destroy();
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
  }, [
    screen,
    activeMatchKey,
    // Intentionally scoped to match launch trigger keys
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ]);

  // Escape key pause toggle during battle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (screen === 'battle' && !result) {
          setPaused((prev) => {
            const next = !prev;
            controllerRef.current?.setPaused(next);
            return next;
          });
        } else if (screen === 'settings') {
          setScreen(returnScreenFromSettings);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, result, returnScreenFromSettings]);

  // Android / browser hardware back handling
  useEffect(() => {
    return attachHardwareBackHandler(() => {
      if (screen === 'battle' && !result) {
        setPaused((prev) => {
          const next = !prev;
          controllerRef.current?.setPaused(next);
          return next;
        });
        return true;
      }
      if (screen !== 'menu' && screen !== 'loading') {
        stopBattle();
        setScreen('menu');
        return true;
      }
      return false;
    });
  }, [screen, result, stopBattle]);

  const startTournamentMatch = useCallback(
    (bracket: TournamentBracket) => {
      const nextMatch = getNextPlayerMatch(bracket);
      if (!nextMatch) return;
      const oppId = nextMatch.p1 === bracket.playerId ? nextMatch.p2! : nextMatch.p1!;
      const roundIdx =
        nextMatch.round === 'final' ? 2 : nextMatch.round === 'semi' ? 1 : 0;
      const stageId = STAGE_LIST[roundIdx % STAGE_LIST.length].id;
      launchBattle({
        mode: 'tournament',
        p1Id: bracket.playerId,
        p2Id: oppId,
        stageId,
        arcadeIdx: roundIdx,
        arcadeTotal: 3,
        survivalStreak: 0,
        scoreCarry: 0,
      });
    },
    [launchBattle],
  );

  const startFromStageSelect = useCallback(() => {
    arcadeAudio.playMenuConfirm();
    if (mode === 'tournament') {
      const bracket = createTournamentBracket(save.selectedP1);
      tournamentBracketRef.current = bracket;
      setTournamentBracket(bracket);
      setScreen('tournament_bracket');
      return;
    }
    if (mode === 'arcade') {
      const ladder = buildArcadeLadder(save.selectedP1);
      setArcadeLadder(ladder);
      launchBattle({
        mode: 'arcade',
        p1Id: save.selectedP1,
        p2Id: ladder[0],
        stageId: save.selectedStage,
        arcadeIdx: 0,
        arcadeTotal: ladder.length,
        survivalStreak: 0,
        scoreCarry: 0,
      });
    } else if (mode === 'survival') {
      const pool = FIGHTER_ROSTER.map((f) => f.id).filter((id) => id !== save.selectedP1);
      const firstOpp = pool[Math.floor(Math.random() * pool.length)];
      launchBattle({
        mode: 'survival',
        p1Id: save.selectedP1,
        p2Id: firstOpp,
        stageId: save.selectedStage,
        arcadeIdx: 0,
        arcadeTotal: 1,
        survivalStreak: 0,
        scoreCarry: 0,
      });
    } else {
      launchBattle({
        mode,
        p1Id: save.selectedP1,
        p2Id: save.selectedP2,
        stageId: save.selectedStage,
        arcadeIdx: 0,
        arcadeTotal: 1,
        survivalStreak: 0,
        scoreCarry: 0,
      });
    }
  }, [mode, save.selectedP1, save.selectedP2, save.selectedStage, launchBattle]);

  const handleQuickPlay = useCallback(() => {
    arcadeAudio.playMenuConfirm();
    const ladder = buildArcadeLadder(save.selectedP1);
    setArcadeLadder(ladder);
    launchBattle({
      mode: 'arcade',
      p1Id: save.selectedP1,
      p2Id: ladder[0],
      stageId: 'waterfall_forest',
      arcadeIdx: 0,
      arcadeTotal: ladder.length,
      survivalStreak: 0,
      scoreCarry: 0,
    });
  }, [save.selectedP1, launchBattle]);

  const handleContinueNext = useCallback(() => {
    if (!result) return;
    arcadeAudio.playMenuConfirm();

    if (mode === 'tournament') {
      stopBattle();
      setScreen('tournament_bracket');
      return;
    }

    if (mode === 'arcade' && arcadeStageIndex + 1 < arcadeLadder.length) {
      const nextIdx = arcadeStageIndex + 1;
      const nextOpp = arcadeLadder[nextIdx];
      const nextStage = STAGE_LIST[nextIdx % STAGE_LIST.length].id;
      launchBattle({
        mode: 'arcade',
        p1Id: save.selectedP1,
        p2Id: nextOpp,
        stageId: nextStage,
        arcadeIdx: nextIdx,
        arcadeTotal: arcadeLadder.length,
        survivalStreak: 0,
        scoreCarry: result.score,
      });
      return;
    }

    if (mode === 'survival') {
      const pool = FIGHTER_ROSTER.map((f) => f.id).filter((id) => id !== save.selectedP1);
      const nextOpp = pool[Math.floor(Math.random() * pool.length)];
      const nextStage = STAGE_LIST[result.survivalWins % STAGE_LIST.length].id;
      const p1Max = getFighterById(save.selectedP1).maxHp;
      const remaining = controllerRef.current?.getP1RemainingHp() ?? p1Max;
      const healedHp = Math.min(
        p1Max,
        Math.round(remaining + p1Max * save.settings.survivalHealRatio),
      );
      launchBattle({
        mode: 'survival',
        p1Id: save.selectedP1,
        p2Id: nextOpp,
        stageId: nextStage,
        arcadeIdx: 0,
        arcadeTotal: 1,
        survivalStreak: result.survivalWins,
        scoreCarry: result.score,
        hpCarry: healedHp,
      });
    }
  }, [
    result,
    mode,
    arcadeStageIndex,
    arcadeLadder,
    save.selectedP1,
    save.settings.survivalHealRatio,
    launchBattle,
    stopBattle,
  ]);

  const handlePauseToggle = () => {
    setPaused((prev) => {
      const next = !prev;
      controllerRef.current?.setPaused(next);
      return next;
    });
  };

  const handleRestartMatch = () => {
    arcadeAudio.playMenuConfirm();
    launchBattle({
      mode,
      p1Id: save.selectedP1,
      p2Id: battleOpponentId,
      stageId: battleStageId,
      arcadeIdx: arcadeStageIndex,
      arcadeTotal: Math.max(1, arcadeLadder.length),
      survivalStreak: mode === 'survival' ? 0 : survivalWins,
      scoreCarry: mode === 'survival' ? 0 : carryScore,
    });
  };

  const showVirtualControls =
    screen === 'battle' &&
    !paused &&
    !result &&
    (save.settings.showTouchControls === 'always' ||
      (save.settings.showTouchControls === 'auto' && isTouch));

  const p1SpecialReady = hud
    ? hud.p1.energy >= getFighterById(hud.p1.id).specialCost
    : false;
  const p1SuperReady = hud ? hud.p1.energy >= hud.p1.maxEnergy : false;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0d0b10]">
      {screen === 'loading' && <LoadingScreen onReady={() => setScreen('menu')} />}

      {screen === 'menu' && (
        <MainMenuScreen
          muted={save.settings.muted}
          arcadeVictories={save.arcadeVictories}
          bestSurvivalStreak={save.bestSurvivalStreak}
          unlockedGalleryCount={save.unlockedGallery?.length ?? 1}
          savedReplaysCount={save.savedReplays?.length ?? 0}
          onToggleMute={toggleMute}
          onQuickPlay={handleQuickPlay}
          onSelectMode={(selectedMode) => {
            arcadeAudio.playMenuClick();
            setMode(selectedMode);
            if (selectedMode === 'combo_trials') {
              setScreen('combo_trials');
            } else {
              setScreen('character_select');
            }
          }}
          onOpenCharacters={() => {
            arcadeAudio.playMenuClick();
            setScreen('character_select');
          }}
          onOpenGallery={() => {
            arcadeAudio.playMenuClick();
            setScreen('gallery');
          }}
          onOpenReplays={() => {
            arcadeAudio.playMenuClick();
            setScreen('replays');
          }}
          onOpenSettings={() => {
            arcadeAudio.playMenuClick();
            setReturnScreenFromSettings('menu');
            setScreen('settings');
          }}
          onOpenJukebox={() => {
            arcadeAudio.playMenuClick();
            setScreen('jukebox');
          }}
          onOpenHighScores={() => {
            arcadeAudio.playMenuClick();
            setScreen('high_scores');
          }}
        />
      )}

      {screen === 'character_select' && (
        <CharacterSelectScreen
          mode={mode}
          p1Id={save.selectedP1}
          p2Id={save.selectedP2}
          difficulty={save.settings.difficulty}
          unlockedCustomPalettes={save.unlockedCustomPalettes}
          selectedPalette={save.selectedPalettes?.[save.selectedP1] ?? 'default'}
          onSelectPalette={(variant) => {
            arcadeAudio.playMenuClick();
            updateSave((prev) => ({
              ...prev,
              selectedPalettes: {
                ...prev.selectedPalettes,
                [save.selectedP1]: variant,
              },
            }));
          }}
          onChangeP1={(id) => {
            arcadeAudio.playMenuClick();
            updateSave((prev) => ({ ...prev, selectedP1: id }));
          }}
          onChangeP2={(id) => {
            arcadeAudio.playMenuClick();
            updateSave((prev) => ({ ...prev, selectedP2: id }));
          }}
          onChangeDifficulty={(d: Difficulty) => {
            arcadeAudio.playMenuClick();
            updateSettings({ difficulty: d });
          }}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen('menu');
          }}
          onContinue={() => {
            arcadeAudio.playMenuConfirm();
            if (mode === 'tournament') {
              const bracket = createTournamentBracket(save.selectedP1);
              tournamentBracketRef.current = bracket;
              setTournamentBracket(bracket);
              setScreen('tournament_bracket');
            } else {
              setScreen('stage_select');
            }
          }}
        />
      )}

      {screen === 'stage_select' && (
        <StageSelectScreen
          stageId={save.selectedStage}
          onChangeStage={(id) => {
            arcadeAudio.playMenuClick();
            updateSave((prev) => ({ ...prev, selectedStage: id }));
          }}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen('character_select');
          }}
          onStartFight={startFromStageSelect}
        />
      )}

      {screen === 'tournament_bracket' && tournamentBracket && (
        <TournamentBracketScreen
          bracket={tournamentBracket}
          onStartNextMatch={() => {
            arcadeAudio.playMenuConfirm();
            startTournamentMatch(tournamentBracket);
          }}
          onRestartTournament={() => {
            arcadeAudio.playMenuConfirm();
            const fresh = createTournamentBracket(save.selectedP1);
            tournamentBracketRef.current = fresh;
            setTournamentBracket(fresh);
          }}
          onExit={() => {
            arcadeAudio.playMenuClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'combo_trials' && (
        <ComboTrialsScreen
          selectedFighterId={save.selectedP1}
          completedTrials={save.completedTrials}
          onSelectFighter={(id) => {
            arcadeAudio.playMenuClick();
            updateSave((prev) => ({ ...prev, selectedP1: id }));
          }}
          onStartTrial={(fighterId, trialId) => {
            arcadeAudio.playMenuConfirm();
            updateSave((prev) => ({ ...prev, selectedP1: fighterId }));
            setActiveTrialId(trialId);
            const dummyOpp = fighterId === 'akira' ? 'kairo' : 'akira';
            launchBattle({
              mode: 'combo_trials',
              p1Id: fighterId,
              p2Id: dummyOpp,
              stageId: 'mountain_dojo',
              arcadeIdx: 0,
              arcadeTotal: 1,
              survivalStreak: 0,
              scoreCarry: 0,
            });
          }}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          settings={save.settings}
          onUpdate={updateSettings}
          onResetSave={() => {
            arcadeAudio.playMenuClick();
            setSave(resetSaveData());
          }}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen(returnScreenFromSettings);
            if (returnScreenFromSettings === 'battle') {
              controllerRef.current?.setPaused(true);
            }
          }}
        />
      )}

      {screen === 'jukebox' && (
        <MusicJukeboxScreen
          settings={save.settings}
          onUpdateSettings={updateSettings}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'gallery' && (
        <GalleryScreen
          save={save}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'replays' && (
        <ReplayTheaterScreen
          replays={save.savedReplays ?? []}
          onDeleteReplay={(id) => {
            arcadeAudio.playMenuClick();
            updateSave((prev) => ({
              ...prev,
              savedReplays: (prev.savedReplays ?? []).filter((r) => r.id !== id),
            }));
          }}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'high_scores' && (
        <HighScoresScreen
          save={save}
          onBack={() => {
            arcadeAudio.playMenuClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'battle' && (
        <div className="relative h-screen w-screen overflow-hidden bg-[#0d0b10]">
          {/* Isolated Phaser canvas host — React state updates never recreate it */}
          <div ref={canvasHostRef} className="h-full w-full" />

          {hud && (
            <BattleHud
              hud={hud}
              muted={save.settings.muted}
              onToggleMute={toggleMute}
              onPause={handlePauseToggle}
              onChangeDummyBehavior={(b: TrainingStats['dummyBehavior']) => {
                controllerRef.current?.setTrainingDummyBehavior(b);
              }}
              onResetTraining={() => {
                arcadeAudio.playMenuClick();
                controllerRef.current?.resetTrainingPositions();
              }}
              onToggleDummyRecord={() => {
                arcadeAudio.playMenuClick();
                controllerRef.current?.toggleDummyRecord();
              }}
              onToggleDummyPlayback={() => {
                arcadeAudio.playMenuClick();
                controllerRef.current?.toggleDummyPlayback();
              }}
              onClearDummyRecording={() => {
                arcadeAudio.playMenuClick();
                controllerRef.current?.clearDummyRecording();
              }}
              onSelectTrialOffset={(offset) => {
                arcadeAudio.playMenuClick();
                controllerRef.current?.selectTrialByOffset(offset);
              }}
              onExitToTrials={() => {
                arcadeAudio.playMenuClick();
                stopBattle();
                setScreen('combo_trials');
              }}
              onSkipVersusIntro={() => {
                arcadeAudio.playMenuClick();
                controllerRef.current?.skipVersusIntro();
              }}
            />
          )}

          {showVirtualControls && (
            <VirtualControls
              scale={save.settings.touchControlScale}
              opacity={save.settings.touchControlOpacity}
              specialReady={p1SpecialReady}
              superReady={p1SuperReady}
            />
          )}

          {paused && !result && (
            <PauseModal
              fighterId={save.selectedP1}
              onResume={handlePauseToggle}
              onRestart={handleRestartMatch}
              onOpenSettings={() => {
                setReturnScreenFromSettings('battle');
                setScreen('settings');
              }}
              onQuitToMenu={() => {
                stopBattle();
                setScreen('menu');
              }}
            />
          )}

          {showArcadeEnding && result && (
            <ArcadeEndingModal
              fighterId={result.p1Id}
              score={result.score}
              onContinue={() => {
                arcadeAudio.playMenuConfirm();
                setShowArcadeEnding(false);
              }}
            />
          )}

          {result && !showArcadeEnding && (
            <ResultModal
              summary={result}
              hasNextArcadeStage={
                mode === 'arcade' && result.won && arcadeStageIndex + 1 < arcadeLadder.length
              }
              canSaveReplay={pendingReplay !== null}
              replaySaved={replaySaved}
              onSaveReplay={() => {
                if (!pendingReplay || replaySaved) return;
                arcadeAudio.playMenuConfirm();
                updateSave((prev) => ({
                  ...prev,
                  savedReplays: [pendingReplay, ...(prev.savedReplays ?? [])].slice(
                    0,
                    MAX_SAVED_REPLAYS,
                  ),
                }));
                setReplaySaved(true);
                setNewlyUnlockedToasts([`Saved Replay: ${pendingReplay.title}`]);
              }}
              onContinueNext={handleContinueNext}
              onRematch={handleRestartMatch}
              onChangeFighter={() => {
                stopBattle();
                setScreen('character_select');
              }}
              onReturnMenu={() => {
                stopBattle();
                setScreen('menu');
              }}
            />
          )}
        </div>
      )}

      {newlyUnlockedToasts.length > 0 && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2.5 border-2 border-amber-400 bg-[#141019]/95 px-5 py-2.5 shadow-[0_0_25px_rgba(245,158,11,0.45)]">
          <Trophy className="h-5 w-5 shrink-0 text-amber-300" />
          <div className="text-xs">
            <div className="font-mono-nums text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
              Reward Unlocked
            </div>
            <div className="font-display text-lg font-extrabold italic text-white">
              {newlyUnlockedToasts.join(' · ')}
            </div>
          </div>
        </div>
      )}

      <CrtOverlay enabled={save.settings.crtEffect} />
    </div>
  );
}
