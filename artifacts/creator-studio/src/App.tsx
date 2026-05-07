import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetChannel } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import ScriptWriter from "@/pages/ScriptWriter";
import SeoTool from "@/pages/SeoTool";
import HookGenerator from "@/pages/HookGenerator";
import ThumbnailIdeas from "@/pages/ThumbnailIdeas";
import CommentReplies from "@/pages/CommentReplies";
import ScriptsLibrary from "@/pages/ScriptsLibrary";
import IdeasBank from "@/pages/IdeasBank";
import BrandDeals from "@/pages/BrandDeals";
import UploadChecklist from "@/pages/UploadChecklist";
import Profile from "@/pages/Profile";
import Onboarding from "@/pages/Onboarding";
import Splash from "@/pages/Splash";
import NotFound from "@/pages/not-found";
import { LogoBig } from "@/components/Logo";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function AppRoutes() {
  const { user, isLoading, isAuthenticated, login, logout } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [onboarded, setOnboarded] = useState(() => localStorage.getItem("cs_onboarded") === "1");
  const qc = useQueryClient();

  useGetChannel({ query: { enabled: isAuthenticated && !isLoading, retry: false } as never });

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) return <Splash />;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-md text-center">
          <div className="flex justify-center mb-6">
            <LogoBig />
          </div>
          <p className="text-muted-foreground text-base mb-8 mt-4">Write scripts, generate hooks, track ideas, and grow your channel — all in one place.</p>
          <button
            onClick={login}
            className="w-full gradient-bg text-white font-bold py-4 px-6 rounded-2xl glow hover:opacity-90 transition-all text-base"
          >
            Get Started — Sign in Free
          </button>
          <div className="mt-8 grid grid-cols-3 gap-3 text-center">
            {[["✍️","AI Scripts"],["🔍","SEO Tools"],["💡","Ideas Bank"],["🎣","Hook Writer"],["🖼️","Thumbnails"],["✅","Checklist"]].map(([icon,label]) => (
              <div key={label} className="bg-card border border-card-border rounded-xl p-3">
                <div className="text-xl mb-1">{icon}</div>
                <div className="text-xs text-muted-foreground font-medium">{label}</div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">No credit card required • Free to use</p>
        </div>
      </div>
    );
  }

  if (!onboarded) {
    return (
      <Onboarding
        onComplete={() => {
          localStorage.setItem("cs_onboarded", "1");
          setOnboarded(true);
          qc.invalidateQueries({ queryKey: ["/api/channel"] });
        }}
      />
    );
  }

  return (
    <Layout user={user} logout={logout}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/script" component={ScriptWriter} />
        <Route path="/seo" component={SeoTool} />
        <Route path="/hook" component={HookGenerator} />
        <Route path="/thumbnail" component={ThumbnailIdeas} />
        <Route path="/replies" component={CommentReplies} />
        <Route path="/library" component={ScriptsLibrary} />
        <Route path="/ideas" component={IdeasBank} />
        <Route path="/deals" component={BrandDeals} />
        <Route path="/checklist" component={UploadChecklist} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AppRoutes />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
