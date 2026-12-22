import { PageHeader } from '../components/layout/PageHeader.jsx';
import { Card } from '../components/ui/Card.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

/*
 * Clean semantic page outline view without development-only labels.
 * Individual phases replace these outlines with full designed sections.
 */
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
        <div className="container">
          {children || (
            <div className="grid-responsive grid-responsive--2">
              {page.sections.map((section) => (
                <Card key={section.heading} variant="subtle" className="stack">
                  <h3>{section.heading}</h3>
                  <p>{section.detail}</p>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
