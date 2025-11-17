# Video Chapters

A Vue 3 component for displaying video chapters with auto-generated thumbnails. Works with both HTML5 video elements and Vimeo players.

## Features

- 🎬 Automatic thumbnail generation from video frames
- 📚 Chapter navigation with visual thumbnails
- 🎯 Click to jump to any chapter
- 🖼️ Horizontal chapter layout
- ⚡ Works with local videos (no CORS issues)
- 🎥 Supports both HTML5 video and Vimeo

## Important Notes

### CORS Requirements

**Thumbnail generation requires CORS-enabled videos.** When using remote video URLs:
- The video server must include `Access-Control-Allow-Origin` headers
- Local videos (same origin) work without CORS issues
- If thumbnails fail to generate, check the browser console for CORS errors

For best results, host videos on the same domain or use a CORS-enabled CDN.

## Installation

```bash
npm install video-chapters
```

## Usage

### Basic Example

```vue
<template>
  <VideoChapters
    :video-url="videoUrl"
    :chapters="chapters"
    @chapter-click="handleChapterClick"
  />
</template>

<script setup>
import { ref } from 'vue'
import VideoChapters from 'video-chapters'

const videoUrl = ref('/path/to/video.mp4')
const chapters = ref([
  { title: 'Introduction', startTime: 0 },
  { title: 'Main Content', startTime: 30 },
  { title: 'Conclusion', startTime: 60 }
])
</script>
```

### With Auto-Generated Chapters

```vue
<template>
  <VideoChapters
    :video-url="videoUrl"
    :auto-generate="true"
    :num-chapters="5"
  />
</template>

<script setup>
import VideoChapters from 'video-chapters'

const videoUrl = ref('/path/to/video.mp4')
</script>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `video-url` | String | - | URL of the video file |
| `chapters` | Array | [] | Array of chapter objects `{title: string, startTime: number}` |
| `auto-generate` | Boolean | false | Automatically generate equal chapters |
| `num-chapters` | Number | 5 | Number of chapters to generate if `auto-generate` is true |
| `thumbnail-width` | Number | 320 | Width of generated thumbnails |
| `thumbnail-height` | Number | 180 | Height of generated thumbnails |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `chapter-click` | `{chapter, index}` | Emitted when a chapter is clicked |

## License

MIT


