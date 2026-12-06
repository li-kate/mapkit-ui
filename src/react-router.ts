// Opt-in react-router adapter for NavBar.
//
// Imported via the `@li-kate/react-mapkit-ui/react-router` subpath so the core
// package stays router-agnostic. Requires `react-router-dom` (declared as an
// optional peer dependency) to be installed in the consuming app.
export { routerRenderLink, RouterNavBar } from './components/NavBar/routerAdapter';
export type { RouterNavBarProps } from './components/NavBar/routerAdapter';
