import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router';
import { ScrollToTop } from './components/layout/ScrollToTop.jsx';
import { SiteLayout } from './components/layout/SiteLayout.jsx';
import { CustomCursor } from './components/ui/CustomCursor.jsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import HomePage from './pages/HomePage.jsx';

// Route-level code splitting keeps the initial public bundle lightweight
// and prevents public visitors from downloading the Admin Console.
const StartupsPage = lazy(() => import('./pages/StartupsPage.jsx'));
const ProcessPage = lazy(() => import('./pages/ProcessPage.jsx'));
const EventsPage = lazy(() => import('./pages/EventsPage.jsx'));
const ApplyPage = lazy(() => import('./pages/ApplyPage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

function RouteLoadingFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="route-fallback__spinner" aria-hidden="true" />
      <span>Loading page…</span>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CustomCursor />
      <ScrollToTop />
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          {/* Isolated Admin Console — no public Navbar or Footer */}
          <Route path="admin" element={<AdminPage />} />

          {/* Public Website */}
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="startups" element={<StartupsPage />} />
            <Route path="process" element={<ProcessPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="apply" element={<ApplyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
