import { Link } from 'react-router';
import { footerNavigation } from '../../data/navigation.js';
import { siteConfig } from '../../data/siteConfig.js';
import { ExternalLink } from '../ui/ExternalLink.jsx';
import './Footer.css';

export function Footer() {
  const { address, email, phone } = siteConfig.contactInfo;
  const linkedinUrl = siteConfig.linkedinUrl;

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link
              to="/"
              className="footer__brand-badge"
              aria-label={`${siteConfig.siteName} — Home`}
            >
              <img
                src={siteConfig.logos.dckap.src}
                alt={siteConfig.logos.dckap.alt}
                width={siteConfig.logos.dckap.width}
                height={siteConfig.logos.dckap.height}
                className="footer__dckap-logo"
              />
              <span className="footer__brand-label">INCUBATION CENTER</span>
            </Link>
          </div>

          {footerNavigation.map((group) => (
            <div key={group.heading}>
              <h2 className="footer__heading">{group.heading}</h2>
              <ul className="footer__list">
                {group.links.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="footer__link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="footer__heading">Contact</h2>
            <div className="footer__list">
              <p className="footer__meta">{address}</p>
              {email ? (
                <a href={`mailto:${email}`} className="footer__link">
                  {email}
                </a>
              ) : null}
              {phone ? (
                <a href={`tel:${phone}`} className="footer__link">
                  {phone}
                </a>
              ) : null}
              {linkedinUrl ? (
                <ExternalLink href={linkedinUrl} className="footer__link">
                  LinkedIn
                </ExternalLink>
              ) : null}
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.siteName}. All rights reserved.
          </p>
          <p>{siteConfig.institutionName}</p>
        </div>
      </div>
    </footer>
  );
}
