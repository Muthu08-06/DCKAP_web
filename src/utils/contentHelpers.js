import { CONTENT_STATUS } from '../data/placeholders.js';

export function isVerified(status) {
  return status === CONTENT_STATUS.VERIFIED;
}

export function isPendingVerification(status) {
  return status === CONTENT_STATUS.PENDING;
}

export function isPlaceholder(status) {
  return status === CONTENT_STATUS.PLACEHOLDER;
}

export function getStatusLabel(status) {
  switch (status) {
    case CONTENT_STATUS.VERIFIED:
      return 'Verified';
    case CONTENT_STATUS.PENDING:
      return 'Pending Verification';
    case CONTENT_STATUS.PLACEHOLDER:
    default:
      return 'Placeholder';
  }
}
