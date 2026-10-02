import { NavLink } from 'react-router-dom';
import NavBar, { type NavBarProps } from './NavBar';

/**
 * A ready-made `renderLink` for `NavBar` backed by react-router's `NavLink`.
 *
 * Applies the shared `nav-links`/`navbar-logo` class plus react-router's
 * `active` class on the current route, matching the styling both apps expect.
 */
export const routerRenderLink: NonNullable<NavBarProps['renderLink']> = ({ to, children, className }) => (
  <NavLink
    to={to}
    className={({ isActive }) => [className, isActive ? 'active' : ''].filter(Boolean).join(' ')}
  >
    {children}
  </NavLink>
);

export type RouterNavBarProps = Omit<NavBarProps, 'renderLink'>;

/**
 * `NavBar` pre-wired with the react-router `renderLink`. Apps using
 * react-router can render this directly and only supply logos/links.
 */
export const RouterNavBar = (props: RouterNavBarProps) => (
  <NavBar {...props} renderLink={routerRenderLink} />
);
