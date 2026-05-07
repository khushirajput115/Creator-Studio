interface Props {
  size?: number;
  className?: string;
}

export default function Logo({ size = 36, className = "" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id="logoGradLight" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>
      </defs>
      {/* Rounded square background */}
      <rect width="48" height="48" rx="12" fill="url(#logoGrad)" />
      {/* Play button shape */}
      <path
        d="M18 14.5L34 24L18 33.5V14.5Z"
        fill="white"
        fillOpacity="0.95"
      />
      {/* Sparkle top-right */}
      <circle cx="35" cy="12" r="2" fill="white" fillOpacity="0.7" />
      <path d="M35 9V10M35 14V15M32 12H33M37 12H38" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
    </svg>
  );
}

export function LogoWordmark({ iconSize = 36 }: { iconSize?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={iconSize} />
      <div>
        <div className="font-extrabold text-foreground text-sm leading-none tracking-tight">Creator Studio</div>
        <div className="text-[10px] text-muted-foreground mt-0.5 tracking-wider">AI YOUTUBE TOOLKIT</div>
      </div>
    </div>
  );
}

export function LogoBig() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <Logo size={72} />
        <div className="absolute inset-0 rounded-[17px]" style={{ boxShadow: "0 0 32px rgba(168,85,247,0.5)" }} />
      </div>
      <div className="text-center">
        <h1 className="text-4xl font-extrabold gradient-text leading-none">Creator Studio</h1>
        <p className="text-muted-foreground text-sm mt-1.5 tracking-wide">AI-Powered YouTube Toolkit</p>
      </div>
    </div>
  );
}
