# Interactive Mission System

## Overview

The mission system features an interactive split-panel interface with visual mission maps, character progression, and battle visualizations.

## Features

### 1. Split-Panel Layout (GamePanel)

- **Left Panel**: Interactive mission map or battle visualization
- **Right Panel**: Mission content, preview, or questions
- Responsive design (stacked on mobile, side-by-side on desktop)

### 2. Interactive Mission Map

#### User Interactions

- **Single Click**: Preview mission details in the right panel
  - Shows mission description, status, XP reward
  - Displays monster information
  - Shows type, duration, and requirements
- **Double Click**: Navigate directly to mission gameplay
  - Opens mission if unlocked
  - Shows error toast if locked
  - Seamless transition to MissionPlay page

#### Visual Feedback

- **Mission States**:

  - ✅ **Completed**: Green color, checkmark icon
  - 🎮 **In Progress**: Purple color, current mission indicator
  - 🔓 **Available**: Cyan/blue color, ready to play
  - 🔒 **Locked**: Gray color, requires previous missions

- **Interactive States**:

  - Hover: Scale animation on unlocked missions
  - Selected: Blue ring highlight
  - Cursor: Pointer for clickable, not-allowed for locked

- **Visual Elements**:
  - Hero character positioned on current mission with pin marker
  - SVG path showing mission progression
  - Boss monster at end of path
  - Tooltips with interaction instructions

### 3. Mission Preview Component

Located in the right panel when a mission is clicked.

**Displays**:

- Mission icon and title
- Status badge (Completed/In Progress/Locked/Available)
- Description box
- Details grid:
  - XP Reward
  - Estimated Duration
- Mission type card
- Monster information (if applicable)
- Play button (or locked message)

**Tip Display**:
Shows "💡 Tip: Double-click mission nodes on the map to start quickly"

### 4. Battle Visualization

Automatically switches from map view when user starts answering questions.

**Components**:

- Hero on left (with CharacterAvatar)
- Monster on right
- Health bars with gradient fills
- Attack animations (translation + scale effects)
- Battle status indicator: "⚔️ BATTLE IN PROGRESS"
- Victory/Defeat overlays

**Auto-Switch Triggers**:

- MCQ: When user selects answer
- Coding: When user types in code editor
- Writing: When user types response
- Matching: When user starts matching

### 5. Skill Detail Page Enhancements

**Mission Overview Section**:

- Shows first 5 missions with descriptions
- Displays mission type, XP, and monster
- Status indicators for each mission
- Numbered badges (1, 2, 3...)
- Expandable list with "+N more missions" indicator

**Information Display**:

- Mission type badges with color coding
- XP rewards with Zap icon
- Monster names with Skull icon
- Completion status with icons

## Navigation Flow

```
Skills Page
    ↓
Skill Detail
    ↓ (Take Skill / Continue Missions)
Mission Map Page (Interactive)
    ↓ (Click mission = Preview)
    ↓ (Double-click mission = Navigate)
Mission Play Page
    ↓ (Map ↔ Battle Auto-Switch)
    ↓ (Complete mission)
Back to Mission Map (Next mission ready)
```

## Component Architecture

### Pages

- **SkillDetail.jsx**: Shows skill info + mission overview
- **Missions.jsx**: Interactive mission map with preview
- **MissionPlay.jsx**: Gameplay with map/battle toggle

### Components

- **GamePanel.jsx**: Split-panel container
- **MissionMap.jsx**: Interactive SVG mission map
- **MissionPreview.jsx**: Mission detail preview
- **BattleVisualization.jsx**: Real-time battle display
- **CodingChallenge.jsx**: Code editor with hints

## State Management

### Mission Map (Missions.jsx)

```javascript
- selectedMissionIndex: Currently selected mission (for preview)
- selectedMission: Full mission object for preview
- missions: Array of all missions in skill
```

### Mission Play (MissionPlay.jsx)

```javascript
- showMapView: Toggle between map and battle view
- isAnswering: Auto-switches to battle when true
- allMissions: All missions for map display
- currentMissionIndexInSkill: Hero position on map
```

## Keyboard Support (Future Enhancement)

- Arrow Up/Down: Navigate between missions
- Enter: Open selected mission
- Escape: Close preview

## Mobile Responsiveness

- Stacked layout on small screens
- Touch-friendly clickable areas
- Simplified tooltips for mobile
- Responsive font sizes and spacing

## Color Coding

### Mission Types

- **MCQ**: Blue (bg-blue-500/20 text-blue-400)
- **Writing**: Purple (bg-purple-500/20 text-purple-400)
- **Matching**: Green (bg-green-500/20 text-green-400)
- **Coding**: Orange (bg-orange-500/20 text-orange-400)

### Mission Status

- **Completed**: Green (#10B981)
- **In Progress**: Purple (game-purple)
- **Available**: Cyan (game-cyan)
- **Locked**: Gray (#6B7280)

## Best Practices

1. **Click vs Double-Click**:

   - Single click for preview (non-committal)
   - Double-click for action (intentional)

2. **Visual Feedback**:

   - Always show current state clearly
   - Provide hover feedback for interactive elements
   - Use tooltips to guide user interactions

3. **Auto-Switch Timing**:

   - Switch to battle immediately when user starts answering
   - Keep battle view until mission completion
   - Return to map view after submission

4. **Error Handling**:
   - Show toast errors for locked missions
   - Disable locked mission interactions
   - Clear visual indication of locked state

## Files Modified/Created

### Created

- `frontend/src/components/skill-mission/mission/GamePanel.jsx`
- `frontend/src/components/skill-mission/mission/MissionMap.jsx`
- `frontend/src/components/skill-mission/mission/MissionPreview.jsx`
- `frontend/src/components/skill-mission/mission/BattleVisualization.jsx`
- `frontend/INTERACTIVE_MISSION_SYSTEM.md`

### Modified

- `frontend/src/pages/skill-mission/Missions.jsx`
- `frontend/src/pages/skill-mission/SkillDetail.jsx`
- `frontend/src/pages/skill-mission/MissionPlay.jsx`
- `frontend/src/components/skill-mission/mission/CodingChallenge.jsx`
