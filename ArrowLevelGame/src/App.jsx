import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Home,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { ARROW_COLORS, LEVELS, generateRoundPuzzle } from './data/levels.js';
import WorldBackground from './components/WorldBackground.jsx';
import Arrow3D from './components/Arrow3D.jsx';
import { playSound } from './utils/sound.js';

export default function App() {
  // Game screens: 'start' | 'playing' | 'levelComplete' | 'victory'
  const [screen, setScreen] = useState('start');
  const [levelIndex, setLevelIndex] = useState(0);
  const [roundIndex, setRoundIndex] = useState(0);
  const [puzzle, setPuzzle] = useState(() => generateRoundPuzzle(LEVELS[0], 0));

  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem('arrow_game_best_score') || 0);
    } catch {
      return 0;
    }
  });
  const [streak, setStreak] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [feedbackState, setFeedbackState] = useState(null); // 'correct' | 'wrong' | null
  const [wrongIds, setWrongIds] = useState([]);
  const [floatingDelta, setFloatingDelta] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const roundTimerRef = useRef(null);
  const deltaTimerRef = useRef(null);
  const transitionTimersRef = useRef([]);

  const clearPendingTimers = useCallback(() => {
    if (roundTimerRef.current) {
      clearTimeout(roundTimerRef.current);
      roundTimerRef.current = null;
    }
    if (deltaTimerRef.current) {
      clearTimeout(deltaTimerRef.current);
      deltaTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
      transitionTimersRef.current.forEach(clearTimeout);
    };
  }, [clearPendingTimers]);

  const currentLevel = LEVELS[levelIndex] || LEVELS[0];
  const nextLevel = LEVELS[levelIndex + 1] || null;

  const accuracy = useMemo(() => {
    if (attempts === 0) return 100;
    return Math.round((correctCount / attempts) * 100);
  }, [attempts, correctCount]);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem('arrow_game_best_score', String(score));
      } catch {
        // Ignore storage errors
      }
    }
  }, [score, bestScore]);

  const triggerWorldTransition = useCallback((callback) => {
    clearPendingTimers();
    transitionTimersRef.current.forEach(clearTimeout);
    transitionTimersRef.current = [];
    setIsTransitioning(true);
    const t1 = setTimeout(() => {
      callback();
    }, 260);
    const t2 = setTimeout(() => {
      setIsTransitioning(false);
    }, 760);
    transitionTimersRef.current = [t1, t2];
  }, [clearPendingTimers]);

  const loadRound = useCallback((lvlIdx, rndIdx) => {
    const lvl = LEVELS[lvlIdx];
    setPuzzle(generateRoundPuzzle(lvl, rndIdx));
    setSelectedOptionId(null);
    setFeedbackState(null);
    setWrongIds([]);
  }, []);

  const handleStartGame = (startLevelIdx = 0) => {
    playSound('click', soundEnabled);
    triggerWorldTransition(() => {
      setLevelIndex(startLevelIdx);
      setRoundIndex(0);
      setScore(0);
      setStreak(0);
      setAttempts(0);
      setCorrectCount(0);
      setFloatingDelta(null);
      loadRound(startLevelIdx, 0);
      setScreen('playing');
    });
  };

  const handleRestartGame = () => {
    playSound('click', soundEnabled);
    triggerWorldTransition(() => {
      setLevelIndex(0);
      setRoundIndex(0);
      setScore(0);
      setStreak(0);
      setAttempts(0);
      setCorrectCount(0);
      setFloatingDelta(null);
      loadRound(0, 0);
      setScreen('playing');
    });
  };

  const handleRestartCurrentLevel = () => {
    playSound('click', soundEnabled);
    triggerWorldTransition(() => {
      setRoundIndex(0);
      setFloatingDelta(null);
      loadRound(levelIndex, 0);
      setScreen('playing');
    });
  };

  const handleNextLevel = () => {
    if (!nextLevel) {
      setScreen('victory');
      return;
    }
    playSound('click', soundEnabled);
    const nextIdx = levelIndex + 1;
    triggerWorldTransition(() => {
      setLevelIndex(nextIdx);
      setRoundIndex(0);
      setFloatingDelta(null);
      loadRound(nextIdx, 0);
      setScreen('playing');
    });
  };

  const handleJumpToLevel = (targetIdx) => {
    if (targetIdx === levelIndex && screen === 'playing') return;
    playSound('click', soundEnabled);
    triggerWorldTransition(() => {
      setLevelIndex(targetIdx);
      setRoundIndex(0);
      setFloatingDelta(null);
      loadRound(targetIdx, 0);
      setScreen('playing');
    });
  };

  const handleOptionSelect = (option) => {
    if (feedbackState === 'correct' || wrongIds.includes(option.id)) return;

    setSelectedOptionId(option.id);
    setAttempts((a) => a + 1);

    if (option.isCorrect) {
      playSound('correct', soundEnabled);
      const nextStreak = streak + 1;
      const earned = 100 + Math.min(nextStreak - 1, 5) * 25;
      setStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + earned);
      setFeedbackState('correct');
      setFloatingDelta(`+${earned}`);

      roundTimerRef.current = setTimeout(() => {
        setFloatingDelta(null);
        if (roundIndex + 1 < currentLevel.roundsCount) {
          const nextRound = roundIndex + 1;
          setRoundIndex(nextRound);
          loadRound(levelIndex, nextRound);
        } else if (levelIndex + 1 < LEVELS.length) {
          playSound('levelup', soundEnabled);
          setScreen('levelComplete');
        } else {
          playSound('levelup', soundEnabled);
          setScreen('victory');
        }
      }, 720);
    } else {
      playSound('wrong', soundEnabled);
      setStreak(0);
      setScore((s) => Math.max(0, s - 25));
      setFeedbackState('wrong');
      setWrongIds((prev) => [...prev, option.id]);
      setFloatingDelta('-25');
      deltaTimerRef.current = setTimeout(() => {
        setFloatingDelta(null);
        setFeedbackState(null);
      }, 520);
    }
  };

  return (
    <div
      className="app-shell"
      style={{
        '--theme-accent': currentLevel.accent,
        '--theme-secondary': currentLevel.secondaryAccent,
      }}
    >
      {/* Dynamic 3D Futuristic World Background */}
      <WorldBackground level={currentLevel} isTransitioning={isTransitioning} />

      {/* Top Navigation & Score HUD */}
      <header className="top-hud">
        <div className="hud-brand">
          <div className="brand-badge">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="brand-title">ARROW LEVEL GAME</div>
            <div className="brand-sub">
              {screen === 'start'
                ? '7 Futuristic 3D Worlds'
                : `Level ${currentLevel.id}/7 • ${currentLevel.name}`}
            </div>
          </div>
        </div>

        <div className="hud-metrics">
          <div className="metric-pill">
            <Trophy className="w-4 h-4 text-gold" />
            <div>
              <span className="metric-label">SCORE</span>
              <span className="metric-value">{score}</span>
            </div>
          </div>

          <div className="metric-pill hide-xs">
            <Flame className="w-4 h-4 text-pink" />
            <div>
              <span className="metric-label">STREAK</span>
              <span className="metric-value">{streak}x</span>
            </div>
          </div>

          <div className="metric-pill hide-sm">
            <Award className="w-4 h-4 text-cyan" />
            <div>
              <span className="metric-label">BEST</span>
              <span className="metric-value">{bestScore}</span>
            </div>
          </div>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSoundEnabled((v) => !v)}
            title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
            aria-label={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {screen !== 'start' && (
            <>
              <button
                type="button"
                className="hud-btn"
                onClick={handleRestartGame}
                title="Restart from Level 1"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hide-sm">Restart</span>
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  clearPendingTimers();
                  setScreen('start');
                }}
                title="Back to Start Screen"
                aria-label="Back to Start Screen"
              >
                <Home className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Centered Content Stage */}
      <main className={`main-stage ${isTransitioning ? 'is-warping' : ''}`}>
        {/* ================= START SCREEN ================= */}
        {screen === 'start' && (
          <section className="glass-stage start-card">
            <div className="pill-tag">
              <Sparkles className="w-3.5 h-3.5" />
              <span>7 UNIQUE 3D WORLDS • LONG COLORFUL 3D ARROWS</span>
            </div>

            <h1 className="hero-title">
              Navigate Every <span>3D Dimension</span>
            </h1>

            <p className="hero-desc">
              Read each level&apos;s vector rule and pick the <strong>one exact</strong> long
              colorful 3D arrow before warping into the next futuristic world.
            </p>

            {/* Showcase Row of Long Colorful 3D Arrows */}
            <div className="hero-arrow-showcase" aria-hidden="true">
              <Arrow3D angle={315} color={ARROW_COLORS[0]} size="sm" />
              <Arrow3D angle={0} color={ARROW_COLORS[2]} size="sm" />
              <Arrow3D angle={45} color={ARROW_COLORS[3]} size="sm" />
              <Arrow3D angle={270} color={ARROW_COLORS[1]} size="sm" />
            </div>

            <div className="start-cta-row">
              <button
                type="button"
                className="primary-cta"
                onClick={() => handleStartGame(0)}
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Game</span>
              </button>
            </div>

            {/* 7 Worlds Quick Launch / Preview Strip */}
            <div className="worlds-preview-wrap">
              <div className="worlds-preview-label">OR JUMP DIRECTLY INTO ANY WORLD</div>
              <div className="worlds-grid">
                {LEVELS.map((lvl, idx) => (
                  <button
                    key={lvl.key}
                    type="button"
                    className="world-chip"
                    style={{ '--chip-accent': lvl.accent }}
                    onClick={() => handleStartGame(idx)}
                  >
                    <span className="world-chip-num">LVL {lvl.id}</span>
                    <span className="world-chip-name">{lvl.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= PLAYING SCREEN ================= */}
        {screen === 'playing' && (
          <section className="glass-stage game-card">
            {/* World Theme & Round Progress Header */}
            <div className="level-banner">
              <div>
                <div className="level-world-title">
                  Level {currentLevel.id}: {currentLevel.name}
                </div>
                <div className="level-world-sub">{currentLevel.subtitle}</div>
              </div>

              <div className="round-pips" aria-label={`Round ${roundIndex + 1} of ${currentLevel.roundsCount}`}>
                <span className="round-text">
                  Round {roundIndex + 1}/{currentLevel.roundsCount}
                </span>
                <div className="pip-row">
                  {Array.from({ length: currentLevel.roundsCount }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`pip ${idx < roundIndex ? 'is-done' : idx === roundIndex ? 'is-current' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Rule Pill + Helper */}
            <div className="rule-box">
              <span className="rule-badge">{currentLevel.ruleBadge}</span>
              <p className="rule-desc">{currentLevel.ruleDesc}</p>
            </div>

            {/* Target Arrow(s) Display */}
            <div className="target-stage">
              <div className="target-label">
                {puzzle.promptArrows.length > 1 ? 'TARGET SEQUENCE' : 'TARGET ARROW'}
              </div>

              <div className="target-arrows-row">
                {puzzle.promptArrows.map((item, idx) => (
                  <div key={idx} className="target-arrow-slot">
                    <Arrow3D
                      angle={item.dir.angle}
                      color={item.color}
                      size={puzzle.promptArrows.length > 1 ? 'sm' : 'lg'}
                      label={`Target ${item.dir.label} ${item.color.name}`}
                      isTarget
                    />
                    <span className="dir-caption">
                      {item.dir.label} • {item.color.name.split(' ')[1]}
                    </span>
                  </div>
                ))}

                {puzzle.promptArrows.length > 1 && (
                  <div className="target-question-slot">
                    <div className="question-orb">?</div>
                    <span className="dir-caption">Next</span>
                  </div>
                )}
              </div>

              {floatingDelta && (
                <div
                  className={`floating-delta ${floatingDelta.startsWith('+') ? 'is-plus' : 'is-minus'}`}
                >
                  {floatingDelta}
                </div>
              )}
            </div>

            {/* Multiple Arrow Options (Only ONE Correct) */}
            <div className="options-header">
              <span>SELECT THE ONE CORRECT 3D ARROW</span>
            </div>

            <div
              className={`options-grid ${puzzle.options.length === 6 ? 'cols-6' : 'cols-4'}`}
            >
              {puzzle.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isWrong = wrongIds.includes(opt.id);
                const isCorrectHit = isSelected && feedbackState === 'correct' && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={feedbackState === 'correct' || isWrong}
                    onClick={() => handleOptionSelect(opt)}
                    className={`option-card ${isCorrectHit ? 'is-correct' : ''} ${
                      isWrong ? 'is-wrong' : ''
                    }`}
                    aria-label={`Select ${opt.dir.label} ${opt.color.name} arrow`}
                  >
                    <Arrow3D
                      angle={opt.dir.angle}
                      color={opt.color}
                      size="md"
                      label={`${opt.dir.label} ${opt.color.name}`}
                    />
                    <div className="option-meta">
                      <span>{opt.dir.label}</span>
                      {isCorrectHit && <CheckCircle2 className="w-4 h-4 text-emerald" />}
                      {isWrong && <XCircle className="w-4 h-4 text-rose" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Compact World Switcher & Quick Controls Footer */}
            <div className="stage-footer">
              <div className="level-dots-nav" aria-label="Level switcher">
                {LEVELS.map((lvl, idx) => (
                  <button
                    key={lvl.key}
                    type="button"
                    onClick={() => handleJumpToLevel(idx)}
                    className={`level-dot-btn ${idx === levelIndex ? 'is-active' : ''}`}
                    title={`Level ${lvl.id}: ${lvl.name}`}
                  >
                    {lvl.id}
                  </button>
                ))}
              </div>

              <div className="footer-right-actions">
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={handleRestartCurrentLevel}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Level</span>
                </button>
                {nextLevel && (
                  <button
                    type="button"
                    className="ghost-btn accent"
                    onClick={handleNextLevel}
                  >
                    <span>Next Level</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================= LEVEL COMPLETE SCREEN ================= */}
        {screen === 'levelComplete' && (
          <section className="glass-stage complete-card">
            <div className="pill-tag">
              <CheckCircle2 className="w-4 h-4 text-emerald" />
              <span>WORLD CLEARED</span>
            </div>

            <h2 className="complete-title">
              {currentLevel.name} Complete!
            </h2>
            <p className="hero-desc">
              You mastered <strong>{currentLevel.ruleTitle}</strong>. Ready to warp into the next
              3D dimension?
            </p>

            <div className="stats-summary-grid">
              <div className="stat-box">
                <span className="stat-label">CURRENT SCORE</span>
                <span className="stat-val">{score}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">ACCURACY</span>
                <span className="stat-val">{accuracy}%</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">STREAK</span>
                <span className="stat-val">{streak}x</span>
              </div>
            </div>

            {nextLevel && (
              <div className="next-world-preview">
                <span className="next-world-kicker">UP NEXT • LEVEL {nextLevel.id}</span>
                <div className="next-world-name">{nextLevel.name}</div>
                <div className="next-world-sub">{nextLevel.subtitle}</div>
              </div>
            )}

            <div className="complete-actions">
              <button
                type="button"
                className="secondary-cta"
                onClick={handleRestartCurrentLevel}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Level</span>
              </button>

              <button
                type="button"
                className="primary-cta"
                onClick={handleNextLevel}
              >
                <span>Next Level</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* ================= FINAL VICTORY SCREEN ================= */}
        {screen === 'victory' && (
          <section className="glass-stage complete-card">
            <div className="pill-tag">
              <Trophy className="w-4 h-4 text-gold" />
              <span>ALL 7 WORLDS CONQUERED</span>
            </div>

            <h2 className="complete-title">3D Dimension Master!</h2>
            <p className="hero-desc">
              You completed every single futuristic world from Space Galaxy to Volcano World!
            </p>

            <div className="stats-summary-grid">
              <div className="stat-box">
                <span className="stat-label">FINAL SCORE</span>
                <span className="stat-val">{score}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">BEST SCORE</span>
                <span className="stat-val">{bestScore}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">ACCURACY</span>
                <span className="stat-val">{accuracy}%</span>
              </div>
            </div>

            <div className="complete-actions">
              <button
                type="button"
                className="secondary-cta"
                onClick={() => setScreen('start')}
              >
                <Home className="w-4 h-4" />
                <span>World Menu</span>
              </button>

              <button
                type="button"
                className="primary-cta"
                onClick={handleRestartGame}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
