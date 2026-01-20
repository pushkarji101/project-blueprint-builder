import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface TaskCompletionCelebrationProps {
  isActive: boolean;
  intensity?: "low" | "medium" | "high";
  onComplete?: () => void;
}

const EMOJIS = ["🎉", "⚡", "🔥", "💪", "✨", "🌟", "💥", "🎊"];

interface Particle {
  id: number;
  emoji: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  delay: number;
}

export const TaskCompletionCelebration = ({
  isActive,
  intensity = "medium",
  onComplete,
}: TaskCompletionCelebrationProps) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showCheckmark, setShowCheckmark] = useState(false);

  useEffect(() => {
    if (!isActive) {
      setParticles([]);
      setShowCheckmark(false);
      return;
    }

    setShowCheckmark(true);

    const particleCount = intensity === "high" ? 16 : intensity === "medium" ? 10 : 5;
    const newParticles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: i,
        emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
        x: Math.random() * 200 - 100,
        y: -(Math.random() * 150 + 50),
        scale: 0.5 + Math.random() * 0.8,
        rotation: Math.random() * 360,
        delay: Math.random() * 0.3,
      });
    }

    setParticles(newParticles);

    const timer = setTimeout(() => {
      setParticles([]);
      setShowCheckmark(false);
      onComplete?.();
    }, intensity === "high" ? 2500 : 1500);

    return () => clearTimeout(timer);
  }, [isActive, intensity, onComplete]);

  if (!isActive && particles.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      {/* Central glow effect */}
      <div
        className={cn(
          "absolute rounded-full transition-all duration-500",
          showCheckmark ? "opacity-100 scale-100" : "opacity-0 scale-50",
          intensity === "high" 
            ? "h-40 w-40 bg-gradient-to-br from-primary/30 to-accent/30 blur-3xl" 
            : intensity === "medium"
              ? "h-24 w-24 bg-primary/20 blur-2xl"
              : "h-16 w-16 bg-primary/10 blur-xl"
        )}
      />

      {/* Checkmark morph animation */}
      {showCheckmark && (
        <div 
          className={cn(
            "relative z-10 flex items-center justify-center animate-in zoom-in duration-300",
            intensity === "high" ? "h-20 w-20" : "h-12 w-12"
          )}
        >
          <div 
            className={cn(
              "absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent/80",
              intensity === "high" && "glow-emerald animate-pulse"
            )}
          />
          <svg
            className={cn(
              "relative z-10 text-white",
              intensity === "high" ? "h-10 w-10" : "h-6 w-6"
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
              className="animate-[draw_0.4s_ease-out_forwards]"
              style={{
                strokeDasharray: 30,
                strokeDashoffset: 30,
                animation: "draw 0.4s ease-out forwards",
              }}
            />
          </svg>
        </div>
      )}

      {/* Emoji particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute animate-[particle-rise_1.5s_ease-out_forwards]"
          style={{
            transform: `translate(${particle.x}px, 0)`,
            animationDelay: `${particle.delay}s`,
            fontSize: `${particle.scale * 1.5}rem`,
            opacity: 0,
          }}
        >
          <span
            style={{
              display: "block",
              transform: `rotate(${particle.rotation}deg)`,
            }}
          >
            {particle.emoji}
          </span>
        </div>
      ))}

      <style>{`
        @keyframes draw {
          to {
            stroke-dashoffset: 0;
          }
        }
        @keyframes particle-rise {
          0% {
            opacity: 0;
            transform: translateY(0) scale(0.5);
          }
          20% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translateY(-150px) scale(1);
          }
        }
      `}</style>
    </div>
  );
};
