import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

const AudioToggle = ({ enabled, onToggle }: AudioToggleProps) => {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
      <div className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
        enabled ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"
      )}>
        {enabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
      </div>
      
      <div className="flex-1">
        <p className="font-medium text-foreground">Audio Narration</p>
        <p className="text-sm text-muted-foreground">
          {enabled ? "Video will include voice narration" : "Video will be silent with text only"}
        </p>
      </div>
      
      <button
        onClick={() => onToggle(!enabled)}
        className={cn(
          "relative w-14 h-8 rounded-full transition-colors duration-300",
          enabled ? "bg-accent" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "absolute top-1 w-6 h-6 rounded-full bg-card shadow-md transition-transform duration-300",
            enabled ? "translate-x-7" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
};

export default AudioToggle;
