import { Route, Routes, useLocation, useNavigate } from 'react-router';
import { IntroExperience } from './components/intro/IntroExperience.jsx';
import { IntroProvider } from './components/intro/IntroProvider.jsx';
import { ScrollToTop } from './components/layout/ScrollToTop.jsx';
import { SiteLayout } from './components/layout/SiteLayout.jsx';
import { CustomCursor } from './components/ui/CustomCursor.jsx';
import { useIntroContext } from './hooks/useIntroContext.js';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import EcosystemPage from './pages/EcosystemPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import GetInvolvedPage from './pages/GetInvolvedPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProcessPage from './pages/ProcessPage.jsx';
import StartupsPage from './pages/StartupsPage.jsx';
import SubmitIdeaPage from './pages/SubmitIdeaPage.jsx';

function RootEntryRoute() {
  const { enterSite } = useIntroContext();
  const navigate = useNavigate();

  function handleEnter() {
    enterSite();
    navigate('/about');
  }

  return <IntroExperience onEnter={handleEnter} />;
}

export default function App() {
  const { pathname } = useLocation();

  return (
    <IntroProvider enabled={true} shouldShowOnInitialPath={pathname === '/'}>
      <CustomCursor />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<RootEntryRoute />} />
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
