from rest_framework.decorators import api_view
from rest_framework.response import Response
from .services import search, is_browse_request, catalog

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

    if is_browse_request(question):
        return Response({"emergency": False, "results": [], "catalog": catalog()})

    emergency = any(p in question.lower() for p in EMERGENCY_PHRASES)
    matches = search(question)
    if emergency:
        # In an emergency show the single best first-aid guide only.
        matches = [m for m in matches if m[0]["kind"] == "first-aid"][:1]

    results = [{
        "kind": d["kind"],
        "label": d["label"],
        "title": d["title"],
        "link": d["link"],
        "summary": d["summary"],
        "steps": d["steps"][:6],
        "reviewed_by": d["reviewed_by"],
        "score": round(score, 2),
    } for d, score in matches]

    return Response({"emergency": emergency, "results": results})
