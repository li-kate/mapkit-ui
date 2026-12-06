# @li-kate/react-mapkit-ui

Shared base map and frontend components used by the Cool Routes and Haqathon
apps. Built with OpenLayers, React, and MUI.

## Consuming this package

Apps depend on a tagged git release so there is a single canonical source:

```jsonc
// package.json
{
  "dependencies": {
    "@li-kate/react-mapkit-ui": "git+https://github.com/li-kate/react-mapkit-ui.git#v0.1.0"
  }
}
```

On install, the package's `prepare` script builds `dist/` automatically, so a
git-based install is directly consumable.

Import the components and the accompanying stylesheet:

```ts
import { /* components */ } from '@li-kate/react-mapkit-ui';
import '@li-kate/react-mapkit-ui/styles.css';
```

Peer dependencies (React, OpenLayers, MUI, Emotion, react-icons,
ol-mapbox-style) are provided by the consuming app so only one copy runs.

## Development

Inside the monorepo, apps link this package through the npm workspace, so local
changes are picked up without republishing.

```bash
npm run build           # one-off library build into dist/
npm run dev             # rebuild on change (watch)
```

## Releasing

Bump the version, tag it, and push the tag to the standalone repo; apps then
point their dependency at the new tag. See the monorepo README for the full
release flow.
