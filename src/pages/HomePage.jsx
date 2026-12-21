import { pageShells } from '../data/placeholders.js';
import { PageShellView } from './PageShellView.jsx';

export default function HomePage() {
  return <PageShellView page={pageShells.home} />;
}
