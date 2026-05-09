"""
LLM Self-Correction Efficiency Experiment
==========================================
Compares multiple LLM models (Gemini, LLaMA3, Qwen) on their ability to
generate valid, executable Manim code across a fixed set of math prompts,
measuring attempts, success rate, and execution time per model.
"""

import json
import logging
import random
import time
import traceback
from dataclasses import dataclass, field, asdict
from typing import Any, Optional
from pathlib import Path

# ---------------------------------------------------------------------------
# Logging Setup
# ---------------------------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("llm_experiment")

# ---------------------------------------------------------------------------
# Reproducibility
# ---------------------------------------------------------------------------

RANDOM_SEED = 42
random.seed(RANDOM_SEED)

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

MAX_RETRIES: int = 10
RESULTS_FILE: str = "llm_self_correction_results.json"

# ---------------------------------------------------------------------------
# Model Configurations
# ---------------------------------------------------------------------------

MODEL_CONFIGS: dict[str, dict[str, Any]] = {
    "gemini": {"model": "gemini"},
    "llama3": {"model": "llama3"},
    "qwen":   {"model": "qwen"},
}

# ---------------------------------------------------------------------------
# Fixed Prompt Dataset  (10–15 math prompts)
# ---------------------------------------------------------------------------

MATH_PROMPTS: list[str] = [
    "Animate the geometric proof of the Pythagorean theorem using colored right triangles.",
    "Visualize the Fourier series decomposition of a square wave step by step.",
    "Show how the derivative of sin(x) equals cos(x) using the limit definition.",
    "Animate the epsilon-delta definition of a limit for f(x) = 2x at x = 3.",
    "Illustrate Euler's identity e^(iπ) + 1 = 0 on the complex plane.",
    "Demonstrate the construction of the Mandelbrot set through iterative complex squaring.",
    "Visualize eigenvalue decomposition: show how a matrix stretches basis vectors.",
    "Animate the Gram-Schmidt orthogonalization process for two 2D vectors.",
    "Show how the integral of x² from 0 to 1 equals 1/3 using Riemann sums.",
    "Illustrate the Central Limit Theorem by sampling from a uniform distribution 1000 times.",
    "Animate Bayes' Theorem with a cancer-screening worked example.",
    "Visualize the gradient descent algorithm minimizing a simple parabolic loss surface.",
    "Show the relationship between a circle's circumference and π using unrolling animation.",
    "Animate the proof that there are infinitely many prime numbers (Euclid's proof).",
    "Demonstrate matrix multiplication geometrically as two consecutive linear transformations.",
]

# ---------------------------------------------------------------------------
# Pipeline Stub Functions
# (Replace these with real implementations from your existing pipeline.)
# ---------------------------------------------------------------------------

def generate_script(prompt: str, config: dict[str, Any]) -> str:
    """
    Generate a narration script for the given math prompt using the configured LLM.

    Args:
        prompt: The math concept prompt.
        config: Model configuration dict (must include 'model' key).

    Returns:
        A narration script string.

    Raises:
        RuntimeError: If the LLM call fails.
    """
    # ------------------------------------------------------------------
    # TODO: Replace with your actual LLM call.
    #       Example (Gemini):
    #           import google.generativeai as genai
    #           model = genai.GenerativeModel(config["model"])
    #           response = model.generate_content(prompt)
    #           return response.text
    # ------------------------------------------------------------------
    logger.debug("generate_script called | model=%s | prompt=%.60s...", config["model"], prompt)
    raise NotImplementedError(
        "generate_script() is a stub. Implement it with your actual LLM client."
    )


def generate_tts(script: str, config: dict[str, Any]) -> tuple[bytes, list[dict]]:
    """
    Convert the narration script to audio and return audio bytes + word timestamps.

    Args:
        script: Narration text.
        config: Model configuration dict.

    Returns:
        Tuple of (audio_bytes, timestamps) where timestamps is a list of
        {"word": str, "start": float, "end": float} dicts.

    Raises:
        RuntimeError: If TTS generation fails.
    """
    # ------------------------------------------------------------------
    # TODO: Replace with your actual TTS call (e.g., ElevenLabs, gTTS).
    # ------------------------------------------------------------------
    logger.debug("generate_tts called | model=%s", config["model"])
    raise NotImplementedError(
        "generate_tts() is a stub. Implement it with your actual TTS client."
    )


def generate_code(
    script: str,
    timestamps: list[dict],
    config: dict[str, Any],
    error_feedback: Optional[str] = None,
) -> str:
    """
    Generate Manim Python code from the narration script and TTS timestamps.

    Args:
        script:         Narration text.
        timestamps:     Word-level timestamps from TTS.
        config:         Model configuration dict.
        error_feedback: Optional error message from a previous failed attempt.
                        When provided, the model should attempt to fix the error.

    Returns:
        A string containing valid Manim Python source code.

    Raises:
        RuntimeError: If code generation fails.
    """
    # ------------------------------------------------------------------
    # TODO: Replace with your RAG-based Manim code generation call.
    #       Pass error_feedback as additional context when retrying.
    # ------------------------------------------------------------------
    logger.debug(
        "generate_code called | model=%s | feedback=%s",
        config["model"],
        "yes" if error_feedback else "no",
    )
    raise NotImplementedError(
        "generate_code() is a stub. Implement it with your RAG-based code generator."
    )


def render_video(code: str) -> None:
    """
    Render the Manim code to a video file.

    Args:
        code: Manim Python source code string.

    Raises:
        Exception: Any exception indicates render failure and triggers a retry.
    """
    # ------------------------------------------------------------------
    # TODO: Replace with your actual Manim rendering call.
    #       Example:
    #           import subprocess, tempfile, os
    #           with tempfile.NamedTemporaryFile(suffix=".py", delete=False) as f:
    #               f.write(code.encode())
    #               tmp_path = f.name
    #           result = subprocess.run(
    #               ["manim", "-ql", tmp_path],
    #               capture_output=True, text=True
    #           )
    #           os.unlink(tmp_path)
    #           if result.returncode != 0:
    #               raise RuntimeError(result.stderr)
    # ------------------------------------------------------------------
    logger.debug("render_video called")
    raise NotImplementedError(
        "render_video() is a stub. Implement it with your Manim subprocess call."
    )


# ---------------------------------------------------------------------------
# Result Data Structure
# ---------------------------------------------------------------------------

@dataclass
class PipelineResult:
    """Structured result for one (prompt, model) combination."""

    prompt: str
    model_name: str
    success: bool = False
    attempts_taken: int = 0
    execution_time_s: float = 0.0
    errors: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


# ---------------------------------------------------------------------------
# Self-Healing Pipeline Runner
# ---------------------------------------------------------------------------

def run_pipeline(
    prompt: str,
    config: dict[str, Any],
    max_retries: int = MAX_RETRIES,
) -> PipelineResult:
    """
    Execute the full AI pipeline with iterative self-correction.

    Attempts the pipeline up to `max_retries` times. On each failure the
    error message is fed back into `generate_code` so the model can
    self-correct on the next attempt.

    Args:
        prompt:      The math concept prompt.
        config:      Model configuration dict (must include 'model' key).
        max_retries: Maximum number of allowed attempts.

    Returns:
        PipelineResult with success flag, attempt count, timing, and errors.
    """
    model_name = config.get("model", "unknown")
    result = PipelineResult(prompt=prompt, model_name=model_name)
    error_feedback: Optional[str] = None
    start_time = time.perf_counter()

    for attempt in range(1, max_retries + 1):
        result.attempts_taken = attempt
        logger.info(
            "ATTEMPT %d/%d | model=%-8s | prompt=%.55s...",
            attempt,
            max_retries,
            model_name,
            prompt,
        )

        try:
            # Step 1 – Generate narration script
            script = generate_script(prompt, config)
            logger.debug("Script generated | model=%s | attempt=%d", model_name, attempt)

            # Step 2 – Text-to-Speech
            _audio, timestamps = generate_tts(script, config)
            logger.debug("TTS generated | model=%s | attempt=%d", model_name, attempt)

            # Step 3 – RAG-based Manim code generation
            #          Pass previous error feedback (None on first attempt)
            code = generate_code(script, timestamps, config, error_feedback=error_feedback)
            logger.debug("Code generated | model=%s | attempt=%d", model_name, attempt)

            # Step 4 – Render (raises on failure)
            render_video(code)

            # ✅ Success
            result.success = True
            result.execution_time_s = round(time.perf_counter() - start_time, 4)
            logger.info(
                "SUCCESS | model=%-8s | attempts=%d | time=%.2fs | prompt=%.55s...",
                model_name,
                attempt,
                result.execution_time_s,
                prompt,
            )
            return result

        except NotImplementedError as exc:
            # Stub functions not implemented – abort experiment for this combo
            error_msg = f"[Attempt {attempt}] NotImplementedError: {exc}"
            result.errors.append(error_msg)
            logger.error(
                "STUB NOT IMPLEMENTED | model=%s | attempt=%d | %s",
                model_name,
                attempt,
                exc,
            )
            # No point retrying stubs – break early
            break

        except Exception as exc:  # noqa: BLE001
            error_msg = f"[Attempt {attempt}] {type(exc).__name__}: {exc}"
            result.errors.append(error_msg)
            error_feedback = traceback.format_exc()

            logger.warning(
                "FAILURE | model=%-8s | attempt=%d/%d | error=%s",
                model_name,
                attempt,
                max_retries,
                exc,
            )

    # All retries exhausted (or stub broke early)
    result.success = False
    result.execution_time_s = round(time.perf_counter() - start_time, 4)
    logger.error(
        "EXHAUSTED | model=%-8s | attempts=%d | time=%.2fs | prompt=%.55s...",
        model_name,
        result.attempts_taken,
        result.execution_time_s,
        prompt,
    )
    return result


# ---------------------------------------------------------------------------
# Experiment Engine
# ---------------------------------------------------------------------------

def run_experiment(
    prompts: list[str],
    configs: dict[str, dict[str, Any]],
    max_retries: int = MAX_RETRIES,
) -> list[PipelineResult]:
    """
    Run the self-correction experiment across all (prompt × model) combinations.

    Args:
        prompts:     List of math concept prompts.
        configs:     Dict mapping friendly model name → model config dict.
        max_retries: Per-run retry limit.

    Returns:
        List of PipelineResult objects (one per prompt × model pair).
    """
    results: list[PipelineResult] = []
    total_runs = len(prompts) * len(configs)
    run_index = 0

    logger.info(
        "═══ Experiment Start | prompts=%d | models=%d | total_runs=%d | max_retries=%d ═══",
        len(prompts),
        len(configs),
        total_runs,
        max_retries,
    )

    for prompt in prompts:
        for model_name, config in configs.items():
            run_index += 1
            logger.info(
                "─── Run %d/%d | model=%-8s | prompt=%.55s...",
                run_index,
                total_runs,
                model_name,
                prompt,
            )
            result = run_pipeline(prompt, config, max_retries)
            results.append(result)

    logger.info(
        "═══ Experiment Complete | runs=%d ═══",
        len(results),
    )
    return results


# ---------------------------------------------------------------------------
# Result Persistence
# ---------------------------------------------------------------------------

def save_results(results: list[PipelineResult], output_path: str = RESULTS_FILE) -> Path:
    """
    Serialise results to a JSON file.

    Args:
        results:     List of PipelineResult objects.
        output_path: Destination file path (relative or absolute).

    Returns:
        Resolved Path to the written file.
    """
    path = Path(output_path).resolve()
    payload = [r.to_dict() for r in results]

    with path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    logger.info("Results saved → %s (%d records)", path, len(payload))
    return path


# ---------------------------------------------------------------------------
# Summary Logging
# ---------------------------------------------------------------------------

def log_summary(results: list[PipelineResult]) -> None:
    """
    Log a high-level summary table broken down by model.

    Args:
        results: List of completed PipelineResult objects.
    """
    from collections import defaultdict

    model_stats: dict[str, dict[str, Any]] = defaultdict(
        lambda: {"total": 0, "success": 0, "total_attempts": 0, "total_time": 0.0}
    )

    for r in results:
        s = model_stats[r.model_name]
        s["total"] += 1
        s["success"] += int(r.success)
        s["total_attempts"] += r.attempts_taken
        s["total_time"] += r.execution_time_s

    logger.info("━━━ EXPERIMENT SUMMARY ━━━")
    header = f"{'Model':<12} {'Success':>8} {'Fail':>6} {'Avg Attempts':>14} {'Avg Time(s)':>12}"
    logger.info(header)
    logger.info("─" * len(header))

    for model_name, s in sorted(model_stats.items()):
        total = s["total"]
        success = s["success"]
        fail = total - success
        avg_attempts = s["total_attempts"] / total if total else 0
        avg_time = s["total_time"] / total if total else 0.0
        logger.info(
            "%-12s %8d %6d %14.2f %12.2f",
            model_name,
            success,
            fail,
            avg_attempts,
            avg_time,
        )

    logger.info("━━━━━━━━━━━━━━━━━━━━━━━━━━")


# ---------------------------------------------------------------------------
# Entry Point
# ---------------------------------------------------------------------------

def main() -> None:
    """
    Main entry point for the LLM self-correction efficiency experiment.

    Workflow:
        1. Run the experiment across all prompts × model configs.
        2. Save structured results to JSON.
        3. Log a high-level summary.
    """
    logger.info("LLM Self-Correction Efficiency Experiment — starting up")
    logger.info("Random seed: %d", RANDOM_SEED)
    logger.info("Max retries per run: %d", MAX_RETRIES)
    logger.info("Prompts: %d | Models: %s", len(MATH_PROMPTS), list(MODEL_CONFIGS.keys()))

    results = run_experiment(
        prompts=MATH_PROMPTS,
        configs=MODEL_CONFIGS,
        max_retries=MAX_RETRIES,
    )

    save_results(results, RESULTS_FILE)
    log_summary(results)

    logger.info("Done. Results written to: %s", RESULTS_FILE)


if __name__ == "__main__":
    main()
