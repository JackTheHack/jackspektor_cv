---
title: Real-time Voice AI Agent
organization: Reference architecture
keywords: LiveKit, AssemblyAI, LLM agents, Turso, Typesense, Inngest, Flutter
slug: voice-ai-assistant
---

This system is a real-time voice and web-chat agent built on a modular pipeline: speech-to-text, LLM reasoning, and text-to-speech on LiveKit Agents, with parallel typed chat using the same grounding and tool layer. Sessions are authenticated through a JWT token service; mobile clients use Flutter.\
\
Function-calling tools perform bounded multi-step queries against Turso/libSQL and retrieve context from Typesense indexes. AssemblyAI Universal transcription uses per-session keyterm boosting with Redis-backed caching. Multiple LLM backends (Groq, xAI Grok, Cerebras, LiveKit Inference, and selected open-weight and Gemini routes via the Vercel AI SDK) fail over automatically when a provider errors or rate-limits. Cartesia Sonic handles synthesis. Inngest jobs refresh upstream data into databases and search indexes; the stack runs under Docker Compose on Fly.io. A structured evaluation harness tracks regressions in tool routing and answer quality across model and prompt changes.