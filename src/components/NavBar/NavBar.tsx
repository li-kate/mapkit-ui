import { type CSSProperties, type ReactNode } from 'react';
import './NavBar.css';

export interface NavBarLogo {
  src: string;
  alt: string;
  /** Optional link target; if provided, the logo is wrapped via `renderLink`. */
  href?: string;
}

export interface NavBarLink {
  label: string;
  to: string;
}

export interface NavBarProps {
  /** Left-aligned (primary) logo. */
  leftLogo: NavBarLogo;
  /** Optional right-aligned (secondary) logo. */
  rightLogo?: NavBarLogo;
  /** Center nav links; rendered via `renderLink`. Omit/empty for no links. */
  links?: NavBarLink[];
  /**
   * Renders a single navigable element. Apps supply this using their own
   * router (e.g. react-router's NavLink), keeping routing out of the package.
   * Receives the target, the children to render, and whether this element is a
   * nav link (for styling) vs the logo wrapper.
   */
  renderLink?: (args: { to: string; children: ReactNode; className?: string }) => ReactNode;
  /** Navbar background color (apps differ: white vs light gray). */
  backgroundColor?: string;
  /** Extra class name appended to the root `nav`. */
  className?: string;
}

/**
 * Shared top navigation bar: left logo / center links / optional right logo.
 *
 * The shell, logo sizing, link styling, and responsive behavior are shared.
 * Apps customize the logos, the links, and how links navigate (via
 * `renderLink`), so the package stays router-agnostic.
 */
const NavBar = ({
  leftLogo,
  rightLogo,
  links = [],
  renderLink,
  backgroundColor,
  className,
}: NavBarProps) => {
  const style: CSSProperties | undefined = backgroundColor ? { backgroundColor } : undefined;

  const logoImg = (logo: NavBarLogo) => (
    <img src={logo.src} alt={logo.alt} className="logo-image" />
  );

  const renderLogo = (logo: NavBarLogo, wrapperClassName: string) => {
    if (logo.href && renderLink) {
      return renderLink({ to: logo.href, children: logoImg(logo), className: wrapperClassName });
    }
    return <div className={wrapperClassName}>{logoImg(logo)}</div>;
  };

  return (
    <nav className={`navbar${className ? ` ${className}` : ''}`} style={style}>
      <div className="navbar-container">
        {renderLogo(leftLogo, 'navbar-logo')}

        {links.length > 0 && (
          <ul className="nav-menu">
            {links.map((link) => (
              <li className="nav-item" key={link.to}>
                {renderLink
                  ? renderLink({ to: link.to, children: link.label, className: 'nav-links' })
                  : (
                    <a href={link.to} className="nav-links">
                      {link.label}
                    </a>
                  )}
              </li>
            ))}
          </ul>
        )}

        {rightLogo && renderLogo(rightLogo, 'navbar-logo-right')}
      </div>
    </nav>
  );
};

export default NavBar;
