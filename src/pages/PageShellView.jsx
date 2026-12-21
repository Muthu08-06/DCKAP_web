import { PageHeader } from '../components/layout/PageHeader.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { VerificationNotice } from '../components/ui/VerificationNotice.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getStatusLabel } from '../utils/contentHelpers.js';

export function PageShellView({ page, children }) {
  useDocumentTitle(page.eyebrow, page.description);

  return (
    <>
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.title}
        description={page.description}
      />

      <section className="section">
        <div className="container stack stack--lg">
          <VerificationNotice status={page.status} />

          {children || (
            <Card variant="subtle" className="stack">
              <div className="cluster">
                <Badge variant="accent">{getStatusLabel(page.status)}</Badge>
                <Badge variant="neutral">App Shell Ready</Badge>
              </div>
              <SectionHeading
                title={page.title}
                description="This route is connected inside the shared layout shell and is ready for its dedicated vertical-slice phase."
              />
              <div className="cluster mt-2">
                <Button to="/" variant="secondary" size="sm">
                  Back to Home
                </Button>
                <Button to="/contact" variant="outline" size="sm">
                  Contact Us
                </Button>
              </div>
            </Card>
          )}
        </div>
      </section>
    </>
  );
}
