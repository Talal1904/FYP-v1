# Implementation Presentation Slides

## Slide 1: System Architecture & Workflow

**Title:** End-to-End Video Generation Pipeline

**Content:**
*   **Input Processing:**
    *   User provides a topic (e.g., "The Chain Rule") via the React Frontend.
    *   **Backend API (FastAPI)** receives the request and initializes the job.
*   **AI-Driven Content Generation (The "Brain"):**
    *   **Audio-First Approach:** The system first generates an educational script with natural speech pacing using an LLM (Gemini 1.5).
    *   **RAG Enhancement:** Retrieves relevant Manim code examples from a vector database to ensure accurate and compilable animations.
    *   **Code Synthesis:** An LLM generates precise Python code using the 3Blue1Brown Manim library, synchronized strictly to the generated audio segments.
*   **Rendering & Assembly:**
    *   **Execution:** The system runs the generated Python code in a sandboxed environment to render the animation frames.
    *   **Fusion:** `FFmpeg` merges the high-quality animation video with the synthesized voiceover audio.
*   **Delivery:**
    *   The final MP4 video is streamed back to the frontend for playback and download.

---

## Slide 2: Key Technical Components

**Title:** Core Implementation Details

**Content:**
*   **Frontend-Backend Integration:**
    *   **Frontend:** Built with **React, Vite, and TailwindCSS**. Features a modern UI with real-time progress polling and an interactive custom video player.
    *   **Communication:** RESTful API endpoints (`/generate`, `/status`, `/download`) handle asynchronous job processing, preventing timeouts during long rendering tasks.
*   **Advanced AI Engineering:**
    *   **Retrieval-Augmented Generation (RAG):** Uses a **ChromaDB** vector store to index thousands of successful Manim code snippets. This allows the model to "learn" from existing examples rather than guessing syntax.
    *   **Multi-Model Benchmarking:** The system supports hot-swapping between top-tier models (DeepSeek V3, Claude 3.5 Sonnet, Grok, Gemini) to optimize for code accuracy vs. generation speed.
    *   **Self-Correcting Pipeline:** Includes an automated iterative repair loop that attempts to fix compilation errors in generated code before failing, significantly increasing success rates.

---

## Slide 3: Module-Wise Breakdown

**Title:** System Modules & Responsibilities

**Content:**
*   **Module 1: User Interface (Frontend)**
    *   **Tech Stack:** React, TypeScript, TailwindCSS.
    *   **Role:** Captures user topics, displays real-time generation status, and provides a rich media player for final video consumption.
*   **Module 2: API Gateway (Backend)**
    *   **Tech Stack:** Python, FastAPI, Uvicorn.
    *   **Role:** Acts as the traffic controller, validating requests, managing background task queues, and serving static video assets.
*   **Module 3: Intelligence Engine (AI Core)**
    *   **Tech Stack:** Groq/OpenAI APIs, ChromaDB (Vector Store).
    *   **Role:**
        *   **Scripting Agent:** Crafts educational narratives.
        *   **RAG Agent:** Retrieves syntactically correct code patterns.
        *   **Coding Agent:** Synthesizes `manim` Python scripts.
*   **Module 4: Rendering & Processing (Worker)**
    *   **Tech Stack:** ManimGL (3Blue1Brown Library), FFmpeg, Subprocess.
    *   **Role:** Handles the heavy lifting of compiling Python code into raw video frames and multiplexing them with generated audio tracks.

