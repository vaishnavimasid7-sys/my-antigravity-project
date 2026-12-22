// Arrow directions in degrees (0 = pointing Right / East, clockwise)
export const DIRECTIONS = [
  { id: 'E', label: 'Right', angle: 0 },
  { id: 'SE', label: 'Down-Right', angle: 45 },
  { id: 'S', label: 'Down', angle: 90 },
  { id: 'SW', label: 'Down-Left', angle: 135 },
  { id: 'W', label: 'Left', angle: 180 },
  { id: 'NW', label: 'Up-Left', angle: 225 },
  { id: 'N', label: 'Up', angle: 270 },
  { id: 'NE', label: 'Up-Right', angle: 315 },
];

export const CARDINAL_DIRECTIONS = DIRECTIONS.filter((d) => d.angle % 90 === 0);

// Vibrant neon 3D arrow palettes (purple, electric blue, pink, cyan, gold, emerald)
export const ARROW_COLORS = [
  {
    id: 'cyan',
    name: 'Electric Cyan',
    primary: '#00f5ff',
    secondary: '#0088ff',
    dark: '#003e7e',
    highlight: '#d6fcff',
    glow: 'rgba(0, 245, 255, 0.72)',
  },
  {
    id: 'purple',
    name: 'Cosmic Purple',
    primary: '#c084fc',
    secondary: '#7e22ce',
    dark: '#3b0764',
    highlight: '#f5e8ff',
    glow: 'rgba(192, 132, 252, 0.72)',
  },
  {
    id: 'pink',
    name: 'Neon Pink',
    primary: '#ff4ecd',
    secondary: '#db2777',
    dark: '#6b083b',
    highlight: '#ffe0f7',
    glow: 'rgba(255, 78, 205, 0.72)',
  },
  {
    id: 'gold',
    name: 'Solar Gold',
    primary: '#ffd54f',
    secondary: '#f59e0b',
    dark: '#78350f',
    highlight: '#fff8db',
    glow: 'rgba(255, 213, 79, 0.72)',
  },
  {
    id: 'blue',
    name: 'Hyper Blue',
    primary: '#38bdf8',
    secondary: '#2563eb',
    dark: '#172554',
    highlight: '#e0f2fe',
    glow: 'rgba(56, 189, 248, 0.72)',
  },
  {
    id: 'emerald',
    name: 'Prism Mint',
    primary: '#34d399',
    secondary: '#059669',
    dark: '#064e3b',
    highlight: '#d1fae5',
    glow: 'rgba(52, 211, 153, 0.72)',
  },
];

export const LEVELS = [
  {
    id: 1,
    key: 'space',
    name: 'Space Galaxy',
    subtitle: 'Planets, Stars & Glowing Nebulae',
    ruleTitle: 'Direct Vector Match',
    ruleBadge: 'MATCH EXACT DIRECTION & COLOR',
    ruleDesc: 'Select the long 3D arrow that matches both the direction and color of the target.',
    roundsCount: 3,
    optionCount: 4,
    accent: '#c084fc',
    secondaryAccent: '#00f5ff',
    skyGradient: ['#060318', '#150a3c', '#091a3a'],
  },
  {
    id: 2,
    key: 'cyber',
    name: 'Cyber City',
    subtitle: 'Futuristic Skyline & Neon Lights',
    ruleTitle: 'Reverse Signal (180°)',
    ruleBadge: 'SELECT OPPOSITE DIRECTION (180°)',
    ruleDesc: 'Cyber grid inverted! Choose the same-colored 3D arrow pointing the exact opposite way.',
    roundsCount: 3,
    optionCount: 4,
    accent: '#00f5ff',
    secondaryAccent: '#ff4ecd',
    skyGradient: ['#04071a', '#160c38', '#091f36'],
  },
  {
    id: 3,
    key: 'underwater',
    name: 'Underwater World',
    subtitle: 'Coral Reefs, Bubbles & Sea Creatures',
    ruleTitle: 'Ocean Current (+90°)',
    ruleBadge: 'ROTATE 90° CLOCKWISE',
    ruleDesc: 'The deep current turns the target 90° clockwise. Pick the resulting 3D arrow!',
    roundsCount: 3,
    optionCount: 4,
    accent: '#38bdf8',
    secondaryAccent: '#34d399',
    skyGradient: ['#020c24', '#04234a', '#063d5c'],
  },
  {
    id: 4,
    key: 'fantasy',
    name: 'Fantasy World',
    subtitle: 'Floating Islands & Magical Skies',
    ruleTitle: 'Arcane Sequence',
    ruleBadge: 'COMPLETE THE 4-ARROW SEQUENCE',
    ruleDesc: 'Follow the rotating magical arrow sequence and pick the missing 4th 3D arrow.',
    roundsCount: 3,
    optionCount: 4,
    accent: '#ff4ecd',
    secondaryAccent: '#ffd54f',
    skyGradient: ['#1a0836', '#3b1054', '#16244f'],
  },
  {
    id: 5,
    key: 'desert',
    name: 'Desert World',
    subtitle: 'Golden Dunes & Radiant Sunsets',
    ruleTitle: 'Mirage Mirror',
    ruleBadge: 'HORIZONTAL MIRROR FLIP',
    ruleDesc: 'Reflected across the desert mirage! Pick the horizontally flipped 3D arrow (left ↔ right).',
    roundsCount: 3,
    optionCount: 4,
    accent: '#ffd54f',
    secondaryAccent: '#ff4ecd',
    skyGradient: ['#1f0b2e', '#581c45', '#923d28'],
  },
  {
    id: 6,
    key: 'ice',
    name: 'Ice World',
    subtitle: 'Frozen Peaks & Glowing Blue Crystals',
    ruleTitle: 'Crystal Refraction',
    ruleBadge: 'EXACT DIRECTION & CRYSTAL COLOR',
    ruleDesc: 'Watch closely! Ignore decoy twin arrows that differ in color or slight 45° angle.',
    roundsCount: 4,
    optionCount: 6,
    accent: '#00f5ff',
    secondaryAccent: '#38bdf8',
    skyGradient: ['#030d24', '#0a254d', '#133b6e'],
  },
  {
    id: 7,
    key: 'volcano',
    name: 'Volcano World',
    subtitle: 'Volcanic Peaks & Glowing Lava',
    ruleTitle: 'Magma Vortex (-90°)',
    ruleBadge: 'ROTATE 90° COUNTER-CLOCKWISE',
    ruleDesc: 'Final trial! Rotate the target 90° counter-clockwise and match its neon core.',
    roundsCount: 4,
    optionCount: 6,
    accent: '#ffd54f',
    secondaryAccent: '#ff4ecd',
    skyGradient: ['#160412', '#38091a', '#59140e'],
  },
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getDirectionByAngle(angle) {
  const norm = ((angle % 360) + 360) % 360;
  return DIRECTIONS.find((d) => d.angle === norm) || DIRECTIONS[0];
}

function mirrorHorizontalAngle(angle) {
  // Mirror across vertical axis: E(0)<->W(180), NE(315)<->NW(225), SE(45)<->SW(135), N(270)->N, S(90)->S
  const norm = ((angle % 360) + 360) % 360;
  return (540 - norm) % 360;
}

/**
 * Generates a puzzle round where ONLY ONE option is correct.
 * All options are unique (direction + color pair) so there is never an ambiguous duplicate.
 */
export function generateRoundPuzzle(level, roundIndex) {
  const key = level.key;
  const optionCount = level.optionCount || 4;

  // Choose base target color and direction
  const colorPool = shuffle(ARROW_COLORS);
  const targetColor = colorPool[0];
  const secondaryColor = colorPool[1];
  const thirdColor = colorPool[2];

  // For mirror level, avoid pure N/S so horizontal flip is visually meaningful
  const dirPool =
    key === 'desert'
      ? DIRECTIONS.filter((d) => d.angle !== 90 && d.angle !== 270)
      : key === 'ice' || key === 'volcano'
        ? DIRECTIONS
        : roundIndex === 0
          ? CARDINAL_DIRECTIONS
          : DIRECTIONS;

  const targetDir = dirPool[Math.floor(Math.random() * dirPool.length)];

  let promptArrows = [];
  let correctDir = targetDir;
  let correctColor = targetColor;
  let helperHint = '';

  if (key === 'space') {
    // Exact match
    promptArrows = [{ dir: targetDir, color: targetColor }];
    correctDir = targetDir;
    correctColor = targetColor;
    helperHint = `Target points ${targetDir.label} in ${targetColor.name}`;
  } else if (key === 'cyber') {
    // 180 degree opposite
    promptArrows = [{ dir: targetDir, color: targetColor }];
    correctDir = getDirectionByAngle(targetDir.angle + 180);
    correctColor = targetColor;
    helperHint = `Opposite of ${targetDir.label} is ${correctDir.label}`;
  } else if (key === 'underwater') {
    // +90 clockwise
    promptArrows = [{ dir: targetDir, color: targetColor }];
    correctDir = getDirectionByAngle(targetDir.angle + 90);
    correctColor = targetColor;
    helperHint = `${targetDir.label} rotated 90° clockwise → ${correctDir.label}`;
  } else if (key === 'fantasy') {
    // 4-arrow step sequence (+45° or +90° clockwise)
    const step = roundIndex % 2 === 0 ? 90 : 45;
    const d1 = targetDir;
    const d2 = getDirectionByAngle(d1.angle + step);
    const d3 = getDirectionByAngle(d1.angle + step * 2);
    const d4 = getDirectionByAngle(d1.angle + step * 3);
    promptArrows = [
      { dir: d1, color: targetColor },
      { dir: d2, color: targetColor },
      { dir: d3, color: targetColor },
    ];
    correctDir = d4;
    correctColor = targetColor;
    helperHint = `Each step rotates +${step}° clockwise`;
  } else if (key === 'desert') {
    // Horizontal mirror
    promptArrows = [{ dir: targetDir, color: targetColor }];
    correctDir = getDirectionByAngle(mirrorHorizontalAngle(targetDir.angle));
    correctColor = targetColor;
    helperHint = `Mirrored left ↔ right from ${targetDir.label} → ${correctDir.label}`;
  } else if (key === 'ice') {
    // Exact crystal direction & color amidst close decoys
    promptArrows = [{ dir: targetDir, color: targetColor }];
    correctDir = targetDir;
    correctColor = targetColor;
    helperHint = `Match both ${targetDir.label} and ${targetColor.name}`;
  } else if (key === 'volcano') {
    // -90 counter-clockwise
    promptArrows = [{ dir: targetDir, color: targetColor }];
    correctDir = getDirectionByAngle(targetDir.angle - 90);
    correctColor = targetColor;
    helperHint = `${targetDir.label} rotated 90° counter-clockwise → ${correctDir.label}`;
  }

  // Build unique decoys so ONLY ONE option matches (correctDir.id + correctColor.id)
  const correctOption = {
    id: `${correctDir.id}-${correctColor.id}`,
    dir: correctDir,
    color: correctColor,
    isCorrect: true,
  };

  const usedKeys = new Set([correctOption.id]);
  const options = [correctOption];

  // Prioritize tempting, smart decoys first (same color wrong angle, or same angle wrong color)
  const candidateDecoys = [
    { dir: getDirectionByAngle(correctDir.angle + 180), color: correctColor },
    { dir: getDirectionByAngle(correctDir.angle + 90), color: correctColor },
    { dir: getDirectionByAngle(correctDir.angle - 90), color: correctColor },
    { dir: getDirectionByAngle(correctDir.angle + 45), color: correctColor },
    { dir: correctDir, color: secondaryColor },
    { dir: correctDir, color: thirdColor },
    { dir: getDirectionByAngle(correctDir.angle - 45), color: secondaryColor },
    { dir: getDirectionByAngle(correctDir.angle + 135), color: thirdColor },
  ];

  for (const cand of candidateDecoys) {
    if (options.length >= optionCount) break;
    const optId = `${cand.dir.id}-${cand.color.id}`;
    if (!usedKeys.has(optId)) {
      usedKeys.add(optId);
      options.push({
        id: optId,
        dir: cand.dir,
        color: cand.color,
        isCorrect: false,
      });
    }
  }

  // Fallback fill if needed
  while (options.length < optionCount) {
    const rDir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
    const rCol = ARROW_COLORS[Math.floor(Math.random() * ARROW_COLORS.length)];
    const optId = `${rDir.id}-${rCol.id}`;
    if (!usedKeys.has(optId)) {
      usedKeys.add(optId);
      options.push({
        id: optId,
        dir: rDir,
        color: rCol,
        isCorrect: false,
      });
    }
  }

  return {
    id: `${level.key}-${roundIndex}-${Date.now()}`,
    levelKey: key,
    promptArrows,
    options: shuffle(options),
    correctId: correctOption.id,
    helperHint,
  };
}
