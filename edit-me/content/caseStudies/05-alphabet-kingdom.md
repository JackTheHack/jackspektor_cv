---
title: Alphabet Kingdom — early literacy game
organization: Yevgen Spektor
url: https://play.google.com/store/apps/details?id=com.jackspektor.readingkingdom
keywords: Flutter, Dart, Provider, Lottie, flutter_tts, audioplayers, Microsoft Clarity, GitHub Actions, Google Play
slug: alphabet-kingdom
galleryLayout: landscape
images:
  - /images/case-studies/alphabet-kingdom/alphabet-kingdom-main-menu.webp
  - /images/case-studies/alphabet-kingdom/alphabet-kingdom-story-map.webp
  - /images/case-studies/alphabet-kingdom/alphabet-kingdom-word-matching.webp
  - /images/case-studies/alphabet-kingdom/alphabet-kingdom-castle-building.webp
imageAlts:
  - Alphabet Kingdom title screen with Play and Shop buttons over the kingdom map
  - Story mode world map with themed level nodes, gem and coin counters, and the Home button
  - Spelling round showing the word panda above three illustrated answer choices on the map background
  - Castle building screen with the Princess House purchase dialog, coin and gem costs, and kingdom picker
imageCaptions:
  - Main menu — branded entry with quick paths into play and the upgrade shop
  - Story adventures — explore the map and unlock themed word packs for gems and coins
  - Word matching — read the target word and choose the correct picture to earn rewards
  - Build the kingdom — spend coins and gems on castle upgrades such as the Princess House
---

Alphabet Kingdom is an early-reading game for children aged 4–8, built in New Zealand and published on Google Play (package `com.jackspektor.readingkingdom`) under developer name Yevgen Spektor. Kids learn to spell through themed word packs, earn coins and gems, and decorate a castle while exploring story-driven adventures on a colorful world map.\
\
The app is written in Flutter (Dart 3.8+) with Provider for game and user state, audioplayers and Lottie for sound and motion, and a layered voice stack: prerecorded English clips (bundled manifest plus custom `voice_shared` tooling) with `flutter_tts` when a clip is missing. Quiz content ships in the APK and can be extended from a remote manifest — `http`, retry logic, and `path_provider` cache question images on device for offline play once packs are downloaded. Settings and progress persist locally via `shared_preferences`.\
\
Beyond core spelling loops, the codebase includes story mode, a castle upgrade shop, and mini-game areas such as the princess room and wizard room with bespoke widgets and state services. Microsoft Clarity (`clarity_flutter`) wraps the app on Android and iOS for session insights, with sensitive UI masked where needed. Release builds are automated through GitHub Actions (`flutter-android-play.yml`): Flutter stable, signed App Bundles, and upload to Play Console tracks using the same keystore material as the project’s earlier Expo pipeline. The store listing highlights kid-safe, ad-free play aligned with the public privacy policy at alphabetkingdom.netlify.app.