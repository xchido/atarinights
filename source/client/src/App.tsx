import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import VenueDetail from "./pages/VenueDetail";
import Browse from "./pages/Browse";
import Events from "./pages/Events";
import Submit from "./pages/Submit";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import AdminSubmissions from "./pages/AdminSubmissions";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";

import KonamiListener from "./components/KonamiListener";
import ArchMascot from "./components/ArchMascot";
import Dashboard from "./pages/Dashboard";
import SubmitEvent from "./pages/SubmitEvent";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
function MainRouter() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/venue/:slug" component={VenueDetail} />
      <Route path="/browse" component={Browse} />
      <Route path="/events" component={Events} />
      <Route path="/submit" component={Submit} />
      <Route path="/submit-event" component={SubmitEvent} />
      <Route path="/about" component={About} />
      <Route path="/admin/submissions" component={AdminSubmissions} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/contact" component={Contact} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Switch>
            {/* Dashboard is a standalone page — no NavBar or Footer */}
            <Route path="/dashboard" component={Dashboard} />
            <Route>
              {() => (
                <>
                  <KonamiListener />
                  <div className="min-h-screen flex flex-col">
                    <NavBar />
                    <main className="flex-1">
                      <MainRouter />
                    </main>
                    <Footer />
                    <ArchMascot />
                  </div>
                </>
              )}
            </Route>
          </Switch>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
