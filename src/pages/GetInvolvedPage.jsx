import { pageShells } from '../data/placeholders.js';
import { PageShellView } from './PageShellView.jsx';

export default function GetInvolvedPage() {
  return <PageShellView page={pageShells.getInvolved} />;
}
