# MMM-Archaeology

A [MagicMirror²](https://magicmirror.builders/) module by TouaregWarrior showcasing archaeological finds from Britain. 

Discover the history beneath your feet with MMM-Archaeology. Explore archaeological finds from across the UK, including ancient coins, jewellery, pottery and tools, with genuine photographs, historical periods and discovery locations tailored to your local area.

## Example

![MMM-Archaeology example](MMM-Archaeo logy.png)

The detailed view shows a rotating artefact, period, date, material, discovery region and description, with an optional image.

## Features

- 14,809 additional offline UK Bronze Age records from the National Bronze Age Implement Index (11,163) and Portable Antiquities Scheme (3,646), plus the curated multi-period catalogue.
- Optional locally cached Wikimedia images and exact PAS photograph matching; optional image-free display and configurable rotation.
- Approximate local radius filtering, varied object types and a live search/image progress footer.
- Left-aligned header with refresh time and page counter.

## Requirements

MagicMirror², Node.js 20+. No extra npm dependencies or API key. Internet access is optional for images.

## Installation

Clone the repository into your MagicMirror modules directory:

```sh
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-Archaeology.git
```

## Updating

Pull the latest version from GitHub:

```sh
cd ~/MagicMirror/modules/MMM-Archaeology
git pull
```

Restart MagicMirror (for PM2: `pm2 restart MagicMirror`).

## Configuration

```js
{
  module: "MMM-Archaeology",
  position: "top_right",
  config: {
    header: "Archaeology",
    latitude: 53.5228,
    longitude: -1.1285,
    locationName: "Doncaster",
    searchRadiusKm: 55,
    maxRecords: 55,
    width: "450px"
  }
},
```

The example uses approximate Doncaster city-centre coordinates. Replace them with your preferred search centre: right-click a location in Google Maps and copy its latitude and longitude.

## Configuration Options

| Option | Default | Description |
|---|---|---|
| `nationalCatalogue` | `true` | Include offline national Bronze Age archives |
| `liveSearch` | `true` | Query Wikidata for nearby archaeological artefacts and finds |
| `latitude` | `53.5228` | Search centre latitude |
| `longitude` | `-1.1285` | Search centre longitude |
| `locationName` | `"Doncaster"` | Display label |
| `searchRadiusKm` | `55` | Maximum approximate distance in km |
| `maxRecords` | `55` | Maximum matching records; nearby named finds plus varied nearby archive objects |
| `showDistance` | `true` | Show approximate distance |
| `width` | `"400px"` | Module width |
| `header` | `"Archaeology"` | Header text |
| `fontSize` | `"14px"` | Body font size |
| `lineHeight` | `1.25` | Line spacing |
| `minContentHeight` | `"145px"` | Minimum body height including the status footer; longer records expand naturally |
| `rotationInterval` | `10000` | Rotation in milliseconds |
| `updateInterval` | `86400000` | Refresh interval in milliseconds |
| `showUpdateTime` | `true` | Show last refresh time |
| `showPageCounter` | `true` | Show page counter |
| `showLocation` | `true` | Show discovery region |
| `showImage` | `true` | Retrieve optional artefact photographs |
| `showDescription` | `true` | Show description |
| `showMaterial` | `true` | Show material |
| `showType` | `true` | Show object type |
| `useColour` | `true` | Colour images rather than grayscale |
| `randomise` | `true` | Shuffle catalogue |

## Image and status options

| Option | Default | Description |
|---|---|---|
| `preferImages` | `false` | Prefer candidates with photographs during selection and prioritise available images; disable randomise for initial image ordering. |
| `requireImages` | `false` | Display only finds with locally resolved images. Sparse areas may show no records. |
| `debug` | `false` | Log successful image downloads and rendering. |
| `imageRequestDelay` | `2000` | Minimum milliseconds between metadata requests. |
| `imageMaxRetries` | `3` | Retries after transient failures (maximum 5). |
| `imageCacheDays` | `30` | Days to reuse successful images and confirmed no-match results. |
| `imageRequestTimeout` | `20000` | Metadata request timeout in milliseconds. |
| `showStatus` | `true` | Display background update status. |
| `showStatusProgress` | `true` | Show progress bar during image processing. |
| `hideStatusWhenReady` | `false` | Hide final image count when processing finishes. |

Keep `image-cache/` and `archaeology-cache.json` when updating. Temporary image lookup errors are not cached as missing images. Images are added progressively while finds rotate. A resolved image count represents cached photographs, not browser render success; Set `debug: true` to log successful downloads and renders; rendering failures are always logged.

PAS image matching uses exact Commons filename candidates constructed from the public export, with the PAS FindID confirmed in the resolved filename. No full-text search or generic substitute is used for imported records. A small set of prevalidated exact PAS filenames gets priority where geographically relevant. The BAI source images are catalogue cards, not object photographs, so BAI records are text-only. A photo may not exist for every record. Required data and photo credits share the compact plain-text footer; the image credit is shown only when the photograph loads. The module is a passive display with no clickable links. Original source and licence URLs remain in the underlying records and image cache.

## Data Sources

See [DATA_SOURCES.md](DATA_SOURCES.md) for sources, licences, limitations and adaptation details. The bundled national catalogue contains a published Bronze Age snapshot, not the entire current PAS database. The named catalogue remains multi-period and optional Wikidata search adds other records. Selection reserves space for named finds where available; the national records fill remaining space, with varied object types. Coverage varies by region and sparse areas may return fewer than `maxRecords`. Coordinates and distances are approximate. For Wikidata and named finds with missing periods or generic object types, explicit wording in the find name or opening description can supply a more useful label. Uncertain periods remain blank; specific source fields take precedence.

## Support

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

## License

[MIT](LICENSE) (module code).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

