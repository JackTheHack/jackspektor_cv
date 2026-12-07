---
title: Real-time AI voice and chat assistant
organization: Property management
keywords: LiveKit, AssemblyAI, LLM agents, Turso, Typesense, Inngest, Flutter
slug: voice-ai-assistant
---

This project delivers a real-time AI voice and chat assistant for a property management business, enabling tenants and property owners to ask everyday questions and receive answers sourced from live operational data rather than static FAQs. The assistant supports spoken interaction on mobile and typed conversation on the web, with a consistent grounding layer so responses reflect current records across the portfolio.\
\
The architecture couples a LiveKit Agents voice pipeline (speech-to-text, reasoning, text-to-speech) with function-calling tools that read from a Turso/libSQL datastore and search indexed content in Typesense. AssemblyAI transcription includes dynamic keyterm boosting tuned per caller; multiple LLM providers with automatic failover improve availability; and Inngest-driven sync jobs with Redis caching keep search indexes and agent context aligned with upstream systems. The solution is containerised with Docker Compose and deployed to Fly.io, with structured evaluations used to catch regressions in tool selection and answer quality as the product evolves.
