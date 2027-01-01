import { PageHeader } from '../components/layout/PageHeader.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found', 'The requested page could not be found.', {
    noIndex: true,
  });

  return (
    <>
      <PageHeader
        eyebrow="404"
        title="Page not found"
        description="The page you are looking for does not exist or may have moved."
      />
      <section className="section">
        <div className="container cluster">
          <Button to="/" variant="primary">
            <span>Go to Home</span>
            <ArrowRightIcon size={16} />
          </Button>
          <Button to="/startups" variant="outline">
            Startups &amp; Innovations
          </Button>
          <Button to="/process" variant="outline">
            Incubation Process
          </Button>
          <Button to="/events" variant="outline">
            Events &amp; Activities
          </Button>
        </div>
      </section>
    </>
  );
}
