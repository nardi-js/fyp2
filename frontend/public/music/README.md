# Game Music Folder

Add your MP3 files here for background music!

## Required Files

### For Landing Page (Auto-play)
- `swordland.mp3` - Epic theme music (like Swordland from SAO)

### For In-Game Music Player
- `adventure.mp3` - Main adventure/exploration theme
- `battle.mp3` - Battle/mission music
- `victory.mp3` - Victory fanfare

## How to Add Music

1. Download the music files
2. Rename them to match the expected filenames above
3. Place them in this folder (`/public/music/`)
4. Refresh the app

## Recommended: Swordland Style Music

For the landing page, you need epic orchestral music like "Swordland" from Sword Art Online.

You can find similar epic music at:
- https://pixabay.com/music/search/epic%20orchestral/
- https://freemusicarchive.org/
- Search "epic orchestral game music" on YouTube Audio Library

## Customizing Tracks

To add more tracks to the in-game music player, edit:
`/src/components/MusicPlayer.jsx`

Look for the `tracks` array and modify it:

```javascript
const tracks = [
  { name: 'Your Track Name', src: '/music/your-file.mp3' },
  // Add more tracks here
];
```

## Note
The landing page music (`swordland.mp3`) will auto-play when users visit the welcome page.
Due to browser autoplay policies, music may not play until user interacts with the page.
