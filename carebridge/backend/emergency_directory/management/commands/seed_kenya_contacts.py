from django.core.management.base import BaseCommand
from emergency_directory.models import Contact

# These numbers were found on several public Kenyan sources. They are added as NOT VERIFIED.
# Check each one yourself (official website or a test call), then tick "Verified" in the admin.
CONTACTS = [
    ("National emergency number (police, ambulance, fire)", "national", "999",
     "National emergency number."),
    ("National emergency number (alternative)", "national", "112",
     "Alternative national emergency number."),
    ("Kenya Red Cross Society", "ambulance", "1199",
     "Toll-free line listed on the Kenya Red Cross website for emergencies and ambulance support."),
    ("National gender-based violence helpline", "gbv", "1195",
     "Toll-free national helpline for survivors of gender-based violence."),
    ("Childline Kenya", "child", "116",
     "Toll-free national child helpline for reporting abuse or getting help for a child."),
    ("NACADA helpline", "other", "1192",
     "Toll-free helpline for alcohol and drug abuse support."),
]


class Command(BaseCommand):
    help = "Adds Kenyan emergency contacts as UNVERIFIED entries (verify them in the admin)."

    def handle(self, *args, **options):
        added = 0
        for name, category, phone, description in CONTACTS:
            _, created = Contact.objects.get_or_create(
                name=name, phone=phone,
                defaults={"category": category, "description": description, "verified": False},
            )
            added += created
        self.stdout.write(self.style.SUCCESS(f"Added {added} contact(s). Now verify them in the admin."))
