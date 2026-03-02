import { cn } from "@/lib/utils";

interface TopicCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  category: "math" | "physics";
  onClick: () => void;
  isSelected?: boolean;
}

const TopicCard = ({ title, description, icon, category, onClick, isSelected }: TopicCardProps) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative w-full p-5 rounded-xl border text-left transition-all duration-300 hover:shadow-card-hover hover:scale-[1.02] active:scale-[0.98]",
        isSelected 
          ? "border-accent bg-accent/5 shadow-glow" 
          : "border-border bg-card hover:border-accent/50"
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          "w-12 h-12 rounded-lg flex items-center justify-center transition-colors",
          category === "math" 
            ? "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground" 
            : "bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground"
        )}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground mb-1 truncate">{title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        </div>
      </div>
      
      <div className={cn(
        "absolute top-3 right-3 w-5 h-5 rounded-full border-2 transition-all",
        isSelected 
          ? "border-accent bg-accent" 
          : "border-border group-hover:border-accent/50"
      )}>
        {isSelected && (
          <svg className="w-full h-full text-accent-foreground p-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>
    </button>
  );
};

export default TopicCard;
