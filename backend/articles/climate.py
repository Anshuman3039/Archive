import html
import re
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from django.core.cache import cache

CLIMATE_FEEDS = [
    {
        'source': 'BBC News',
        'url': 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
    },
    {
        'source': 'The New York Times',
        'url': 'https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml',
    },
]

CACHE_KEY = 'climate_rss_feed_v1'
CACHE_TTL_SECONDS = 900  # 15 minutes


def _clean_text(raw):
    if not raw:
        return ''
    unescaped = html.unescape(raw)
    stripped = re.sub(r'<[^>]+>', ' ', unescaped)
    return ' '.join(stripped.split())


def _parse_pub_date(raw_date):
    if not raw_date:
        return ''
    try:
        dt = parsedate_to_datetime(raw_date.strip())
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat()
    except Exception:
        return ''


def _is_http_url(url):
    return bool(url and re.match(r'^https?://', url.strip(), re.IGNORECASE))


def _extract_image(item):
    for elem in item.iter():
        tag = elem.tag.lower()
        if tag.endswith('thumbnail') or tag.endswith('content') or tag.endswith('enclosure'):
            url = (elem.attrib.get('url') or '').strip()
            media_type = (elem.attrib.get('type') or '').lower()
            if _is_http_url(url) and (not media_type or media_type.startswith('image/') or tag.endswith('thumbnail')):
                return url
    return ''


def parse_rss_xml(xml_bytes, source_name):
    root = ET.fromstring(xml_bytes)
    items = []
    for item in root.findall('.//item'):
        title = _clean_text(item.findtext('title'))
        link = (item.findtext('link') or '').strip()
        summary = _clean_text(item.findtext('description'))
        pub_date = _parse_pub_date(item.findtext('pubDate'))
        image_url = _extract_image(item)
        if title and _is_http_url(link):
            items.append({
                'title': title,
                'summary': summary,
                'link': link,
                'source': source_name,
                'published_at': pub_date,
                'image_url': image_url,
            })
    return items


def fetch_climate_news():
    cached = cache.get(CACHE_KEY)
    if cached is not None:
        return cached

    combined = []
    for feed in CLIMATE_FEEDS:
        try:
            req = urllib.request.Request(
                feed['url'],
                headers={'User-Agent': 'ArchiveEditorialBot/1.0 (+https://github.com/Anshuman3039/Archive)'},
            )
            with urllib.request.urlopen(req, timeout=6) as resp:
                xml_bytes = resp.read()
            combined.extend(parse_rss_xml(xml_bytes, feed['source']))
        except Exception:
            continue

    combined.sort(
        key=lambda x: x.get('published_at') or datetime.min.replace(tzinfo=timezone.utc).isoformat(),
        reverse=True,
    )
    if combined:
        cache.set(CACHE_KEY, combined, CACHE_TTL_SECONDS)
    return combined
