import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, MessageCircle, Play, Send } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type FeedbackMessage =
  | {
      id: string;
      type: "user";
      timestampSecs: number;
      question: string;
    }
  | {
      id: string;
      type: "ai";
      status: "generating" | "ready" | "error";
      timestampSecs: number;
      question: string;
      videoUrl?: string;
    };

function formatTime(seconds: number) {
  if (seconds == null || Number.isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function FeedbackChat({
  videoEl,
  jobId,
  className,
}: {
  videoEl: HTMLVideoElement | null;
  jobId: string | null;
  className?: string;
}) {
  const [messages, setMessages] = useState<FeedbackMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [lockedTimestamp, setLockedTimestamp] = useState<number | null>(null);
  const [modal, setModal] = useState<{ title: string; description?: string; videoUrl: string } | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const canSend = useMemo(() => inputText.trim().length > 0, [inputText]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleInputFocus = () => {
    const currentTime = videoEl?.currentTime ?? 0;
    setLockedTimestamp(currentTime);
  };

  const handleSend = async () => {
    if (!canSend) return;

    const timestampSecs = lockedTimestamp ?? 0;
    const question = inputText.trim();
    const baseId = `${Date.now()}_${Math.random().toString(16).slice(2)}`;

    const userMsg: FeedbackMessage = {
      id: `${baseId}_u`,
      type: "user",
      timestampSecs,
      question,
    };

    const aiMsg: FeedbackMessage = {
      id: `${baseId}_a`,
      type: "ai",
      status: "generating",
      timestampSecs,
      question,
      videoUrl: undefined,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInputText("");
    setLockedTimestamp(null);

    try {
      const resp = await api.generateFeedbackVideo({
        jobId: jobId || "no_job",
        timestamp: timestampSecs,
        question,
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsg.id
            ? { ...m, status: "ready", videoUrl: api.getVideoUrl(resp.videoUrl) }
            : m,
        ),
      );
    } catch (e) {
      setMessages((prev) => prev.map((m) => (m.id === aiMsg.id ? { ...m, status: "error" } : m)));
    }
  };

  const openModal = (videoUrl: string, timestampSecs: number, question: string) => {
    setModal({
      title: "Clarification Video",
      description: `At ${formatTime(timestampSecs)} — “${question}”`,
      videoUrl,
    });
  };

  return (
    <div className={cn("rounded-2xl border border-border bg-card shadow-card", className)}>
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border/60">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-accent/15 flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-accent" />
          </div>
          <div>
            <p className="font-semibold text-foreground leading-tight">Student Feedback</p>
            <p className="text-xs text-muted-foreground leading-tight">
              Click the input while the video plays to lock the timestamp
            </p>
          </div>
        </div>

        {lockedTimestamp !== null && (
          <div className="text-xs font-mono px-2 py-1 rounded-lg bg-muted text-foreground">
            📍 {formatTime(lockedTimestamp)}
          </div>
        )}
      </div>

      <div className="max-h-[320px] overflow-auto px-5 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="rounded-xl border border-dashed border-border/70 bg-muted/30 px-4 py-6 text-center">
            <p className="text-sm font-medium text-foreground mb-1">Ask a question about a specific moment</p>
            <p className="text-sm text-muted-foreground">
              Play the video, click the input to capture the timestamp, then send your question.
            </p>
          </div>
        )}

        {messages.map((m) => {
          if (m.type === "user") {
            return (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl px-4 py-3 gradient-primary text-primary-foreground shadow-lg">
                  <div className="text-[11px] font-mono opacity-90 mb-1">📍 {formatTime(m.timestampSecs)}</div>
                  <div className="text-sm leading-relaxed">{m.question}</div>
                </div>
              </div>
            );
          }

          return (
            <div key={m.id} className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl px-4 py-3 bg-background border border-border shadow-sm">
                <div className="text-[11px] font-mono text-muted-foreground mb-1">📍 {formatTime(m.timestampSecs)}</div>

                {m.status === "generating" && (
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <Loader2 className="w-4 h-4 animate-spin text-accent" />
                    Generating clarification video…
                  </div>
                )}

                {m.status === "error" && (
                  <div className="text-sm text-destructive">Generation failed. Please try again.</div>
                )}

                {m.status === "ready" && m.videoUrl && (
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm text-foreground">✅ Clarification video ready</div>
                    <Button
                      variant="glass"
                      size="sm"
                      className="gap-2"
                      onClick={() => openModal(m.videoUrl!, m.timestampSecs, m.question)}
                    >
                      <Play className="w-4 h-4" />
                      Play
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div ref={endRef} />
      </div>

      <div className="px-5 py-4 border-t border-border/60">
        <div className="flex items-center gap-3">
          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Click here to lock timestamp, then ask your question…"
            onFocus={handleInputFocus}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <Button variant="hero" size="icon" onClick={handleSend} disabled={!canSend} title="Send">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Dialog open={!!modal} onOpenChange={(open) => (!open ? setModal(null) : undefined)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{modal?.title}</DialogTitle>
            {modal?.description ? <DialogDescription>{modal.description}</DialogDescription> : null}
          </DialogHeader>

          {modal?.videoUrl ? (
            <div className="rounded-xl overflow-hidden border border-border bg-black">
              <video src={modal.videoUrl} controls autoPlay className="w-full h-auto max-h-[70vh]" />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

