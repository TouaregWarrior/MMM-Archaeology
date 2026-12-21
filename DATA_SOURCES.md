# Data sources and credits

## Bundled national records

**The National Bronze Age Implement Index (BAI)**, digitised by MicroPasts (a partnership between University College London and the British Museum; funded by AHRC), and the **Portable Antiquities Scheme (PAS)** public Bronze Age extract, published by MicroPasts.

- Project and attribution: https://bronze-age-index.micropasts.org/
- Original BAI CSV: https://bronze-age-index.micropasts.org/data/bai.csv
- Original PAS CSV: https://bronze-age-index.micropasts.org/data/pas.csv
- Licence: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) (CC BY 4.0).
- Snapshot retrieved 21 December 2026; the underlying project dates to 2022, so this is not a current inventory or a direct PAS API.
- Adaptations: UK geographic and record-quality filtering; separate provider IDs; locality-level coordinates rounded to 0.02 degrees; selected/shortened object descriptions, material and measurements; reconstructed candidate Commons filenames for PAS photographs. A small `verified-pas-photos.json` index contains exact filenames confirmed against live Commons metadata on 21 December 2026; availability is checked at runtime. Personal metadata, grid references and BAI transcription-card photographs are excluded. Locations are approximate and the source datasets may contain errors. The same historical find may appear independently in both archives without a common identifier.

Data attribution is retained in each displayed imported record, including when no image is present. The national catalogue is licensed separately from the MIT-licensed module code.

## Other sources

- The original curated catalogue (`finds.json`) retains its original source information.
- [Wikidata](https://www.wikidata.org/) (CC0 structured data) supplies optional live geographic results.
- Wikimedia Commons and Wikipedia supply optional images, with the original individual image licence and attribution shown when the image is rendered. Exact PAS filenames must resolve to the same PAS FindID; BAI scans are not presented as artefact photographs. Existing named article photographs may be representative of the article subject, not photographs of the exact excavated item.

The MagicMirror display uses non-interactive plain-text credits. Original record references and photograph source and licence URLs are retained in the catalogue and image cache.
