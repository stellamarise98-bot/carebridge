import math
import re
from collections import Counter

from first_aid.models import Guide

STOP_WORDS = {
    "the", "and", "for", "how", "what", "who", "can", "does", "you", "your", "with",
    "that", "this", "are", "was", "has", "have", "from", "they", "them", "when",
    "should", "would", "could", "about", "into", "his", "her", "its", "not", "but",
}


def _tokens(text):
    words = re.findall(r"[a-z]+", text.lower())
    # Crude plural handling so "burns" matches "burn".
    words = [w[:-1] if len(w) > 3 and w.endswith("s") else w for w in words]
    return [w for w in words if len(w) > 2 and w not in STOP_WORDS]


def _documents():
    # Only PUBLISHED guides are searchable. One chunk per guide keeps the steps together.
    guides = Guide.objects.filter(status=Guide.Status.PUBLISHED).prefetch_related("steps")
    return [
        (g, _tokens(f"{g.title} {g.title} {g.overview} " + " ".join(s.text for s in g.steps.all())))
        for g in guides
    ]


def _cosine(a, b):
    dot = sum(v * b.get(t, 0) for t, v in a.items())
    norm_a = math.sqrt(sum(v * v for v in a.values()))
    norm_b = math.sqrt(sum(v * v for v in b.values()))
    return dot / (norm_a * norm_b) if norm_a and norm_b else 0.0


def search(question, top_k=3, min_score=0.1):
    docs = _documents()
    if not docs:
        return []

    n = len(docs)
    doc_freq = Counter(t for _, toks in docs for t in set(toks))
    idf = {t: math.log((1 + n) / (1 + df)) + 1 for t, df in doc_freq.items()}

    def vectorize(tokens):
        return {t: c * idf[t] for t, c in Counter(tokens).items() if t in idf}

    query_vec = vectorize(_tokens(question))
    scored = [(g, _cosine(query_vec, vectorize(toks))) for g, toks in docs]
    scored.sort(key=lambda x: x[1], reverse=True)
    # Below the threshold we return nothing instead of guessing.
    return [(g, s) for g, s in scored[:top_k] if s >= min_score]
    