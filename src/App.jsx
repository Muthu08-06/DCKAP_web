import { Navigate, Route, Routes, useLocation } from 'react-router';
import { IntroProvider } from './components/intro/IntroProvider.jsx';
import { ScrollToTop } from './components/layout/ScrollToTop.jsx';
import { SiteLayout } from './components/layout/SiteLayout.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import EcosystemPage from './pages/EcosystemPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import GetInvolvedPage from './pages/GetInvolvedPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProcessPage from './pages/ProcessPage.jsx';
import StartupsPage from './pages/StartupsPage.jsx';
import SubmitIdeaPage from './pages/SubmitIdeaPage.jsx';

export default function App() {
  const { pathname } = useLocation();

  return (
    <IntroProvider enabled={false} shouldShowOnInitialPath={pathname === '/'}>
      <ScrollToTop />
      <Routes>
        {/* Root route redirects to /about (main homepage) until Phase 3 adds the Interactive Introduction */}
        <Route path="/" element={<Navigate to="/about" replace />} />
        <Route element={<SiteLayout />}>
          <Route path="about" element={<AboutPage />} />
          <Route path="ecosystem" element={<EcosystemPage />} />
          <Route path="startups" element={<StartupsPage />} />
          <Route path="process" element={<ProcessPage />} />
          <Route path="submit-idea" element={<SubmitIdeaPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="get-involved" element={<GetInvolvedPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </IntroProvider>
  );
}
