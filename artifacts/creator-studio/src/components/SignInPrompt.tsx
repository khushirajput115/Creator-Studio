import { useAuth } from "@workspace/replit-auth-web";

interface Props {
  message?: string;
  compact?: boolean;
}

export default function SignInPrompt({ message = "Sign in to save your work", compact = false }: Props) {
  const { login } = useAuth();

  if (compact) {
    return (
      <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-xl px-4 py-3">
        <span className="text-sm text-foreground/80 flex-1">{message}</span>
        <button
          onClick={login}
          className="gradient-bg text-white text-xs font-bold px-4 py-2 rounded-lg glow hover:opacity-90 transition-all shrink-0"
        >
          Sign In Free
        </button>
      </div>
    );
  }

  return (
    <div className="text-center py-12 px-6">
      <div className="text-4xl mb-4">🔐</div>
      <h3 className="text-lg font-bold text-foreground mb-2">Sign in to access this</h3>
      <p className="text-muted-foreground text-sm mb-6">{message}</p>
      <button
        onClick={login}
        className="gradient-bg text-white font-bold px-8 py-3 rounded-xl glow hover:opacity-90 transition-all"
      >
        Sign In Free — No Credit Card
      </button>
    </div>
  );
}
