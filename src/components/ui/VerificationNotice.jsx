import { placeholderLabels } from '../../data/placeholders.js';
import { siteConfig } from '../../data/siteConfig.js';
import {
  getStatusLabel,
  isPendingVerification,
  isVerified,
} from '../../utils/contentHelpers.js';
import { InfoIcon } from './Icons.jsx';
import './VerificationNotice.css';

/*
 * Public-facing placeholder notice only.
 * Never renders internal sourceNote or development metadata.
 */
export function VerificationNotice({ status, message, className = '' }) {
  if (!siteConfig.features.showVerificationBadges || isVerified(status)) {
    return null;
  }

  const publicText =
    message ||
    (isPendingVerification(status)
      ? placeholderLabels.pendingNotice
      : placeholderLabels.genericNotice);

  return (
    <aside className={`ui-notice ${className}`.trim()} aria-label="Content notice">
      <InfoIcon className="ui-notice__icon" size={18} />
      <p className="ui-notice__text">
        <span className="ui-notice__label">{getStatusLabel(status)}:</span>
        {publicText}
      </p>
    </aside>
  );
}
