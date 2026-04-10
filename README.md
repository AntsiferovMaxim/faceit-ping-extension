# FACEIT Ping

A Chrome and Firefox browser extension that measures and displays your ping to FACEIT matchmaking servers — embedded directly into the FACEIT sidebar and accessible via a popup.

## Screenshots

![Sidebar widget on FACEIT home](screenshots/sidebar-widget.png)

![Popup with all regions](screenshots/popup.png)

![Matchmaking page with sidebar](screenshots/matchmaking.png)

## Features

- **Real-time ping** to 6 EU FACEIT regions: Netherlands, UK, Germany, Sweden, France, Finland
- **Sidebar widget** — embedded into the FACEIT left navigation, shows flags and latency at a glance
- **Popup** — full overview of all regions with color-coded quality indicators
- **Auto-refresh** — measurements update every minute in the background
- **Color coding** — green (<50 ms), orange (50–100 ms), red (>100 ms)

## Install

### Chrome Web Store / Firefox AMO

> Coming soon.

### Manual (developer mode)

```bash
npm install
npm run build        # Chrome (MV3)
npm run build:firefox  # Firefox (MV2)
```

Load the `.output/chrome-mv3/` or `.output/firefox-mv2/` folder as an unpacked extension.

## Development

```bash
npm run dev          # Chrome with HMR
npm run dev:firefox  # Firefox with HMR
```

## How it works

The background service worker pings AWS S3 endpoints co-located with FACEIT datacenters once per minute using `HEAD` requests and stores the results in `browser.storage.local`. Both the popup and the content script sidebar widget read from storage — no repeated network calls from the page context.

| Region      | Ping target                          |
|-------------|--------------------------------------|
| Netherlands | s3.eu-west-1.amazonaws.com           |
| UK          | s3.eu-west-2.amazonaws.com           |
| Germany     | s3.eu-central-1.amazonaws.com        |
| Sweden      | s3.eu-north-1.amazonaws.com          |
| France      | s3.eu-west-3.amazonaws.com           |
| Finland     | s3.eu-north-1.amazonaws.com          |

## Privacy

This extension does not collect, store, or transmit any personal data. Ping measurements are performed locally on your device and stored only in your browser's local extension storage. No data is sent to any server other than the AWS S3 endpoints listed above (used solely as latency probes).

## License

MIT © [Antsyfierov Maksym](https://github.com/AntsiferovMaxim)
