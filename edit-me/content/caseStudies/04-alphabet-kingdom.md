---
title: Alphabet Kingdom — early literacy game
organization: Yevgen Spektor
url: https://play.google.com/store/apps/details?id=com.jackspektor.readingkingdom
keywords: Flutter, Dart, Provider, Lottie, flutter_tts, audioplayers, Microsoft Clarity, GitHub Actions, Google Play
slug: alphabet-kingdom
galleryLayout: landscape
images:
  - /images/case-studies/alphabet-kingdom/alphabet-kingdom-castle.webp
  - /images/case-studies/alphabet-kingdom/alphabet-kingdom-spelling.webp
  - /images/case-studies/alphabet-kingdom/alphabet-kingdom-story-mode.webp
imageAlts:
  - Spelling round showing the word cow with three picture choices and a green check on the correct farm animal
  - Story mode world map with the Forest themed word pack dialog open, showing coins and gems in the header
  - Spelling round on a tablet asking the player to match the word shark to the correct sea animal picture
imageCaptions:
  - Phonics-style rounds — read the word, tap the matching illustration, and get instant visual feedback
  - Story mode ties themed adventures on the map to downloadable word packs and gem rewards
  - Landscape-friendly layouts on phones and tablets, with home navigation and currency always visible
---

Alphabet Kingdom is an early-reading game for children aged 4–8, built in New Zealand and published on Google Play (package `com.jackspektor.readingkingdom`) under developer name Yevgen Spektor. Kids learn to spell through themed word packs, earn coins and gems, and decorate a castle while exploring story-driven adventures on a colorful world map.\
\
The app is written in Flutter (Dart 3.8+) with Provider for game and user state, audioplayers and Lottie for sound and motion, and a layered voice stack: prerecorded English clips (bundled manifest plus custom `voice_shared` tooling) with `flutter_tts` when a clip is missing. Quiz content ships in the APK and can be extended from a remote manifest — `http`, retry logic, and `path_provider` cache question images on device for offline play once packs are downloaded. Settings and progress persist locally via `shared_preferences`.\
\
Beyond core spelling loops, the codebase includes story mode, a castle upgrade shop, and mini-game areas such as the princess room and wizard room with bespoke widgets and state services. Microsoft Clarity (`clarity_flutter`) wraps the app on Android and iOS for session insights, with sensitive UI masked where needed. Release builds are automated through GitHub Actions (`flutter-android-play.yml`): Flutter stable, signed App Bundles, and upload to Play Console tracks using the same keystore material as the project’s earlier Expo pipeline. The store listing highlights kid-safe, ad-free play aligned with the public privacy policy at alphabetkingdom.netlify.app.
