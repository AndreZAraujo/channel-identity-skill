"""Check channel-name candidates before showing them to the user.

    python check_names.py names.txt results.json

names.txt has one candidate per line. For each name it checks:
  - YouTube handle: does https://www.youtube.com/@NameWithoutSpaces exist? (HTTP 200 = taken)
  - YouTube channel search: channels whose title contains the name
  - .com domain: is it registered? (Verisign RDAP; 404 = available)

It prints a table and writes the details to results.json. Only shortlist names that
pass all three, then run a web search on the finalists (newsletters, podcasts, brands)
and say on which date you checked. A free handle can be taken at any moment, and this
is not a trademark search (USPTO / your market's registry).
Standard library only. Be gentle: it makes 3 requests per name.
"""
import concurrent.futures as cf
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'}
CHANNEL_FILTER = 'EgIQAg=='  # YouTube search filter: type = channel


def get(url):
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20)
        return r.status, r.read().decode('utf-8', 'ignore')
    except urllib.error.HTTPError as e:
        return e.code, ''
    except Exception as e:  # network error
        return -1, str(e)


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def search_channels(name):
    _, html = get('https://www.youtube.com/results?' + urllib.parse.urlencode({'search_query': name, 'sp': CHANNEL_FILTER}))
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', html)
    if not m:
        return None  # layout changed or blocked: treat as "unknown", not "free"
    found = []

    def walk(o):
        if isinstance(o, dict):
            if 'channelRenderer' in o:
                c = o['channelRenderer']
                found.append({'title': c.get('title', {}).get('simpleText', ''),
                              'handle_or_subs': (c.get('subscriberCountText') or {}).get('simpleText', ''),
                              'subs': (c.get('videoCountText') or {}).get('simpleText', '')})
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(json.loads(m.group(1)))
    return found


def check(name):
    handle = re.sub(r'[^A-Za-z0-9]', '', name.title())
    h_status, _ = get(f'https://www.youtube.com/@{handle}')
    chans = search_channels(name)
    similar = None if chans is None else [c for c in chans if norm(name) in norm(c['title'])]
    d_status, _ = get(f'https://rdap.verisign.com/com/v1/domain/{norm(name)}.com')
    ok = h_status == 404 and similar == [] and d_status == 404
    return {'name': name, 'handle': '@' + handle, 'handle_status': h_status, 'similar_channels': similar,
            'domain': norm(name) + '.com', 'domain_status': d_status, 'passes': ok}


def main(src, out):
    names = [l.strip() for l in open(src, encoding='utf-8') if l.strip() and not l.startswith('#')]
    with cf.ThreadPoolExecutor(4) as ex:
        results = list(ex.map(check, names))
    json.dump(results, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    label = {200: 'taken', 404: 'free'}
    for r in results:
        sim = r['similar_channels']
        sim_txt = 'unknown' if sim is None else (', '.join(c['title'] for c in sim[:3]) or '-')
        line = (f"{'PASS' if r['passes'] else '    '}  {r['name']:<26} {r['handle']:<24} {label.get(r['handle_status'], r['handle_status'])!s:<6}"
                f" {r['domain']:<26} {label.get(r['domain_status'], r['domain_status'])!s:<6} similar: {sim_txt}")
        print(line.encode('ascii', 'replace').decode())


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
