---
title: Artificial Intelligence
caseStudy: caseStudies/04-voice-ai-assistant
slug: ai
---

As a full-stack developer working at the intersection of software engineering and machine learning, I design and ship production AI systems—from real-time voice agents to computer vision pipelines—that stay reliable under real user load. I focus on architectures that combine low-latency inference, disciplined tool use, and observability so assistants answer accurately from live business data instead of guessing.\
\
A flagship area of my work is LLM agents and real-time voice AI. I built a production voice and chat assistant for a property management business that helps tenants and owners get answers grounded in operational records—leases, maintenance, payments, and portfolio context—through natural conversation on mobile and web. The voice stack runs on LiveKit Agents in TypeScript with a speech-to-text, LLM, and text-to-speech pipeline, paired with a Flutter mobile client and a JWT token service for secure session bootstrapping. Speech recognition uses AssemblyAI Universal models with dynamic per-caller keyterm boosting: domain vocabulary and AI-suggested candidates are merged and cached in Redis so names, suburbs, and industry terms transcribe cleanly on the first pass.\
\
Behind the conversation layer sits a multi-provider LLM design with automatic fallback across Groq, xAI Grok, Cerebras, and LiveKit Inference, drawing on open-weight models such as gpt-oss-120b/20b and Google Gemma, while the web chat path uses Google Gemini through the Vercel AI SDK. Responses are rendered with Cartesia Sonic text-to-speech for natural, low-latency voice output. The agent invokes bounded multi-step tool calls to query a Turso/libSQL database, and Typesense powers fast retrieval over indexed records for voice-friendly search. Background sync jobs orchestrated with Inngest keep data fresh; Redis caching, Docker Compose, and deployment to Fly.io in the Sydney region round out the operational stack, alongside an evaluation harness to regression-test agent behaviour before release.\
\
Beyond conversational AI, I work with computer vision and classical machine learning: training and fine-tuning models such as YOLO for object detection, running efficient inference in application contexts, and integrating ML outputs into product workflows. I am comfortable across the ML lifecycle—dataset preparation, experimentation, deployment, and monitoring—so vision and prediction features remain maintainable alongside the rest of the codebase.
