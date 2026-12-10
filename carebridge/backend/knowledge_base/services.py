import math
import re
from collections import Counter

from first_aid.models import Guide
from preparedness.models import Scenario
from care_content.models import Article

STOP_WORDS = {
    "the", "and", "for", "how", "what", "who", "can", "does", "you", "your", "with",
    "that", "this", "are", "was", "has", "have", "from", "they", "them", "when",
    "should", "would", "could", "about", "into", "his", "her", "its", "not", "but",
    "someone", "something", "person", "help", "need", "what", "do", "to", "is", "my",
    "tell", "show", "give", "please", "info", "information",
}

# Everyday phrases people type -> the word used in guide titles.
# Add more here when you notice a question that finds nothing (Kiswahili words work too).
ALIASES = [
    ("passed out", "faint"), ("pass out", "faint"), ("passing out", "faint"),
    ("blacked out", "faint"), ("black out", "faint"), ("collapsed", "faint"),
    ("dizzy", "faint"), ("light headed", "faint"), ("lightheaded", "faint"),
    ("cannot breathe", "choking breathing"), ("can't breathe", "choking breathing"),
    ("not breathing", "breathing cpr"), ("heart stopped", "cpr"),
    ("swallowed", "choking poison"), ("cut", "wound bleeding"),
    ("fracture", "broken bone"), ("sprain", "injury"),
    ("old people", "elderly"), ("old person", "elderly"), ("grandmother", "elderly"),
    ("grandfather", "elderly"), ("wheelchair", "disability mobility"),
    ("deaf", "hearing sign"), ("blind", "visual disability"),
    ("newborn", "baby newborn"), ("pregnant", "pregnancy"),
    ("moto", "fire burn"), ("mafuriko", "flood"), ("mtoto", "child baby"),
]

# Phrases that mean "show me what you have" instead of a specific question.
BROWSE_PHRASES = (
    "what topics", "list all", "all guides", "all articles", "what do you have",
    "what can you", "show all", "all topics", "what is available",
)


def _stem(word):
    """Crude stemming so 'fainted', 'fainting' and 'faints' all become 'faint'."""
    for suffix in ("ingly", "edly", "ing", "ed", "es", "s"):
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            word = word[: -len(suffix)]
            break
    if word.endswith("e") and len(word) > 3:
        word = word[:-1]
    return word


def _tokens(text):
    text = text.lower().replace("’", "'")
    for phrase, replacement in ALIASES:
        if phrase in text:
            text = text.replace(phrase, f" {replacement} ")
    words = re.findall(r"[a-z]+", text)
    return [_stem(w) for w in words if len(w) > 2 and w not in STOP_WORDS]


def _short(text, sentences=2, limit=260):
    """Extractive summary: the first couple of sentences, kept short."""
    parts = re.split(r"(?<=[.!?])\s+", (text or "").strip())
    out = " ".join(parts[:sentences])
    if len(out) > limit:
        out = out[:limit].rsplit(" ", 1)[0] + "…"
    return out


def _documents():
    """Every PUBLISHED guide, preparedness guide and article becomes one searchable document."""
    docs = []

    guides = Guide.objects.filter(status=Guide.Status.PUBLISHED).select_related("category").prefetch_related("steps")
    for g in guides:
        steps = [s.text for s in g.steps.all()]
        docs.append({
            "kind": "first-aid", "label": "First aid", "title": g.title,
            "link": f"/first-aid/{g.slug}", "summary": _short(g.overview), "steps": steps,
            "reviewed_by": g.reviewed_by,
            "text": f"{g.title} {g.title} {g.category.name} {g.overview} " + " ".join(steps),
        })

    scenarios = Scenario.objects.filter(status=Scenario.Status.PUBLISHED).prefetch_related("steps")
    for s in scenarios:
        all_steps = list(s.steps.all())
        during = [x.text for x in all_steps if x.phase == "during"]
        docs.append({
            "kind": "preparedness", "label": "Preparedness", "title": s.title,
            "link": f"/preparedness/{s.slug}", "summary": _short(s.overview),
            "steps": during or [x.text for x in all_steps][:4],
            "reviewed_by": s.reviewed_by,
            "text": f"{s.title} {s.title} {s.overview} " + " ".join(x.text for x in all_steps),
        })

    articles = Article.objects.filter(status=Article.Status.PUBLISHED)
    for a in articles:
        points = [l.strip() for l in a.key_points.splitlines() if l.strip()]
        docs.append({
            "kind": "article", "label": a.get_section_display(), "title": a.title,
            "link": f"/learn/{a.slug}", "summary": a.summary or _short(a.body), "steps": points,
            "reviewed_by": a.reviewed_by,
            "text": f"{a.title} {a.title} {a.summary} {a.body} {a.key_points}",
        })

    for d in docs:
        d["tokens"] = _tokens(d.pop("text"))
    return docs


def _cosine(a, b):
    dot = sum(v * b.get(t, 0) for t, v in a.items())
    norm_a = math.sqrt(sum(v * v for v in a.values()))
    norm_b = math.sqrt(sum(v * v for v in b.values()))
    return dot / (norm_a * norm_b) if norm_a and norm_b else 0.0


def search(question, top_k=3, min_score=0.05):
    docs = _documents()
    if not docs:
        return []

    n = len(docs)
    doc_freq = Counter(t for d in docs for t in set(d["tokens"]))
    idf = {t: math.log((1 + n) / (1 + df)) + 1 for t, df in doc_freq.items()}

    def vectorize(tokens):
        return {t: c * idf[t] for t, c in Counter(tokens).items() if t in idf}

    query_vec = vectorize(_tokens(question))
    scored = sorted(((d, _cosine(query_vec, vectorize(d["tokens"]))) for d in docs),
                    key=lambda x: x[1], reverse=True)
    best = scored[0][1]
    # Below the threshold we return nothing instead of guessing. Weak extra matches are dropped.
    return [(d, s) for d, s in scored[:top_k] if s >= min_score and s >= 0.4 * best]


def is_browse_request(question):
    q = question.lower()
    return any(p in q for p in BROWSE_PHRASES)


def catalog(per_group=8):
    """A tidy list of everything published, grouped by type."""
    groups = {}
    for d in _documents():
        groups.setdefault(d["label"], []).append({"title": d["title"], "link": d["link"]})
    return {label: items[:per_group] for label, items in groups.items()}
