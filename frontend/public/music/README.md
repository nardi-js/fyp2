# Game Music Folder

Add your MP3 files here for background music!

## Expected Files

The music player is configured to look for these files:
- `adventure.mp3` - Main adventure/exploration theme
- `battle.mp3` - Battle/mission music
- `victory.mp3` - Victory fanfare

## How to Add Music

1. Download or create MP3 files
2. Rename them to match the expected filenames above
3. Place them in this folder (`/public/music/`)
4. Refresh the app

## Free Game Music Resources

You can find free game music at:
- https://freemusicarchive.org/
- https://incompetech.com/music/
- https://www.bensound.com/
- https://pixabay.com/music/

## Customizing Tracks

To add more tracks or change track names, edit:
`/src/components/MusicPlayer.jsx`

Look for the `tracks` array and modify it:

```javascript
const tracks = [
  { name: 'Your Track Name', src: '/music/your-file.mp3' },
  // Add more tracks here
];
```
