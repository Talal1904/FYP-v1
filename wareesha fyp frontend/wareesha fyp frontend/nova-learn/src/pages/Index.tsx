import { useState } from "react";
import { api } from "@/lib/api";
import { Calculator, Atom, FunctionSquare, Sigma, Waves, Magnet, Lightbulb, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";
import TopicInput from "@/components/TopicInput";
import TopicCard from "@/components/TopicCard";
import AudioToggle from "@/components/AudioToggle";
import VideoPlayer from "@/components/VideoPlayer";
import FeedbackChat from "@/components/FeedbackChat";
import { toast } from "@/hooks/use-toast";

const sampleTopics = [
  {
    id: "1",
    title: "Quadratic Equations",
    description: "Learn how to solve quadratic equations using the quadratic formula",
    icon: <Calculator className="w-6 h-6" />,
    category: "math" as const,
  },
  {
    id: "2",
    title: "Newton's Laws of Motion",
    description: "Understanding the three fundamental laws that govern motion",
    icon: <Atom className="w-6 h-6" />,
    category: "physics" as const,
  },
  {
    id: "3",
    title: "Derivatives & Limits",
    description: "Introduction to calculus fundamentals and rate of change",
    icon: <FunctionSquare className="w-6 h-6" />,
    category: "math" as const,
  },
  {
    id: "4",
    title: "Wave Properties",
    description: "Explore amplitude, frequency, and wavelength of waves",
    icon: <Waves className="w-6 h-6" />,
    category: "physics" as const,
  },
  {
    id: "5",
    title: "Trigonometry Basics",
    description: "Master sine, cosine, and tangent functions",
    icon: <Sigma className="w-6 h-6" />,
    category: "math" as const,
  },
  {
    id: "6",
    title: "Electromagnetic Fields",
    description: "Understanding electric and magnetic field interactions",
    icon: <Magnet className="w-6 h-6" />,
    category: "physics" as const,
  },
];

const Index = () => {
  const [topic, setTopic] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | undefined>(undefined);
  const [currentGeneratingTopic, setCurrentGeneratingTopic] = useState<string>("");
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);

  const handleTopicSelect = (topicItem: typeof sampleTopics[0]) => {
    setSelectedTopic(topicItem.id);
    setTopic(topicItem.title);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast({
        title: "Please enter a topic",
        description: "Type a math or physics topic to generate a video tutorial.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setCurrentGeneratingTopic(topic);
    setGeneratedVideo(null);
    setDownloadUrl(undefined);
    setCurrentJobId(null);
    setVideoEl(null);

    try {
      const resp = await api.generateVideo(topic);
      setCurrentJobId(resp.job_id);

      toast({
        title: "Video generation started",
        description: `Creating a tutorial on "${topic}".`,
      });

      const pollStatus = async () => {
        try {
          const jobStatus = await api.getJobStatus(resp.job_id);

          if (jobStatus.status === "completed") {
            setIsGenerating(false);

            // Get the video file path
            let videoPath = "";
            let fileType = "";
            if (jobStatus.files?.complete_video) {
              videoPath = jobStatus.files.complete_video;
              fileType = "complete_video";
            } else if (jobStatus.files?.video) {
              videoPath = jobStatus.files.video;
              fileType = "video";
            }

            if (videoPath) {
              // Prefer download endpoint for playback to avoid OS-specific filesystem paths.
              const url = api.getDownloadUrl(resp.job_id, fileType);
              setGeneratedVideo(url);

              // Set download URL
              const dlUrl = api.getDownloadUrl(resp.job_id, fileType);
              setDownloadUrl(dlUrl);

              toast({
                title: "Video ready!",
                description: `Your tutorial on "${topic}" is ready to watch.`,
              });
            } else {
              toast({ // This case should be rare if status is completed
                title: "Error",
                description: "Video file not found in response.",
                variant: "destructive",
              });
            }
          } else if (jobStatus.status === "failed") {
            setIsGenerating(false);
            toast({
              title: "Generation failed",
              description: jobStatus.error || "An unknown error occurred.",
              variant: "destructive",
            });
          } else {
            // Continue polling
            setTimeout(pollStatus, 2000);
          }
        } catch (err) {
          console.error("Polling error:", err);
          // Briefly wait and retry polling even on network error
          setTimeout(pollStatus, 3000);
        }
      };

      pollStatus();

    } catch (error) {
      setIsGenerating(false);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to connect to API",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Navbar />

      {/* Hero Section */}
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6 animate-fade-in">
            <Lightbulb className="w-4 h-4" />
            AI-Powered Learning Videos
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Learn anything with
            <span className="text-gradient block mt-2">AI-generated videos</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Enter any Math or Physics topic and watch as our AI creates a personalized
            video tutorial just for you. Learning has never been this easy.
          </p>

          {/* Topic Input */}
          <div className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <TopicInput
              value={topic}
              onChange={setTopic}
              onSubmit={handleGenerate}
              isLoading={isGenerating}
            />
          </div>
        </div>

        {/* Video Player Section */}
        <div className="max-w-4xl mx-auto mb-16 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <VideoPlayer
            videoUrl={generatedVideo ? generatedVideo : undefined}
            downloadUrl={downloadUrl}
            isLoading={isGenerating}
            topic={currentGeneratingTopic}
            onVideoElement={(el) => {
              setVideoEl(el);
            }}
          />

          {/* Feedback Chat (under video) */}
          {generatedVideo && (
            <div className="mt-6">
              <FeedbackChat videoEl={videoEl} jobId={currentJobId} />
            </div>
          )}
        </div>

        {/* Audio Toggle */}
        <div className="max-w-xl mx-auto mb-12 animate-fade-in" style={{ animationDelay: "0.5s" }}>
          <AudioToggle enabled={audioEnabled} onToggle={setAudioEnabled} />
        </div>

        {/* Sample Topics Section */}
        <section id="topics" className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Popular Topics
            </h2>
            <p className="text-muted-foreground">
              Get started with one of our curated topics or enter your own above
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sampleTopics.map((topicItem, index) => (
              <div
                key={topicItem.id}
                className="animate-fade-in"
                style={{ animationDelay: `${0.6 + index * 0.1}s` }}
              >
                <TopicCard
                  title={topicItem.title}
                  description={topicItem.description}
                  icon={topicItem.icon}
                  category={topicItem.category}
                  onClick={() => handleTopicSelect(topicItem)}
                  isSelected={selectedTopic === topicItem.id}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-4xl mx-auto mt-24">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-card border border-border text-center">
              <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Instant Generation</h3>
              <p className="text-sm text-muted-foreground">
                Get your personalized video tutorial in seconds, not hours
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border border-border text-center">
              <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center mx-auto mb-4">
                <Calculator className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Math & Physics</h3>
              <p className="text-sm text-muted-foreground">
                Specialized in STEM subjects with accurate explanations
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border border-border text-center">
              <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Visual Learning</h3>
              <p className="text-sm text-muted-foreground">
                Complex concepts explained with clear visual animations
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>© 2024 Learnnova. Making learning accessible to everyone.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
