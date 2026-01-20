import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  showPercentage?: boolean;
  className?: string;
  children?: React.ReactNode;
  animate?: boolean;
  glowColor?: "primary" | "accent" | "warning";
}

export const ProgressRing = ({
  progress,
  size = 80,
  strokeWidth = 6,
  showPercentage = true,
  className,
  children,
  animate = true,
  glowColor = "primary",
}: ProgressRingProps) => {
  const { circumference, offset, center, radius } = useMemo(() => {
    const r = (size - strokeWidth) / 2;
    const c = 2 * Math.PI * r;
    const o = c - (progress / 100) * c;
    return {
      radius: r,
      center: size / 2,
      circumference: c,
      offset: o,
    };
  }, [size, strokeWidth, progress]);

  const getGradientId = () => `progress-gradient-${glowColor}`;
  const getGlowClass = () => {
    if (progress < 100) return "";
    switch (glowColor) {
      case "accent":
        return "drop-shadow-[0_0_8px_hsl(var(--accent))]";
      case "warning":
        return "drop-shadow-[0_0_8px_hsl(var(--destructive))]";
      default:
        return "drop-shadow-[0_0_8px_hsl(var(--primary))]";
    }
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={size}
        height={size}
        className={cn("transform -rotate-90", getGlowClass())}
      >
        <defs>
          <linearGradient id={getGradientId()} x1="0%" y1="0%" x2="100%" y2="0%">
            {glowColor === "primary" && (
              <>
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="100%" stopColor="hsl(24, 100%, 65%)" />
              </>
            )}
            {glowColor === "accent" && (
              <>
                <stop offset="0%" stopColor="hsl(var(--accent))" />
                <stop offset="100%" stopColor="hsl(160, 84%, 50%)" />
              </>
            )}
            {glowColor === "warning" && (
              <>
                <stop offset="0%" stopColor="hsl(var(--destructive))" />
                <stop offset="100%" stopColor="hsl(24, 96%, 53%)" />
              </>
            )}
          </linearGradient>
        </defs>
        
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          opacity={0.3}
        />
        
        {/* Progress circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${getGradientId()})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            animate && "transition-[stroke-dashoffset] duration-700 ease-out"
          )}
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children || (
          showPercentage && (
            <span 
              className={cn(
                "text-lg font-bold",
                progress >= 100 ? "text-accent" : "text-foreground"
              )}
            >
              {Math.round(progress)}%
            </span>
          )
        )}
      </div>
    </div>
  );
};
