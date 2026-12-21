import { pageShells } from '../data/placeholders.js';
import { PageShellView } from './PageShellView.jsx';

export default function AboutPage() {
  return <PageShellView page={pageShells.about} />;
}
