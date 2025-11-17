<template>
  <div class="video-chapters-wrapper">
    <!-- HTML5 Video Player -->
    <video
      v-if="videoUrl"
      ref="videoPlayerRef"
      :src="videoUrl"
      controls
      class="video-player"
      @loadedmetadata="onVideoLoaded"
      @timeupdate="onVideoTimeUpdate"
    />
    
    <div v-if="chapters.length > 0" class="chapters-container">
      <div class="chapters-list">
        <button
          v-for="(chapter, index) in chapters"
          :key="index"
          @click="goToChapter(chapter)"
          :class="{ active: currentChapterIndex === index }"
          class="chapter-button"
        >
          <img 
            v-if="chapter.thumbnailUrl" 
            :src="chapter.thumbnailUrl" 
            :alt="chapter.title"
            class="chapter-thumbnail"
            @error="handleThumbnailError(chapter)"
          />
          <div v-else class="chapter-thumbnail-placeholder">
            <span>No thumbnail</span>
          </div>
          <div class="chapter-content">
            <span class="chapter-title">{{ chapter.title }}</span>
            <span class="chapter-time">{{ formatTime(chapter.startTime) }}</span>
          </div>
        </button>
      </div>
    </div>
    
    <div v-else-if="loadingChapters" class="loading">
      Loading chapters and generating thumbnails...
    </div>
    
    <div v-else-if="playerReady && !loadingChapters" class="no-chapters">
      No chapters available for this video
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { generateChapterThumbnailsFromElement, generateEqualChapters } from './utils/videoThumbnails.js'

const props = defineProps({
  videoUrl: {
    type: String,
    required: true
  },
  chapters: {
    type: Array,
    default: () => []
  },
  autoGenerate: {
    type: Boolean,
    default: false
  },
  numChapters: {
    type: Number,
    default: 5
  },
  thumbnailWidth: {
    type: Number,
    default: 320
  },
  thumbnailHeight: {
    type: Number,
    default: 180
  }
})

const emit = defineEmits(['chapter-click'])

const videoPlayerRef = ref(null)
const playerReady = ref(false)
const chapters = ref([])
const loadingChapters = ref(false)
const currentChapterIndex = ref(-1)
const videoDuration = ref(0)

// Handle HTML5 video loaded
const onVideoLoaded = async () => {
  if (!videoPlayerRef.value) return
  
  playerReady.value = true
  loadingChapters.value = true
  
  try {
    const video = videoPlayerRef.value
    const duration = video.duration
    
    if (!duration || isNaN(duration)) {
      throw new Error('Could not determine video duration')
    }
    
    videoDuration.value = duration
    
    // Wait for video to be ready for seeking
    if (video.readyState < 2) {
      await new Promise((resolve) => {
        const onCanPlay = () => {
          video.removeEventListener('canplay', onCanPlay)
          resolve()
        }
        video.addEventListener('canplay', onCanPlay)
      })
    }
    
    // Determine chapter definitions
    let chapterDefinitions = []
    
    if (props.autoGenerate) {
      // Auto-generate equal chapters
      chapterDefinitions = generateEqualChapters(duration, props.numChapters, 'Chapter')
    } else if (props.chapters && props.chapters.length > 0) {
      // Use provided chapters
      chapterDefinitions = props.chapters
    } else {
      // Default: auto-generate 5 chapters
      chapterDefinitions = generateEqualChapters(duration, 5, 'Chapter')
    }
    
    console.log('Video duration:', duration, 'seconds')
    console.log('Generating thumbnails for chapters:', chapterDefinitions)
    
    // Generate thumbnails for each chapter
    const chaptersWithThumbnails = await generateChapterThumbnailsFromElement(
      video,
      chapterDefinitions,
      props.thumbnailWidth,
      props.thumbnailHeight
    )
    
    chapters.value = chaptersWithThumbnails
    console.log('Chapters loaded with thumbnails:', chapters.value)
    
    // Reset video to beginning
    video.currentTime = 0
  } catch (error) {
    console.error('Error generating chapters:', error)
    chapters.value = []
  } finally {
    loadingChapters.value = false
  }
}

// Handle video time updates to track current chapter
const onVideoTimeUpdate = () => {
  if (!videoPlayerRef.value) return
  
  const currentTime = videoPlayerRef.value.currentTime
  const index = chapters.value.findIndex(
    (chapter, idx) => {
      const nextChapter = chapters.value[idx + 1]
      return currentTime >= chapter.startTime && 
             (!nextChapter || currentTime < nextChapter.startTime)
    }
  )
  
  if (index !== -1 && currentChapterIndex.value !== index) {
    currentChapterIndex.value = index
  }
}

const handleThumbnailError = (chapter) => {
  console.log('Thumbnail failed to load:', chapter.title)
}

const goToChapter = async (chapter) => {
  if (!videoPlayerRef.value) {
    console.error('Video player not available')
    return
  }
  
  try {
    const video = videoPlayerRef.value
    console.log('Seeking to chapter:', chapter, 'at time:', chapter.startTime)
    
    // Set the current time and wait for seek to complete
    video.currentTime = chapter.startTime
    
    // Wait for the seeked event before playing
    await new Promise((resolve) => {
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked)
        resolve()
      }
      video.addEventListener('seeked', onSeeked, { once: true })
      
      // Fallback timeout in case seeked doesn't fire
      setTimeout(() => {
        video.removeEventListener('seeked', onSeeked)
        resolve()
      }, 500)
    })
    
    // Start playing after seek is complete
    try {
      const playPromise = video.play()
      if (playPromise !== undefined) {
        await playPromise
      }
    } catch (playError) {
      // If autoplay is blocked, log but don't fail
      console.warn('Autoplay was blocked:', playError)
      video.play().catch(() => {
        console.warn('Video play failed')
      })
    }
    
    const index = chapters.value.findIndex(
      ch => ch.startTime === chapter.startTime
    )
    if (index !== -1) {
      currentChapterIndex.value = index
    }
    
    // Emit chapter click event
    emit('chapter-click', { chapter, index })
  } catch (error) {
    console.error('Error seeking to chapter:', error)
  }
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// Watch for changes to chapters prop
watch(() => props.chapters, (newChapters) => {
  if (newChapters && newChapters.length > 0 && playerReady.value) {
    // Regenerate thumbnails if chapters change
    onVideoLoaded()
  }
}, { deep: true })
</script>

<style scoped>
.video-chapters-wrapper {
  width: 100%;
}

.chapters-container {
  margin-top: 30px;
  text-align: center;
}

.chapters-list {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: 6px;
  justify-content: center;
  max-width: 100%;
  margin: 0 auto;
  overflow-x: auto;
}

.chapter-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 10px;
  text-align: center;
  min-width: 70px;
  max-width: 70px;
  flex-shrink: 0;
}

.chapter-thumbnail {
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}

.chapter-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
}

.chapter-button:hover {
  background: #e8e8e8;
  border-color: #42b983;
  transform: translateY(-3px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.chapter-button.active {
  background: #42b983;
  color: white;
  border-color: #42b983;
  font-weight: bold;
}

.chapter-title {
  font-weight: 500;
  text-align: center;
  font-size: 9px;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.chapter-time {
  font-family: monospace;
  font-size: 8px;
  opacity: 0.7;
}

.loading,
.no-chapters {
  margin-top: 20px;
  color: #666;
  font-style: italic;
}

.video-player {
  width: 100%;
  max-width: 800px;
  height: auto;
  border-radius: 8px;
  margin: 0 auto;
  display: block;
}

.chapter-thumbnail-placeholder {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #e0e0e0;
  border-radius: 3px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 8px;
  color: #999;
  text-align: center;
  padding: 2px;
}
</style>


