from rest_framework.decorators import api_view
from rest_framework.response import Response
from .services import search

# Rule-based check. Do NOT rely only on an AI model for this.
EMERGENCY_PHRASES = [
    "not breathing", "can't breathe", "cannot breathe", "unconscious", "unresponsive",
    "severe bleeding", "bleeding heavily", "choking", "chest pain", "seizure",
    "overdose", "poisoned", "stroke", "anaphylaxis",
]


@api_view(["POST"])
def chat(request):
    question = (request.data.get("message") or "").strip()[:500]
    if not question:
        return Response({"error": "Please type a question."}, status=400)

    emergency = any(p in question.lower() for p in EMERGENCY_PHRASES)
    results = search(question)
    if emergency:
        results = results[:1]

    guides = [{
        "title": g.title,
        "slug": g.slug,
        "overview": g.overview,
        "steps": [s.text for s in g.steps.all()],
        "reviewed_by": g.reviewed_by,
        "score": round(score, 2),
    } for g, score in results]

    return Response({"emergency": emergency, "guides": guides})
