# Mission Play System - Battle Visualization & Hint System

## Overview

Enhanced mission play experience dengan split-panel layout yang menampilkan battle visualization dan hint system untuk coding challenges.

## Features Implemented

### 1. **Split Panel Layout**

- **Left Panel**: Visual representation (Map atau Battle)
- **Right Panel**: Mission content (Questions, Code, Writing, dll)

### 2. **Mission Map**

- Visualisasi semua mission dalam skill sebagai path
- Hero character positioned at current mission (dengan pin marker)
- Boss di akhir path
- Progress indicator
- Animated path connections
- Status indicators: Completed ✓ | Current (animated) | Locked

### 3. **Battle Visualization**

- Hero vs Monster/Boss battle scene
- Health bars untuk player & monster
- Attack animations dengan visual effects
- Character customization integration
- Victory/Defeat overlays

### 4. **Auto-Switch to Battle View**

- Ketika user mulai menjawab pertanyaan → otomatis switch ke battle view
- Trigger events:
  - MCQ: Saat klik jawaban
  - Matching: Saat pilih match
  - Coding: Saat mulai typing code
  - Writing: Saat mulai typing
  - Coding Submit: Saat run code

### 5. **Coding Challenge with Hint System**

**Features:**

- ✅ Code editor dengan syntax highlighting
- ✅ Collapsible hint section
- ✅ Multiple hints (default 3, customizable via backend)
- ✅ Individual hint reveal (click to show/hide)
- ✅ Eye icon untuk toggle visibility
- ✅ Yellow theme untuk hint indicators
- ✅ Test cases display

**Hint System Usage:**

```javascript
// Backend mission content example:
{
  type: "coding",
  content: {
    prompt: "Create a function that reverses a string",
    starterCode: "function reverseString(str) {\n  // Your code here\n}",
    hints: [
      "Think about array methods that can help with reversing",
      "String can be converted to array using split()",
      "After reversing array, join it back to string"
    ],
    testCases: [
      "reverseString('hello') → 'olleh'",
      "reverseString('world') → 'dlrow'"
    ]
  }
}
```

**Hint Characteristics:**

- Tidak terlalu jelas (gradual clues)
- Progressive difficulty (hint 1 → paling umum, hint 3 → lebih spesifik)
- User dapat choose mana yang ingin dilihat
- Tidak memberikan jawaban langsung

### 6. **Battle Status Indicator**

- "⚔️ BATTLE IN PROGRESS" badge saat user sedang menjawab
- Pulsing animation effect
- Red theme untuk urgency

## Component Structure

```
MissionPlay.jsx (Main)
├── GamePanel.jsx (Split Layout)
│   ├── Left Panel
│   │   ├── MissionMap.jsx (Map view)
│   │   └── BattleVisualization.jsx (Battle view)
│   └── Right Panel
│       ├── CodingChallenge.jsx (with hints)
│       ├── QuestionProgress.jsx (MCQ)
│       ├── MatchingQuestion.jsx
│       └── WritingPrompt.jsx
```

## User Flow

1. **Start Mission** → Melihat Map dengan hero position
2. **Click Answer/Start Typing** → Auto-switch to Battle View
3. **Need Help?** → Click hint button (untuk coding)
4. **Reveal Hints** → Click individual hints untuk melihat
5. **Submit Answer** → Battle animation plays
6. **Correct Answer** → Hero attacks, monster health decreases
7. **Wrong Answer** → Monster attacks, player health decreases
8. **Complete Mission** → Victory/Defeat modal

## State Management

```javascript
// Key states untuk battle system:
- isAnswering: Auto-switch to battle view
- showMapView: Toggle between map/battle
- isAttacking: Hero attack animation
- monsterAttack: Monster attack animation
- playerHealth/monsterHealth: Health tracking
```

## Animations

- **Path Drawing**: SVG line animations untuk mission paths
- **Node Scaling**: Current mission pulses
- **Battle Attacks**: Hero/Monster slide & scale animations
- **Health Bars**: Smooth width transitions
- **Hint Reveal**: Slide down animation

## Responsive Design

- Desktop: Side-by-side panels
- Mobile: Stacked panels
- Height adapts to content
- Scrollable right panel untuk long content

## Future Enhancements

- [ ] Different battle backgrounds per skill category
- [ ] Sound effects untuk attacks
- [ ] Combo system untuk correct streaks
- [ ] Achievement unlocks during battle
- [ ] Multiplayer battle mode
- [ ] Custom character animations based on body type
