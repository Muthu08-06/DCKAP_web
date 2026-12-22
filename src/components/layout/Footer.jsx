import { Link } from 'react-router';
import { footerNavigation, socialLinks } from '../../data/navigation.js';
import { siteConfig } from '../../data/siteConfig.js';
import { ExternalLink } from '../ui/ExternalLink.jsx';
import './Footer.css';

export function Footer() {
  const verifiedSocials = socialLinks.filter((item) => Boolean(item.href));
  const { address, email, phone } = siteConfig.contactInfo;

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link
              to="/about"
              className="footer__brand-badge"
              aria-label={`${siteConfig.siteName} — Main Page`}
            >
              <img
                src={siteConfig.logos.dckap.src}
                alt={siteConfig.logos.dckap.alt}
                width={siteConfig.logos.dckap.width}
                height={siteConfig.logos.dckap.height}
                className="footer__dckap-logo"
              />
              <span className="footer__brand-divider" aria-hidden="true" />
              <span className="footer__brand-label">
                {siteConfig.brandSubtitle}
              </span>
            </Link>
            <p className="footer__brand-intro">{siteConfig.oneLineIntro}</p>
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
            <h2 className="footer__heading">Contact &amp; Links</h2>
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
              {siteConfig.gctWebsiteUrl ? (
                <ExternalLink href={siteConfig.gctWebsiteUrl} className="footer__link">
                  GCT Coimbatore Website
                </ExternalLink>
              ) : (
                <p className="footer__meta-note">
                  Official GCT website and contact details will be linked once verified.
                </p>
              )}
              {verifiedSocials.length > 0 ? (
                <ul className="footer__list mt-2">
                  {verifiedSocials.map((item) => (
                    <li key={item.id}>
                      <ExternalLink href={item.href} className="footer__link">
                        {item.label}
                      </ExternalLink>
                    </li>
                  ))}
                </ul>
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
