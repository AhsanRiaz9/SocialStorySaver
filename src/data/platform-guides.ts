export type CoreGuideKey =
  | 'instagram-stories'
  | 'instagram-videos'
  | 'tiktok'
  | 'facebook'
  | 'snapchat'
  | 'youtube-shorts';

export interface PlatformGuideData {
  key: CoreGuideKey;
  urlSectionHeading: string;
  urlSectionIntro: string;
  supportedUrls: Array<{
    contentType: string;
    exampleUrl: string;
    notes: string;
  }>;
  specsHeading: string;
  specsIntro: string;
  technicalSpecs: Array<{
    label: string;
    detail: string;
  }>;
  workflowHeading: string;
  deviceTips: Array<{
    platform: string;
    badgeClass: string;
    instructions: string;
  }>;
  troubleshootingHeading: string;
  troubleshooting: Array<{
    symptom: string;
    cause: string;
    resolution: string;
  }>;
}

export const PLATFORM_GUIDES: Record<CoreGuideKey, PlatformGuideData> = {
  'instagram-stories': {
    key: 'instagram-stories',
    urlSectionHeading: 'Supported Instagram Story, Highlight & @Username Inputs',
    urlSectionIntro:
      'Because Instagram Stories expire every 24 hours unless pinned to Highlights, you can fetch public stories either by direct link or simply by typing a public @username.',
    supportedUrls: [
      {
        contentType: 'Active 24h Story Link',
        exampleUrl: 'https://www.instagram.com/stories/natgeo/3412345678901234567/',
        notes: 'Fetches the exact story frame or active 24-hour reel sequence if the profile is public.',
      },
      {
        contentType: 'Public @Username Lookup',
        exampleUrl: '@natgeo',
        notes: 'Loads active 24-hour public stories without needing to copy an individual frame URL.',
      },
      {
        contentType: 'Pinned Highlight Link',
        exampleUrl: 'https://www.instagram.com/s/aGlnaGxpZ2h0OjE3ODk...',
        notes: 'Retrieves archived Highlight clips permanently pinned below a public creator bio.',
      },
      {
        contentType: 'Profile Share URL',
        exampleUrl: 'https://www.instagram.com/natgeo/',
        notes: 'Resolves the public handle automatically to check active public stories.',
      },
    ],
    specsHeading: 'Instagram Story Technical Limits & Media Behavior',
    specsIntro:
      'Understanding how Instagram encodes ephemeral 9:16 stories explains why music retention, expiration windows, and privacy rules behave the way they do.',
    technicalSpecs: [
      {
        label: '24-Hour Expiration & Highlights Window',
        detail:
          'Standard Instagram Stories expire strictly 24 hours after publishing. Once expired, a story can only be fetched if the creator saved it to a public Highlight on their profile.',
      },
      {
        label: 'Music Sticker & Licensed Audio Muxing',
        detail:
          'Instagram frequently delivers story video and licensed background audio as separate DASH tracks. SocialStorySaver prioritizes combined MP4 streams up to 1080×1920 so background music stays synchronized inside your phone gallery.',
      },
      {
        label: 'Zero Viewer-List Footprint',
        detail:
          'Instagram only logs your handle in a Story viewer list when an authenticated session opens the story. Fetching public media through a non-logged-in web lookup leaves no profile visit on the poster’s list.',
      },
      {
        label: 'Private Accounts & Close Friends',
        detail:
          'Stories marked Private or shared only with a Close Friends list are gated behind follower authentication and are never accessible to external tools.',
      },
    ],
    workflowHeading: 'Saving Instagram Stories & Highlights by Device',
    deviceTips: [
      {
        platform: 'iPhone & iPad (iOS Safari)',
        badgeClass:
          'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900/60',
        instructions:
          'Enter the public @username or Highlight URL in Safari and tap Download HD (1080p MP4). Safari saves the file inside the address-bar Downloads icon—tap the downloaded clip and choose Share → Save Video to move it into Apple Photos.',
      },
      {
        platform: 'Android (Chrome & Samsung Internet)',
        badgeClass:
          'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/60',
        instructions:
          'Tap Paste to insert the @username or Story link and select Download HD or Download Photo. Android writes MP4 and JPG files straight into /Downloads/, where Google Photos and Gallery index them automatically.',
      },
      {
        platform: 'Windows & macOS Desktop',
        badgeClass:
          'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900/60',
        instructions:
          'Use Instagram Web in Chrome, Edge, or Safari to copy the Highlight or Story URL, paste it above, and save individual story frames in original vertical 1080×1920 MP4 or JPG without browser extensions.',
      },
    ],
    troubleshootingHeading: 'Instagram Story Saver Troubleshooting',
    troubleshooting: [
      {
        symptom: '"No active public stories found" for a valid handle',
        cause:
          'Either all stories on that profile expired past the 24-hour window, or the account recently switched to Private.',
        resolution:
          'Verify the profile shows a live colored Story ring while logged out in an incognito tab, or paste a pinned Highlight link instead.',
      },
      {
        symptom: 'Saved story video plays in browser instead of downloading on iOS',
        cause: 'iOS Safari previews direct CDN MP4 streams inline unless triggered with attachment headers.',
        resolution:
          'Use the primary green Download HD button (served via our attachment stream proxy) or long-press and select Download Linked File.',
      },
      {
        symptom: 'Temporary login-wall or rate-limit message',
        cause: 'Instagram periodically throttles public web requests during peak traffic.',
        resolution:
          'Wait 15–30 seconds and retry, or paste the direct Highlight/Story URL instead of a bare @username.',
      },
    ],
  },

  'instagram-videos': {
    key: 'instagram-videos',
    urlSectionHeading: 'Supported Instagram Video, Reel & Carousel URL Formats',
    urlSectionIntro:
      'Use this downloader when saving permanent feed videos, vertical Reels, multi-slide carousel albums, or IGTV posts by direct link.',
    supportedUrls: [
      {
        contentType: 'Instagram Reels',
        exampleUrl: 'https://www.instagram.com/reel/C8xYzAb1234/',
        notes: 'Extracts clean 9:16 1080p MP4 video without overlaid app watermarks plus MP3/M4A audio.',
      },
      {
        contentType: 'Feed Video & Carousel Post',
        exampleUrl: 'https://www.instagram.com/p/C8xYzAb1234/',
        notes: 'Returns every video slide and high-resolution photo inside a multi-item carousel.',
      },
      {
        contentType: 'Legacy IGTV / Video Link',
        exampleUrl: 'https://www.instagram.com/tv/C8xYzAb1234/',
        notes: 'Supports longer-form public Instagram videos in original H.264 MP4.',
      },
      {
        contentType: 'Short Mobile Share Link',
        exampleUrl: 'https://instagr.am/p/C8xYzAb1234/',
        notes: 'Automatically resolves shortened instagr.am share redirects to the canonical post.',
      },
    ],
    specsHeading: 'Instagram Reels & Video Format Specifications',
    specsIntro:
      'Unlike ephemeral Stories, Reels and feed posts remain permanently at their shortcode URL and follow stricter codec and watermark rules.',
    technicalSpecs: [
      {
        label: 'No Watermark vs Native IG Download',
        detail:
          'Instagram’s built-in "Download Reel" button stamps an animated creator handle watermark onto the video and disables saving when creators toggle off reuse. Downloading from the public Reel URL fetches the clean original MP4 stream.',
      },
      {
        label: 'Multi-Slide Carousel Extraction',
        detail:
          'When a /p/ link contains mixed photos and videos (up to 10–20 slides), SocialStorySaver renders an individual preview card and download button for every slide rather than grabbing only the cover frame.',
      },
      {
        label: 'Container & Aspect Ratios',
        detail:
          'Reels export in 9:16 vertical H.264 MP4 (up to 1080×1920 at 30–60 fps), while feed videos keep their native 4:5 portrait or 16:9 landscape dimensions with AAC audio.',
      },
      {
        label: 'Audio Extraction (MP3 / M4A)',
        detail:
          'Every public Reel preview card exposes an audio extraction button when you only need the spoken dialogue, sound effect, or original audio track.',
      },
    ],
    workflowHeading: 'How to Save Instagram Videos & Reels on Any Device',
    deviceTips: [
      {
        platform: 'iPhone & iPad (iOS Safari)',
        badgeClass:
          'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900/60',
        instructions:
          'In the Instagram app tap the paper-plane Share icon on a Reel → Copy Link. Open Safari, paste the URL above, tap Download Video, and save from Safari Downloads to Camera Roll via Share → Save Video.',
      },
      {
        platform: 'Android (Google Chrome)',
        badgeClass:
          'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/60',
        instructions:
          'Copy the Reel or /p/ URL, tap the 1-click Paste button in Chrome, and select 1080p HD MP4. For carousel albums, tap Download on each slide card to save them straight into your Android Gallery.',
      },
      {
        platform: 'Windows & Mac Editors',
        badgeClass:
          'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900/60',
        instructions:
          'Paste any public /reel/ or /p/ URL in Chrome, Edge, or Firefox to download standard H.264 MP4 files that import directly into Premiere Pro, CapCut Desktop, and DaVinci Resolve without transcoding.',
      },
    ],
    troubleshootingHeading: 'Instagram Video & Reels Troubleshooting',
    troubleshooting: [
      {
        symptom: 'Reel link ends with ?igsh=... and fails validation',
        cause: 'Instagram appends tracking query parameters when sharing from mobile.',
        resolution:
          'Full share URLs with ?igsh= are supported, but make sure you copied the full https://www.instagram.com/reel/... link rather than the caption text.',
      },
      {
        symptom: 'Only a thumbnail image appears instead of MP4 video',
        cause: 'The post is an image-only feed post, or upstream Instagram temporarily gated video metadata.',
        resolution:
          'Check whether the original post is a static photo or carousel; if it is a video Reel, retry once after 10 seconds.',
      },
      {
        symptom: 'Age-gated or branded-content Reel returns unavailable',
        cause: 'Posts restricted to 18+ logged-in accounts cannot be fetched without an Instagram login.',
        resolution: 'Only unrestricted public Reels and feed posts are supported.',
      },
    ],
  },

  tiktok: {
    key: 'tiktok',
    urlSectionHeading: 'Supported TikTok Video, Photo Mode & Short Link Formats',
    urlSectionIntro:
      'TikTok generates different link structures depending on whether you copy from mobile Share, desktop browser, Photo Mode carousels, or active 24h TikTok Stories.',
    supportedUrls: [
      {
        contentType: 'Standard Desktop Video URL',
        exampleUrl: 'https://www.tiktok.com/@creator/video/7390123456789012345',
        notes: 'Fetches clean 1080p no-watermark MP4 plus separate original MP3 sound.',
      },
      {
        contentType: 'Mobile Short Share Link',
        exampleUrl: 'https://vm.tiktok.com/ZM6AbCdEf/  or  https://vt.tiktok.com/ZSF12345/',
        notes: 'Automatically resolves mobile redirect hops to the canonical TikTok post.',
      },
      {
        contentType: 'TikTok Photo Mode Slideshow',
        exampleUrl: 'https://www.tiktok.com/@creator/photo/7390123456789012345',
        notes: 'Extracts every individual JPG slide in original resolution plus the background MP3 track.',
      },
      {
        contentType: 'Public 24h TikTok Story',
        exampleUrl: 'https://www.tiktok.com/@creator/video/7390123456789012345 (Story share link)',
        notes: 'Works for publicly shared 24-hour TikTok Stories when copied via the Share menu.',
      },
    ],
    specsHeading: 'How Watermark-Free TikTok, Slideshow & MP3 Extraction Works',
    specsIntro:
      'TikTok’s in-app "Save Video" button re-encodes clips with a bouncing @username watermark and an ending logo bumper. Here is how clean browser extraction differs.',
    technicalSpecs: [
      {
        label: 'Clean Stream vs Watermarked (wmplay)',
        detail:
          'TikTok stores both a clean original video stream (play / hdplay) and a stamped watermark stream (wmplay). SocialStorySaver selects the clean HD stream so your saved MP4 has zero bouncing handle or end-card.',
      },
      {
        label: 'When Creators Disable "Save Video"',
        detail:
          'Even if a creator disables the native Save button in the TikTok app, any publicly viewable TikTok URL can still be parsed in the browser for clean personal offline playback.',
      },
      {
        label: 'Photo Mode Carousels vs Videos',
        detail:
          'Multi-image TikTok slideshows (/photo/) do not contain a single baked MP4—they store separate high-res image frames and an audio file. Our tool presents each photo slide and the MP3 soundtrack separately.',
      },
      {
        label: 'MP3 Audio Extraction',
        detail:
          'Every TikTok video and slideshow card includes a dedicated Download MP3 button to save viral sounds, remixes, or voiceovers directly.',
      },
    ],
    workflowHeading: 'Saving Clean TikTok MP4 & MP3 Files by Device',
    deviceTips: [
      {
        platform: 'iPhone & iPad (iOS 13+ Safari)',
        badgeClass:
          'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900/60',
        instructions:
          'In TikTok tap Share → Copy Link (creates a vm.tiktok.com or vt.tiktok.com URL). Paste in Safari above and tap Download HD (1080p MP4). Open Safari’s blue Downloads arrow → tap the MP4 → Share → Save Video for Photos. MP3 files save to the iOS Files app.',
      },
      {
        platform: 'Android (Google Chrome)',
        badgeClass:
          'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/60',
        instructions:
          'Paste any TikTok URL in Chrome and choose Download HD MP4 or Download MP3. Video files appear automatically in your Android Gallery and Downloads app; MP3 audio opens in YouTube Music or Files.',
      },
      {
        platform: 'PC & Mac (CapCut / Desktop)',
        badgeClass:
          'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900/60',
        instructions:
          'Copy the URL from tiktok.com in your browser address bar, paste above, and save 1080p H.264 MP4 or MP3 straight to your Downloads folder with zero browser extensions.',
      },
    ],
    troubleshootingHeading: 'TikTok Downloader Troubleshooting',
    troubleshooting: [
      {
        symptom: 'TikTok LIVE link rejected as unsupported',
        cause: 'Real-time TikTok LIVE streams (/live) do not produce a static VOD file.',
        resolution: 'Only recorded public videos, Photo Mode slideshows, and public 24h Stories can be downloaded.',
      },
      {
        symptom: 'vm.tiktok.com link says video unavailable',
        cause: 'The creator deleted the clip, switched the post to Friends-only/Private, or TikTok regional blocks apply.',
        resolution: 'Open the copied link in a logged-out private browser tab to confirm the post is still public.',
      },
      {
        symptom: 'Downloaded TikTok MP3 saves as .m4a or .mp3',
        cause: 'Some TikTok audio tracks are served natively as AAC (.m4a) or MP3 depending on the source upload.',
        resolution: 'Both MP3 and M4A play natively in Apple Music, iOS Files, Android media players, and video editors.',
      },
    ],
  },

  facebook: {
    key: 'facebook',
    urlSectionHeading: 'Supported Facebook Video, Reel, Watch & Story URLs',
    urlSectionIntro:
      'Facebook uses several link formats across its mobile app, Watch tab, Reels feed, and public Pages. All public share formats below are accepted.',
    supportedUrls: [
      {
        contentType: 'Facebook Reels',
        exampleUrl: 'https://www.facebook.com/reel/1234567890123456',
        notes: 'Downloads vertical 9:16 Reels in 1080p or 720p MP4 with no extra watermark.',
      },
      {
        contentType: 'Mobile Share Link (/share/r/ or /share/v/)',
        exampleUrl: 'https://www.facebook.com/share/r/1AbCdEfGhI/',
        notes: 'Resolves Facebook’s newer obfuscated share links directly to the underlying public video.',
      },
      {
        contentType: 'Short Watch Link',
        exampleUrl: 'https://fb.watch/abc123XYZ/',
        notes: 'Expands fb.watch redirects safely and extracts both HD and SD MP4 streams.',
      },
      {
        contentType: 'Watch & Feed Videos',
        exampleUrl: 'https://www.facebook.com/watch/?v=1234567890123456',
        notes: 'Supports landscape 16:9 Watch clips, Page videos, and ended Live replays, plus MP3 audio.',
      },
      {
        contentType: 'Public Page Story (24h)',
        exampleUrl: 'https://www.facebook.com/stories/100012345678/UzpfSVNDOjEyMzQ=/',
        notes: 'Works strictly on publicly visible Page/creator Stories before their 24-hour expiration.',
      },
    ],
    specsHeading: 'Facebook Privacy Boundaries, HD Streams & Audio Tracks',
    specsIntro:
      'Facebook enforces strict audience permissions at the post level. Understanding how public vs restricted streams work prevents common download errors.',
    technicalSpecs: [
      {
        label: 'Public vs Friends-Only & Private Groups',
        detail:
          'Only posts whose audience icon is set to Public (the globe icon) can be downloaded without logging in. Videos shared to Friends, Private Groups, or Messenger require an authenticated cookie and are blocked.',
      },
      {
        label: 'HD (1080p) vs SD (720p/360p) Adaptive Streams',
        detail:
          'Facebook encodes Watch videos and Reels in multiple adaptive bitrates. When the uploader enabled HD uploads, both 1080p Full HD and a smaller mobile-friendly 720p SD MP4 appear on the result card.',
      },
      {
        label: '24-Hour Public Story Window',
        detail:
          'Facebook Stories vanish automatically after 24 hours unless archived by the Page owner. Copy the story share link while the story is still active.',
      },
      {
        label: 'Audio-Only Extraction (MP3)',
        detail:
          'Useful for saving public interviews, sermons, lectures, or Reel soundtracks cleanly as audio without storing large video files.',
      },
    ],
    workflowHeading: 'Saving Facebook Videos, Reels & Stories by Device',
    deviceTips: [
      {
        platform: 'iPhone & iPad (iOS Safari)',
        badgeClass:
          'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900/60',
        instructions:
          'Inside the Facebook app tap Share → Copy Link on a public Reel or video. Open Safari, paste the link above, tap Download HD (1080p MP4), then tap the Safari Downloads icon → Share → Save Video to store it in Photos.',
      },
      {
        platform: 'Android (Chrome)',
        badgeClass:
          'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/60',
        instructions:
          'Tap the three-dot menu or Share button → Copy Link, paste it into Chrome above, and choose 1080p HD MP4, 720p SD, or MP3. Files save straight to your Android Downloads folder and Gallery.',
      },
      {
        platform: 'Windows & macOS Desktop',
        badgeClass:
          'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900/60',
        instructions:
          'Click the timestamp on any public Facebook video or open it in Watch, copy the URL from the address bar, and download standard MP4 files compatible with VLC, QuickTime, and desktop editors.',
      },
    ],
    troubleshootingHeading: 'Facebook Downloader Troubleshooting',
    troubleshooting: [
      {
        symptom: 'Facebook login wall error on a link you can watch in the app',
        cause:
          'The video belongs to a Private Group, a Friends-only profile, or a regional/age-restricted Page.',
        resolution:
          'Open the copied link in a logged-out Private/Incognito window—if Facebook asks you to log in to view it, it cannot be fetched publicly.',
      },
      {
        symptom: '/share/r/... link copied from mobile won’t parse',
        cause: 'Occasionally mobile copy-link includes extra text or trailing punctuation.',
        resolution: 'Ensure only the https://www.facebook.com/... URL is pasted into the box.',
      },
      {
        symptom: 'Live stream currently broadcasting fails',
        cause: 'Ongoing Facebook Live broadcasts do not have a finalized MP4 file yet.',
        resolution: 'Wait until the Page ends the broadcast and publishes the VOD replay.',
      },
    ],
  },

  snapchat: {
    key: 'snapchat',
    urlSectionHeading: 'Supported Snapchat Spotlight, Story & @Username Inputs',
    urlSectionIntro:
      'Snapchat separates private person-to-person Snaps from public web-accessible Spotlight clips and Public Creator Profiles. Here is what works.',
    supportedUrls: [
      {
        contentType: 'Snapchat Spotlight Share URL',
        exampleUrl: 'https://www.snapchat.com/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYc...',
        notes: 'Fetches clean vertical 9:16 Spotlight MP4 videos without the Snapchat overlay.',
      },
      {
        contentType: 'Public Creator @Username',
        exampleUrl: '@snapcreator',
        notes: 'Looks up active public stories on verified or public Snapchat Creator Profiles.',
      },
      {
        contentType: 'Public Profile Link',
        exampleUrl: 'https://www.snapchat.com/add/username  or  https://www.snapchat.com/@username',
        notes: 'Loads active 24-hour public stories and Spotlight highlights posted to that public profile.',
      },
      {
        contentType: 'Short Mobile Share Link',
        exampleUrl: 'https://t.snapchat.com/AbCdEf12',
        notes: 'Expands mobile share redirects for public Spotlight clips and public profiles.',
      },
    ],
    specsHeading: 'Snapchat Privacy Rules, Notifications & Media Formats',
    specsIntro:
      'Snapchat is built around ephemeral privacy. Knowing what is publicly indexed on snapchat.com vs what stays encrypted inside the app saves guesswork.',
    technicalSpecs: [
      {
        label: 'Public Creator Stories vs Private Friend Snaps',
        detail:
          'Private friend Snaps, group chats, My Eyes Only, and Friends-only stories are encrypted and never exposed on snapchat.com. Only Public Profiles ("My Public Profile") and Spotlight submissions are accessible.',
      },
      {
        label: 'No Screenshot or Save Alerts',
        detail:
          'Because SocialStorySaver loads public web assets without signing into your personal Snapchat account, no viewer-list trace or screenshot notification is sent to the creator.',
      },
      {
        label: '24-Hour Public Story Expiry',
        detail:
          'Public creator Stories expire 24 hours after posting unless saved as a Highlight on their Public Profile; Spotlight videos remain accessible permanently via their share link.',
      },
      {
        label: 'Clean 9:16 MP4 Output',
        detail:
          'Saved Spotlight and public Story clips export as standard H.264 MP4 files (typically 720p or 1080p vertical) with AAC audio.',
      },
    ],
    workflowHeading: 'How to Save Public Snapchat Stories & Spotlight by Device',
    deviceTips: [
      {
        platform: 'iPhone & iPad (iOS Safari)',
        badgeClass:
          'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900/60',
        instructions:
          'Tap the Share arrow on a Spotlight clip → Copy Link (or copy the creator’s public @username). Paste in Safari above, tap Download HD MP4, and save from Safari Downloads into Apple Photos.',
      },
      {
        platform: 'Android (Chrome)',
        badgeClass:
          'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/60',
        instructions:
          'Paste the Spotlight URL or @username in Chrome, tap Fetch Snap Media, and tap Download MP4. Clips download straight into your Android Downloads folder and Gallery.',
      },
      {
        platform: 'Windows & macOS Desktop',
        badgeClass:
          'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900/60',
        instructions:
          'Open snapchat.com/@username or any Spotlight link in Chrome or Safari, paste the URL above, and save clean MP4 videos straight to disk with no app install.',
      },
    ],
    troubleshootingHeading: 'Snapchat Saver Troubleshooting',
    troubleshooting: [
      {
        symptom: '"No public stories found" for a valid Snapchat username',
        cause:
          'The user only has a private personal account (no Public Profile), or their 24h public story has expired.',
        resolution:
          'Check https://www.snapchat.com/@username in a private browser tab to confirm public stories are currently visible.',
      },
      {
        symptom: 't.snapchat.com link points to a private invite instead of Spotlight',
        cause: 'Some t.snapchat.com links are friend-add QR invites rather than public media posts.',
        resolution: 'Open the Share menu directly inside a Spotlight video or Public Profile and copy that link.',
      },
      {
        symptom: 'Video downloads as still image',
        cause: 'The specific story frame was uploaded as a still photo snap rather than a video snap.',
        resolution: 'Photo snaps download as JPG images; video snaps and Spotlight clips download as MP4.',
      },
    ],
  },

  'youtube-shorts': {
    key: 'youtube-shorts',
    urlSectionHeading: 'Supported YouTube Shorts Link Formats',
    urlSectionIntro:
      'Whether you copy a link from the YouTube mobile app, Shorts shelf, desktop address bar, or mobile browser, all public Shorts formats resolve automatically.',
    supportedUrls: [
      {
        contentType: 'Standard YouTube Shorts URL',
        exampleUrl: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
        notes: 'Extracts 1080p Full HD MP4 (with muxed audio), 720p MP4, and MP3/M4A audio.',
      },
      {
        contentType: 'Mobile Share Short Link',
        exampleUrl: 'https://youtu.be/dQw4w9WgXcQ?si=AbCdEf123',
        notes: 'Strips share tracking tokens automatically and fetches the vertical Short streams.',
      },
      {
        contentType: 'Mobile Browser URL',
        exampleUrl: 'https://m.youtube.com/shorts/dQw4w9WgXcQ',
        notes: 'Normalizes m.youtube.com URLs identically to desktop youtube.com/shorts links.',
      },
    ],
    specsHeading: 'Why Raw 1080p YouTube Shorts Often Lose Audio (And How SSS Fixes It)',
    specsIntro:
      'YouTube serves vertical Shorts differently from TikTok or Instagram. Understanding DASH stream separation explains why quality and format choices matter.',
    technicalSpecs: [
      {
        label: '1080×1920 Adaptive DASH Video + Audio Muxing',
        detail:
          'YouTube only stores combined video+audio up to 360p/720p, while 1080p Full HD (1080×1920, 9:16) is served as separate video-only and audio-only DASH streams. SocialStorySaver delivers standard H.264 MP4 with synchronized AAC audio so 1080p Shorts play with sound on iPhone Photos and Windows.',
      },
      {
        label: 'H.264 MP4 vs WebM Compatibility',
        detail:
          'Some tools download VP9/WebM files that fail to open in Apple Photos or CapCut on iOS. We prioritize universal H.264 + AAC inside an .mp4 container.',
      },
      {
        label: 'Clean Audio Extraction (M4A / MP3)',
        detail:
          'Every Shorts preview card exposes an audio-only download option for music loops, tutorials, and podcast snippets.',
      },
      {
        label: 'Public Shorts Only',
        detail:
          'Private videos, channel-member-only Shorts, and age-restricted uploads that require Google sign-in cannot be fetched.',
      },
    ],
    workflowHeading: 'Saving YouTube Shorts to Phone Gallery or Desktop',
    deviceTips: [
      {
        platform: 'iPhone & iPad (iOS Safari)',
        badgeClass:
          'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900/60',
        instructions:
          'In the YouTube app tap Share → Copy Link on any Short. Open Safari, paste above, and tap Download HD (1080p MP4). Tap the Downloads arrow in Safari’s bar → open the MP4 → Share → Save Video to place it into Apple Photos.',
      },
      {
        platform: 'Android (Chrome)',
        badgeClass:
          'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/60',
        instructions:
          'Tap 1-click Paste in Chrome, press Download Short, and choose 1080p MP4, 720p MP4, or Audio (MP3/M4A). Files save straight to /Downloads/ and appear in your Gallery automatically.',
      },
      {
        platform: 'Windows & macOS Desktop',
        badgeClass:
          'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900/60',
        instructions:
          'Copy any youtube.com/shorts/... URL, paste above, and download clean 1080p MP4 or audio files ready for offline viewing or editing.',
      },
    ],
    troubleshootingHeading: 'YouTube Shorts Downloader Troubleshooting',
    troubleshooting: [
      {
        symptom: 'Short returns "video unavailable" or "deleted"',
        cause:
          'The uploader deleted the Short, set it to Private, or marked it Members-Only.',
        resolution: 'Open the URL in an incognito browser tab to verify the Short plays publicly without signing in.',
      },
      {
        symptom: 'Audio-only file saves as .m4a instead of .mp3 on iOS',
        cause: 'YouTube natively delivers AAC audio inside an M4A container (higher quality per bit than MP3).',
        resolution: 'M4A plays natively in Apple Files, Apple Music, Android, VLC, and all modern editors.',
      },
      {
        symptom: '1080p option missing on an older upload',
        cause: 'The creator uploaded the Short in 720p HD rather than 1080p.',
        resolution: 'Select the highest available MP4 quality (720p HD) shown on the preview card.',
      },
    ],
  },
};
