import { Link } from 'react-router';
import { footerNavigation, socialLinks } from '../../data/navigation.js';
import { siteConfig } from '../../data/siteConfig.js';
import { ExternalLink } from '../ui/ExternalLink.jsx';
import './Footer.css';

export function Footer() {
  const verifiedSocials = socialLinks.filter((item) => Boolean(item.href));

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <p className="footer__brand-title">{siteConfig.siteName}</p>
            <p className="footer__brand-subtitle">
              {siteConfig.institutionName}
            </p>
            {verifiedSocials.length > 0 ? (
              <ul className="footer__list mt-4">
                {verifiedSocials.map((item) => (
                  <li key={item.id}>
                    <ExternalLink href={item.href} className="footer__link">
                      {item.label}
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="footer__social-note mt-4">
                Official social media links will be added once verified.
              </p>
            )}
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
        </div>

        <div className="footer__bottom">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.siteName}.
          </p>
          <p>Placeholder build — official content pending confirmation.</p>
        </div>
      </div>
    </footer>
  );
}
