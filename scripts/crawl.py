"""Controlled HTML link crawl. Collapsed navigation links are included in the DOM."""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from time import sleep
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

BASE = "https://prium.github.io/falcon/v3.26.0/"
ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self, url):
        super().__init__()
        self.url = url
        self.links = set()
        self.dependencies = set()
        self.elements = set()
        self.headings = []
        self.heading = None

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "a" and attrs.get("href"):
            parts = urlsplit(urljoin(self.url, attrs["href"]))
            link = parts._replace(query="", fragment="").geturl()
            if link.startswith(BASE) and (parts.path.endswith(".html") or parts.path == urlsplit(BASE).path):
                self.links.add(BASE + "index.html" if link == BASE else link)
        if tag in {"script", "link"}:
            source = attrs.get("src") or attrs.get("href")
            if source:
                self.dependencies.add(urljoin(self.url, source))
        if tag in {"h1", "h2", "title"}:
            self.heading = ""
        if tag in {"dialog", "button", "select", "form", "table", "canvas", "input"}:
            self.elements.add(tag)

    def handle_data(self, data):
        if self.heading is not None:
            self.heading += data

    def handle_endtag(self, tag):
        if tag in {"h1", "h2", "title"} and self.heading is not None:
            if self.heading.strip():
                self.headings.append((tag, self.heading.strip()))
            self.heading = None

def fetch(url):
    path = url.removeprefix(BASE).removesuffix(".html")
    fields = path.split("/")
    record = dict(id=path, url=url, route=None, category=fields[0], subcategory="/".join(fields[1:-1]),
                  title=fields[-1].replace("-", " ").title(), description=None, components=[], dependencies=[],
                  interactions=[], captures=[], analysis="unavailable", implementation="pending",
                  tests="pending", visual=None, limitations=[])
    page = Page(url)
    try:
        sleep(.35)
        with urlopen(Request(url, headers={"User-Agent": "ModeloBanparaUIReference/0.1"}), timeout=9) as response:
            page.feed(response.read().decode("utf-8", "replace"))
        headings = [title for tag, title in page.headings if tag == "h1"]
        if headings:
            record["title"] = headings[0]
        record.update(analysis="html-analyzed", components=sorted(page.elements),
                      dependencies=sorted(page.dependencies), headings=page.headings)
    except (OSError, ValueError) as error:
        record["limitations"].append(str(error))
    return record, page.links

def main():
    pending = {BASE + "index.html"}
    found = {}
    target = ROOT / "reference-inventory.json"
    if "--retry" in sys.argv and target.exists():
        found = {row["url"]: row for row in json.loads(target.read_text()) if row["analysis"] != "unavailable"}
        pending = {row["url"] for row in json.loads(target.read_text()) if row["analysis"] == "unavailable"}
    with ThreadPoolExecutor(max_workers=5) as pool:
        while pending:
            batch = sorted(pending)[:20]
            pending.difference_update(batch)
            for record, links in pool.map(fetch, batch):
                found[record["url"]] = record
                pending.update(links.difference(found).difference(batch))
            target.write_text(json.dumps(sorted(found.values(), key=lambda row: row["id"]), ensure_ascii=False, indent=2))
            print(f"{len(found)} analisadas, {len(pending)} na fila", flush=True)

if __name__ == "__main__":
    main()
