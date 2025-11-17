<template>
  <div class="demo">
    <h1>Video Chapters Demo</h1>
    <VideoChapters
      :video-url="videoUrl"
      :auto-generate="true"
      :num-chapters="5"
      @chapter-click="onChapterClick"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'

// Using a publicly available test video with CORS support
// Note: Thumbnail generation requires CORS-enabled videos
// For local videos, thumbnails will work without CORS issues
const videoUrl = ref('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4')

const onChapterClick = ({ chapter, index }) => {
  console.log('Chapter clicked:', chapter, index)
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  padding: 20px;
  background: #f5f5f5;
}

.demo {
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #2c3e50;
}
</style>

