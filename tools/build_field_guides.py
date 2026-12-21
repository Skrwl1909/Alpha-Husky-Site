#!/usr/bin/env python3
"""Render public Field Guide pages from the versioned manifest, without network or dependencies."""
import argparse
import html
import json
import re
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://alphahusky.win"
CATEGORIES = ("Getting Started", "Combat & Exploration", "Progression & Equipment", "Identity & Social", "Account & Settings")
TG = "https://t.me/Alpha_husky_bot/AlphaHuskyHub"
BROWSER = "https://app.alphahusky.win/"
e = html.escape


def to_path(url):
    return url.removeprefix(ORIGIN)


def strip_block(text, begin, end):
    return re.sub(re.escape(begin) + r"[\s\S]*?" + re.escape(end) + r"\n?", "", text)


def build(catalog):
    assert catalog["schema_version"] == 1 and len(catalog["guides"]) == 25, "Expected the 25-guide v1 catalog"
    guides = catalog["guides"]
    assert {g["category"] for g in guides} == set(CATEGORIES)
    ids = set()
    for g in guides:
        slug = g["id"]
        assert re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) and slug not in ids, slug
        assert g["url"] == f"{ORIGIN}/guides/{slug}"
        assert g["image_url"] == f"{ORIGIN}/guides/images/{slug}.webp"
        assert (ROOT / "guides" / "images" / f"{slug}.webp").read_bytes()[:4] == b"RIFF", slug
        assert isinstance(g["image_width"], int) and g["image_width"] > 0
        assert isinstance(g["image_height"], int) and g["image_height"] > 0
        assert 2 <= len(g["steps"]) <= 4 and all(isinstance(x, str) and x for x in g["steps"])
        assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", g["verified_on"])
        ids.add(slug)

    def frame(title, intro, url, image, main):
        desc = e(intro)
        return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#080d12">
<title>{e(title)} | Alpha Husky</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Alpha Husky">
<meta property="og:title" content="{e(title)} | Alpha Husky">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{e(url)}">
<meta property="og:image" content="{e(image)}">
<meta property="og:image:alt" content="{e(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)} | Alpha Husky">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{e(image)}">
<meta name="twitter:image:alt" content="{e(title)}">
<link rel="icon" href="/logo.png">
<link rel="stylesheet" href="/css/site.css">
<link rel="stylesheet" href="/css/field-guides.css">
<script src="/js/site.js" defer></script>
<script src="/js/field-guides.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="shell header-inner">
  <a class="brand" href="/" aria-label="Alpha Husky home"><img src="/logo.png" width="42" height="42" alt=""><span>ALPHA <b>HUSKY</b></span></a>
  <button class="menu-toggle" type="button" aria-label="Open menu" aria-controls="site-nav" aria-expanded="false"><span></span><span></span><span></span></button>
  <nav class="site-nav" id="site-nav" aria-label="Main navigation"><a href="/#game">The game</a><a href="/guides" aria-current="page">Game Guides</a><a href="/lore.html">Lore</a><a href="/android/">Android</a><a class="button button-small" href="/#play">Ways to play</a></nav>
</div></header>
<main class="shell guide-main" id="main">
{main}
</main>
<footer class="site-footer"><div class="shell footer-inner">
  <a class="brand" href="/" aria-label="Alpha Husky home"><img src="/logo.png" width="38" height="38" alt=""><span>ALPHA <b>HUSKY</b></span></a>
  <nav aria-label="Footer navigation"><a href="/guides">Game Guides</a><a href="/android/">Android</a><a href="/contact.html">Contact</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></nav>
  <p>Game first. History recorded honestly.</p>
</div></footer>
</body>
</html>
"""

    def play():
        return f'<a class="button button-small" href="{BROWSER}">Play in Browser</a> <a class="button button-small guide-alt" href="{TG}">Play on Telegram</a>'

    def lead(kicker, title, desc):
        return f'<header class="guide-lead"><p class="eyebrow">{e(kicker)}</p><h1>{e(title)}</h1><p>{e(desc)}</p></header>'

    def card(g):
        phrases = " ".join([g["title"], g["description"], g["category"], *g["keywords"], *g["aliases"], *g["route"]])
        return f'<li data-guide-item="{e(phrases)}"><a class="guide-card" href="{e(to_path(g["url"]))}"><strong>{e(g["title"])}</strong><span>{e(g["description"])}</span></a></li>'

    intro = "Find clear, illustrated instructions for starting out, exploring the world, upgrading gear and managing your Alpha Husky character."
    filters = "".join(f'<option value="{e(c)}">{e(c)}</option>' for c in CATEGORIES)
    index = lead("Alpha Husky / Field Guides", "Game Guides", intro)
    index += f"""<div class="guide-tools" id="guide-tools" hidden>
<label for="guide-search">Search guides <input type="search" id="guide-search" placeholder="Mailbox, skins, Relay Frontier…" autocomplete="off"></label>
<label for="guide-filter">Category <select id="guide-filter"><option value="">All categories</option>{filters}</select></label>
</div>
<p class="guide-count" id="guide-count" role="status">25 guides</p>
"""
    for n, category in enumerate(CATEGORIES, 1):
        contents = "".join(card(g) for g in guides if g["category"] == category)
        index += f'<section class="guide-category" data-guide-category="{e(category)}" aria-labelledby="category-{n}"><h2 id="category-{n}">{e(category)}</h2><ul class="guide-list">{contents}</ul></section>\n'
    index += f'<div class="guide-actions">{play()}</div>\n'

    generated = {ROOT / "guides" / "index.html": frame("Game Guides", intro, ORIGIN + "/guides", ORIGIN + "/assets/event/bloodmoon-social.jpg", index)}

    for g in guides:
        steps = "".join(f"<li>{e(step)}</li>" for step in g["steps"])
        path = e(to_path(g["image_url"]))
        route = e(" → ".join(g["route"]))
        title = e(g["title"])
        body = f"""<a class="text-link guide-crumb" href="/guides">← All game guides</a>
{lead(g["category"], g["title"], g["description"])}
<div class="guide-article">
  <div class="guide-text">
    <h2>What to do</h2>
    <ol>{steps}</ol>
    <p class="guide-route"><strong>In-game path:</strong> {route}</p>
    <p class="guide-meta">Last verified: <time datetime="{g['verified_on']}">{g['verified_on']}</time></p>
    <div class="guide-actions"><button type="button" class="button button-small guide-alt" data-guide-share hidden>Share guide</button></div>
    <p id="guide-share-feedback" class="guide-note" role="status"></p>
    <div class="guide-actions">{play()}</div>
  </div>
  <figure class="guide-figure">
    <a href="{path}" target="_blank" rel="noopener" aria-label="Open the full-size {title} image in a new tab">
      <img src="{path}" width="{g["image_width"]}" height="{g["image_height"]}" loading="lazy" decoding="async" alt="Alpha Husky mobile guide for {title}, with numbered callouts. The steps are listed on this page.">
    </a>
    <figcaption>Tap the card to open the full-size image. Test-account examples are marked on the cards.</figcaption>
  </figure>
</div>
"""
        generated[ROOT / "guides" / f"{g['id']}.html"] = frame(g["title"], g["description"], g["url"], g["image_url"], body)

    # The existing host serves these static files through its existing redirects file.
    rp = ROOT / "_redirects"
    rb, re_ = "# Field Guides begin", "# Field Guides end"
    base = strip_block(rp.read_text(), rb, re_).rstrip()
    specific = "\n".join(f"/guides/{g['id']}  /guides/{g['id']}.html  200" for g in guides)
    generated[rp] = f"{base}\n\n{rb}\n/guides  /guides/index.html  200\n{specific}\n{re_}\n"

    sp = ROOT / "sitemap.xml"
    sb, se = "  <!-- Field Guides begin -->", "  <!-- Field Guides end -->"
    baseline = strip_block(sp.read_text(), sb, se).rstrip()
    assert baseline.endswith("</urlset>")
    site = "\n".join(f"  <url><loc>{xml_escape(g['url'])}</loc><lastmod>{g['verified_on']}</lastmod></url>" for g in guides)
    generated[sp] = f"{baseline.removesuffix('</urlset>')}{sb}\n  <url><loc>{ORIGIN}/guides</loc></url>\n{site}\n{se}\n</urlset>\n"
    return generated


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--check", action="store_true")
    opts = cli.parse_args()
    catalog = json.loads((ROOT / "guides" / "manifest.json").read_text())
    generated = build(catalog)
    for path, data in generated.items():
        if opts.check:
            assert path.is_file() and path.read_text() == data, f"Out of date: {path.relative_to(ROOT)}"
        else:
            path.write_text(data, encoding="utf8")
    print(f"Field Guides: {len(catalog['guides'])} stable addresses, {len(generated)} up to date files.")
