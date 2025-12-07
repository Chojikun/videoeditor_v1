# Video Story Creator V2 - Quick Start Guide

## 🚀 Getting Started

Your video story creator has been upgraded with a new 3-column table layout, individual video previews, download buttons, and a combined video feature using Remotion!

## ✅ What's New

### Visual Changes You'll See:

1. **Top Section**: Form for video title and settings (same as before)

2. **Scenes Table** (NEW 3-column layout):
   ```
   | Scene Prompt            | Video Preview      | Download       |
   |------------------------|-------------------|----------------|
   | Textarea with prompt   | Video player      | Download btn   |
   | Scene 1 description... | [video preview]   | [Download]     |
   | Scene 2 description... | [video preview]   | [Not Ready]    |
   | Scene 3 description... | [Generating...]   | [Not Ready]    |
   ```

3. **Separator** after "Generate Video Story" button

4. **Combined Video Section** (NEW):
   - Button to combine all scenes
   - Video player showing combined result
   - Download button for final video

## 📋 Step-by-Step Usage

### Step 1: Access the Page
```
Navigate to: /create-video-story
```

### Step 2: Create Your Video Story

1. **Enter Video Title**
   - Example: "A Journey Through Time"

2. **Configure Settings**
   - Aspect Ratio: 16:9, 9:16, or 1:1
   - Resolution: 720p or 1080p
   - Audio: Enable/disable audio generation

3. **Add Scene Prompts** (3-20 scenes)
   - Scene 1: "Ancient pyramids at sunrise with golden light"
   - Scene 2: "Medieval castle with knights on horseback"
   - Scene 3: "Futuristic city with flying cars"

4. **Click "Generate Video Story"**

### Step 3: Watch Progress

**In the Scenes Table, you'll see:**

| Status | What It Looks Like |
|--------|-------------------|
| Waiting | Empty preview box with "Waiting..." message |
| Generating | Spinner with "Generating..." message |
| Ready | Video player with controls |
| Error | Red error icon with error message |

**Download Buttons:**
- 🔴 **Not Ready** (disabled) - Video still generating
- 🟢 **Download** (enabled) - Video uploaded to GCP, ready to download

### Step 4: Download Individual Scenes

When a scene is ready:
1. Click the **Download** button in column 3
2. Video downloads as: `{VideoTitle}-scene-{N}.mp4`
3. Video is also saved to GCP: `videos/{userId}/{timestamp}-scene-{N}.mp4`

### Step 5: Combine All Scenes

After all scenes are generated:

1. **Scroll down** to the "Combined Video Section"

2. **Click "Combine All Scenes"** button

3. **Wait for Remotion rendering** (~2-5 minutes)
   - You'll see a loading spinner
   - Message: "Combining videos..."

4. **Watch the combined video**
   - Video player appears with combined result
   - All scenes stitched together with transitions

5. **Download Combined Video**
   - Click "Download Combined Video"
   - Downloads as: `{VideoTitle}-combined.mp4`
   - Saved to GCP: `videos/{userId}/{timestamp}-combined.mp4`

## 🎨 UI Features

### Column 1: Scene Prompts
- **Add Scene**: Click "+ Add Scene" button (max 20)
- **Remove Scene**: Click ❌ button (min 3 required)
- **Validation**: Red border if prompt is too short/long
- **Error Messages**: Shows validation errors below textarea

### Column 2: Video Previews
- **Size**: 320px × 192px
- **Controls**: Play, pause, seek, volume
- **Preload**: Metadata preloaded for fast start
- **Responsive**: Fits within table cell

### Column 3: Download Buttons
- **States**:
  - 🔴 "Not Ready" (disabled, gray)
  - 🟢 "Download" (enabled, blue)
- **Indicator**: ☁️ "Uploaded" badge when ready
- **Action**: Downloads video directly to device

### Combined Video Section
- **Full Width**: Spans entire page width
- **Video Player**: Large player with full controls
- **Metadata**: Shows title and scene count
- **Download**: Big green "Download Combined Video" button

## 🔧 Technical Details

### Video Generation
- **API**: fal.ai Veo3 Fast
- **Duration**: 8 seconds per scene
- **Quality**: 720p or 1080p
- **Audio**: Optional audio generation
- **Time**: ~30-60 seconds per scene

### Video Combining
- **Tool**: Remotion (React-based video renderer)
- **Features**:
  - Fade transitions between scenes
  - Text overlays with prompts
  - Scene number badges
  - Smooth video stitching
- **Time**: ~2-5 minutes

### Storage
- **Location**: Google Cloud Platform bucket
- **Path**: `videos/{userId}/`
- **Access**: Public URLs (authenticated users only)
- **Backup**: Metadata in MongoDB

## 🛠️ Troubleshooting

### Video Not Appearing in Preview
- ✅ Check browser console for errors
- ✅ Verify video URL is accessible (check GCP permissions)
- ✅ Try refreshing the page

### Download Button Not Working
- ✅ Ensure video generation completed successfully
- ✅ Check network tab for download errors
- ✅ Verify GCP URLs are public

### Combine Button Not Appearing
- ✅ Wait for all scenes to finish generating
- ✅ Check that at least one scene succeeded
- ✅ Scroll down to see the combined video section

### Combined Video Takes Too Long
- ✅ Normal for multiple scenes (2-5 minutes)
- ✅ Check server logs for progress
- ✅ Ensure server has enough memory (2GB+)

### Videos Not Saving to GCP
- ✅ Verify environment variables are set
- ✅ Check GCP credentials are valid
- ✅ Ensure bucket exists and has permissions
- ✅ Check server logs for GCP errors

## 📊 Expected Performance

| Operation | Time | Details |
|-----------|------|---------|
| Scene Generation | 30-60s | Per scene, via fal.ai API |
| GCP Upload | 5-20s | Depends on video size |
| Video Combining | 2-5min | Remotion rendering |
| Combined Upload | 10-30s | Larger file size |
| Total (3 scenes) | 5-10min | Generation + combining |

## 🎯 Best Practices

### Writing Scene Prompts
✅ **Good Prompts**:
- "A serene sunrise over a misty mountain lake with birds flying"
- "Bustling Tokyo street at night with neon signs and crowds"
- "Underwater coral reef with colorful fish swimming gracefully"

❌ **Avoid**:
- Too short: "mountain"
- Too vague: "nice scenery"
- Too complex: "A mountain with a lake and trees and birds and clouds and sun and..."

### Settings Selection
- **16:9**: Best for YouTube, widescreen
- **9:16**: Best for Instagram Stories, TikTok
- **1:1**: Best for Instagram feed, square formats

- **720p**: Faster generation, smaller files
- **1080p**: Higher quality, larger files

- **Audio**: Enable for immersive videos (uses more credits)

### Managing Scenes
- Start with 3-5 scenes (faster testing)
- Build up to 10-20 for full stories
- Keep prompts consistent in style/theme
- Review each scene before combining

## 🎉 Success Checklist

After using the new video story creator, you should have:

✅ Generated individual scene videos  
✅ Downloaded individual scenes to your device  
✅ All videos saved to GCP with your userId  
✅ Combined all scenes into a single video  
✅ Downloaded the final combined video  
✅ Both individual and combined videos stored in GCP  

## 📞 Need Help?

If you encounter issues:

1. **Check Server Logs**: `npm run dev`
2. **Check Browser Console**: F12 → Console tab
3. **Verify Environment Variables**: See `.env.local`
4. **Review Error Messages**: Red alerts in UI
5. **Check GCP Console**: Verify bucket and permissions

## 🎬 Enjoy Creating!

Your video story creator is now ready to create amazing AI-powered video stories with a professional, table-based interface!

Happy creating! 🚀✨

