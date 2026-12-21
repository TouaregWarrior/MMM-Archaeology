"""Build compact, locality-level catalogue from the published MicroPasts CSVs.

Usage: python3 scripts/build_catalogue.py pas.csv bai.csv
Raw findspot fields, source card photographs and personal fields are not exported.
"""
import csv, json, math, re, sys
from pathlib import Path

def clean(value):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]*>', ' ', value or '')).strip()

def cap(value):
    value = clean(value)
    return value[:1].upper() + value[1:]

def region(row, fields):
    parts = []
    for field in fields:
        val = clean(row.get(field))
        if val and val.lower() not in ('unknown', 'not known', 'unspecified', 'n/a', 'none') and val.lower() not in [p.lower() for p in parts]:
            parts.append(val)
    return ', '.join(parts)

def coords(row):
    try:
        lat, lon = float(row['fourFigureLat']), float(row['fourFigureLon'])
        if 49.8 <= lat <= 60.95 and -8.5 <= lon <= 2.1:
            # Approximate public locality only, never expose the source grid reference.
            return round(round(lat / .02) * .02, 2), round(round(lon / .02) * .02, 2)
    except (ValueError, TypeError):
        pass

def year(value):
    try:
        n = int(value)
        if -10000 <= n <= 2100 and n:
            return n
    except (ValueError, TypeError):
        pass

def historic_date(row):
    a, b = year(row.get('fromdate')), year(row.get('todate'))
    if not a and not b: return ''
    y = lambda n: f'{abs(n)} {"BC" if n < 0 else "AD"}'
    if not a or not b or a == b: return y(a or b)
    a, b = sorted((a,b))
    return f'{abs(a)}–{abs(b)} {"BC" if a < 0 else "AD"}' if (a<0)==(b<0) else f'{y(a)}–{y(b)}'

def dimensions(row):
    parts = []
    for key, unit in [('length','mm'), ('width','mm'), ('edge','mm'), ('height','mm'), ('diameter','mm'), ('thickness','mm'), ('weight','g')]:
        v = clean(row.get(key))
        if re.fullmatch(r'\d+(?:\.\d+)?', v) and 0 < float(v) < 1000000:
            parts.append(f'{key.capitalize()}: {v} {unit}')
    return '; '.join(parts[:4])

def description(row, provider):
    if provider == 'pas':
        # Keep only object-description sentences, not discovery or ownership details.
        sentences = re.split(r'(?<=[.!?])\s+', clean(row.get('description')))
        safe = [s for s in sentences[:2] if 15 <= len(s) <= 260 and not re.search(r'\b(found|finder|findspot|discovered|address|owner|farmer|field|grid|postcode|contact|reported|email|phone)\b|\b[A-Z]{2}\s*\d{4,}\b|@', s, re.I)]
        if safe: return ' '.join(safe)[:330]
    items = []
    if provider == 'bai':
        for k in ('classification','completeness','composition'):
            v = clean(row.get(k))
            if v and len(v) <= 65 and re.fullmatch(r'[\w\s,./()\-]+',v):
                items.append(f'{k.capitalize()}: {v}')
    d = dimensions(row)
    if d: items.append(d)
    return '. '.join(items) + ('.' if items else '') or 'Recorded in the Bronze Age finds catalogue.'

def candidates(row, id):
    names = []
    for k in ('filename','imageLabel'):
        name = clean(row.get(k))
        if not re.fullmatch(r'[^/\\|:#?<>@]{1,140}\.(?:jpg|jpeg|png|webp)', name, re.I): continue
        stem, ext = name.rsplit('.',1)
        value = f'{stem[:1].upper() + stem[1:]} (FindID {id}).{ext.lower()}'
        if value not in names: names.append(value)
    return names

def include_bai(row):
    country = clean(row.get('country')).lower()
    if country in ('england','wales','scotland','northern ireland'): return True
    return country == 'ireland' and bool(re.fullmatch(r'(?:county\s+|co\.?\s+)?(?:antrim|armagh|down|fermanagh|londonderry|derry|tyrone|belfast)', clean(row.get('county')), re.I))

def build(pas, bai):
    out = {}
    for provider, file in [('pas',pas),('bai',bai)]:
        with open(file, encoding='utf-8-sig', newline='') as f:
            for r in csv.DictReader(f):
                if provider=='bai' and not include_bai(r): continue
                if provider=='pas' and not clean(r.get('regionName')): continue
                xy = coords(r); name = cap(r.get('objectType')); pid = clean(r.get('PASID' if provider=='pas' else 'objectID'))
                if not xy or not name or not pid or name.lower() in ('unknown','unidentified object','unidentified','not known','miscellaneous'): continue
                place = region(r, ('parish','county','regionName') if provider=='pas' else ('parish','county','country'))
                if not place: continue
                key = f'{provider}:{pid}'
                if key in out: continue
                entry = dict(id=key, provider=provider, name=f'Bronze Age {name.lower()}', period='Bronze Age', region=place, type=name, description=description(r,provider), lat=xy[0], lon=xy[1], locationApproximate=True, source='Portable Antiquities Scheme / MicroPasts' if provider=='pas' else 'Bronze Age Implement Index / MicroPasts', sourceUrl='https://bronze-age-index.micropasts.org/', dataCredit='PAS / MicroPasts' if provider=='pas' else 'BAI / MicroPasts', dataLicense='CC BY 4.0')
                mat = cap(r.get('materialTerm' if provider=='pas' else 'composition'))
                if mat and len(mat)<=80: entry['material']=mat
                date = historic_date(r) if provider=='pas' else ''
                if date: entry['date']=date
                if provider=='pas':
                    names=candidates(r,pid)
                    if names: entry['pasImageFiles']=names
                out[key]=entry
    return list(out.values())

if __name__=='__main__':
    records=build(*sys.argv[1:3])
    output=Path(__file__).resolve().parent.parent/'national-finds.json'
    output.write_text(json.dumps(records, ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    from collections import Counter
    print(f'{len(records)} records:',dict(Counter(r['provider'] for r in records)))
