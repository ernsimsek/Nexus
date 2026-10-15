import { lazy, Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import { SettingsProvider } from '@/components/game/SettingsProvider';
import { LocaleProvider } from '@/i18n/LocaleProvider';

const Collection = lazy(() => import('./pages/Collection'));
const DeckBuilder = lazy(() => import('./pages/DeckBuilder'));
const Match = lazy(() => import('./pages/Match'));
const Profile = lazy(() => import('./pages/Profile'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function App() {
  return (
    <SettingsProvider>
      <LocaleProvider>
        <Router>
          <ScrollToTop />
          <Suspense fallback={<div className="min-h-screen grid place-items-center" role="status" aria-label="Loading"><span className="text-nexus-cyan font-display animate-pulse">NEXUS</span></div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/collection" element={<Collection />} />
              <Route path="/decks" element={<DeckBuilder />} />
              <Route path="/match" element={<Match />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<PageNotFound />} />
            </Routes>
          </Suspense>
        </Router>
        <Toaster />
      </LocaleProvider>
    </SettingsProvider>
  )
}

export default App
