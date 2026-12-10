from rest_framework import status
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .serializers import ContactSerializer


class ContactThrottle(AnonRateThrottle):
    scope = "contact"
    rate = "5/hour"   # at most 5 messages per hour per visitor


@api_view(["POST"])
@throttle_classes([ContactThrottle])
def send_message(request):
    if request.data.get("website"):
        # Bot filled the hidden field. Pretend success, save nothing.
        return Response({"ok": True}, status=status.HTTP_201_CREATED)
    serializer = ContactSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({"ok": True}, status=status.HTTP_201_CREATED)
