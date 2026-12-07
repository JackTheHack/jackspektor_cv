---
title: Artificial Intelligence
caseStudy: caseStudies/04-voice-ai-assistant
slug: ai
---

As a full-stack developer working at the intersection of software engineering and machine learning, I design and ship production AI systems—from real-time voice agents to computer vision pipelines—that stay reliable under live traffic. I focus on architectures that combine low-latency inference, disciplined tool use, and observability so model outputs stay grounded in queryable data and retrieval instead of unconstrained generation.\
\
A core focus of my work is LLM agents and real-time voice AI. I implement end-to-end stacks on LiveKit Agents in TypeScript: speech-to-text, an LLM reasoning stage, and text-to-speech, with a Flutter mobile client and a JWT token service for secure session bootstrapping. Speech recognition uses AssemblyAI Universal models with dynamic per-caller keyterm boosting—custom vocabulary and model-suggested candidates merged and cached in Redis to improve transcription accuracy for specialized terminology.\
\
Behind the conversation layer I build a multi-provider LLM layer with automatic fallback across Groq, xAI Grok, Cerebras, and LiveKit Inference, including open-weight models such as gpt-oss-120b/20b and Google Gemma, with Google Gemini via the Vercel AI SDK on web chat paths. Voice output uses Cartesia Sonic text-to-speech for low-latency synthesis. Agents call tools with bounded multi-step iterations against a Turso/libSQL database; Typesense provides fast search over indexed content for retrieval-augmented responses. Background pipelines on Inngest sync upstream sources into caches and indexes; Redis, Docker Compose, and Fly.io hosting (Sydney region) support deployment, alongside an evaluation harness to regression-test tool selection and response quality before release.\
\
Beyond conversational AI, I work with computer vision and classical machine learning: training and fine-tuning models such as YOLO for object detection, running efficient inference in application contexts, and integrating ML outputs into software workflows. I am comfortable across the ML lifecycle—dataset preparation, experimentation, deployment, and monitoring—so vision and prediction features remain maintainable alongside the rest of the codebase.