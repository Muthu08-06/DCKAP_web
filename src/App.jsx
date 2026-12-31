import { Route, Routes } from 'react-router';
import { ScrollToTop } from './components/layout/ScrollToTop.jsx';
import { SiteLayout } from './components/layout/SiteLayout.jsx';
import { CustomCursor } from './components/ui/CustomCursor.jsx';
import AdminPage from './pages/AdminPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProcessPage from './pages/ProcessPage.jsx';
import StartupsPage from './pages/StartupsPage.jsx';

export default function App() {
  return (
    <>
      <CustomCursor />
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="startups" element={<StartupsPage />} />
          <Route path="process" element={<ProcessPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
