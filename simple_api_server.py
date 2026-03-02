#!/usr/bin/env python3
"""
Simple FastAPI server for generating animation-only 3Blue1Brown-style videos
Accepts a topic and returns the animation video file (no audio, no merging)
"""

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
import uuid
import logging
from pathlib import Path

# Import required modules from your app
from app.llm_rag_audio_first import AudioFirstRAGEnhancedManimLLM
from app.manim_3b1b_runner import generate_video_3b1b

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Simple 3Blue1Brown Animation Video Generator API",
    description="Generate animation-only videos from a topic using AI and manim",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

class SimpleVideoRequest(BaseModel):
    topic: str
    output_format: str = "mp4"  # "mp4" or "gif"

@app.post("/simple_generate")
async def simple_generate_video(request: SimpleVideoRequest):
    """Generate animation-only video and return the file"""
    try:
        # Initialize LLM (no global state, so re-init each request)
        llm = AudioFirstRAGEnhancedManimLLM()
        job_id = str(uuid.uuid4())[:8]

        # Generate manim code for the topic
        result = llm.generate_audio_first_content(request.topic, job_id)
        manim_code = result['manim_code']

        # Generate animation video only
        video_path = generate_video_3b1b(
            manim_code,
            job_id,
            output_format=request.output_format
        )
        if not video_path or not Path(video_path).exists():
            raise HTTPException(status_code=500, detail="Video generation failed")

        logger.info(f"✅ Animation video generated: {video_path}")
        return FileResponse(
            path=str(video_path),
            filename=Path(video_path).name,
            media_type='application/octet-stream'
        )
    except Exception as e:
        logger.error(f"❌ Simple video generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
