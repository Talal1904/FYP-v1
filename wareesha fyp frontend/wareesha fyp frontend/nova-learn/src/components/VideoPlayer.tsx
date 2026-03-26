import { Play, Pause, Maximize2, Volume2, VolumeX, Download } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  videoUrl?: string;
  downloadUrl?: string;
  isLoading?: boolean;
  topic?: string;
  onVideoElement?: (el: HTMLVideoElement | null) => void;
}

const VideoPlayer = ({ videoUrl, downloadUrl, isLoading, topic, onVideoElement }: VideoPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Reset state when videoUrl changes
  useEffect(() => {
    setProgress(0);
    setCurrentTime(0);
    setIsPlaying(true); // Auto-play is set on the video tag, so we match state
  }, [videoUrl]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration || 0;
      setCurrentTime(current);
      if (total > 0) {
        setProgress((current / total) * 100);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const manualChange = Number(e.target.value);
    if (videoRef.current) {
      const newTime = (videoRef.current.duration / 100) * manualChange;
      videoRef.current.currentTime = newTime;
      setProgress(manualChange);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  if (isLoading) {
    return (
      <div className="relative w-full aspect-video rounded-2xl bg-card border border-border overflow-hidden">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-muted animate-spin border-t-accent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full gradient-primary animate-pulse-soft" />
            </div>
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground mb-1">Generating your video...</p>
            <p className="text-sm text-muted-foreground">Creating tutorial on "{topic}"</p>
          </div>
          <div className="w-48 h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full gradient-accent animate-shimmer"
              style={{ background: "linear-gradient(90deg, transparent, hsl(var(--accent)), transparent)" }} />
          </div>
        </div>
      </div>
    );
  }

  if (!videoUrl) {
    return (
      <div className="relative w-full aspect-video rounded-2xl bg-gradient-to-br from-muted to-muted/50 border border-border overflow-hidden">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Play className="w-8 h-8 text-muted-foreground ml-1" />
          </div>
          <div>
            <p className="font-semibold text-foreground mb-1">Your video will appear here</p>
            <p className="text-sm text-muted-foreground">Enter a topic above or select from our suggestions</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video rounded-2xl bg-black overflow-hidden group shadow-xl border border-border/50">
      <video
        ref={(el) => {
          videoRef.current = el;
          onVideoElement?.(el);
        }}
        key={videoUrl}
        src={videoUrl}
        className="w-full h-full object-contain"
        muted={isMuted}
        autoPlay={true}
        playsInline
        crossOrigin="anonymous"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onClick={togglePlay}
        controls={false}
      />

      {/* Video Controls Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">

        {/* Progress Bar */}
        <div className="w-full mb-4 flex items-center gap-3">
          <span className="text-xs text-white/90 font-medium font-mono min-w-[35px] text-right">{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent transition-all hover:h-2"
            style={{
              background: `linear-gradient(to right, hsl(var(--accent)) ${progress}%, rgba(255,255,255,0.2) ${progress}%)`
            }}
          />
          <span className="text-xs text-white/90 font-medium font-mono min-w-[35px]">{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </button>

            <button
              onClick={toggleMute}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-white" />
              ) : (
                <Volume2 className="w-5 h-5 text-white" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3">
            {downloadUrl && (
              <a
                href={downloadUrl}
                download
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105"
                title="Download Video"
              >
                <Download className="w-5 h-5 text-white" />
              </a>
            )}
            <button
              onClick={toggleFullscreen}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105"
            >
              <Maximize2 className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
