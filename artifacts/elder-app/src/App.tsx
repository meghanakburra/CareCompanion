import { Switch, Route } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import HomePage from "@/pages/home";
import MedicationsPage from "@/pages/medications";
import EmergencyPage from "@/pages/emergency";
import CallPage from "@/pages/call";
import TipsPage from "@/pages/tips";
import { VoiceGuideProvider } from "@/lib/voice-guide";
import VoiceAssistant from "@/components/VoiceAssistant";
import CaregiverPage from "@/pages/caregiver";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/medications" component={MedicationsPage} />
        <Route path="/emergency" component={EmergencyPage} />
        <Route path="/call" component={CallPage} />
        <Route path="/tips" component={TipsPage} />
        <Route path="/caregiver" component={CaregiverPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <VoiceGuideProvider>
        <TooltipProvider>
          <Router />
          <VoiceAssistant />
          <Toaster />
        </TooltipProvider>
      </VoiceGuideProvider>
    </QueryClientProvider>
  );
}

export default App;
