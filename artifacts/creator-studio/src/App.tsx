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
    const timer = setTimeout(() => setShowSplash(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) return <Splash />;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // Onboarding only for newly logged-in users
  if (isAuthenticated && !onboarded) {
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

  // Everyone gets the full app — logged in or not
  return (
    <Layout user={user ?? null} logout={logout} login={login} isAuthenticated={isAuthenticated}>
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
