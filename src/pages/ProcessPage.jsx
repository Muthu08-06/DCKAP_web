import { pageOutlines } from '../data/placeholders.js';
import { PageShellView } from './PageShellView.jsx';

export default function ProcessPage() {
  return <PageShellView page={pageOutlines.process} />;
}
