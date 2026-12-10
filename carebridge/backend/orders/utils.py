import re


def normalize_phone(raw):
    """Turn 0712345678, +254712345678 or 254712345678 into 254712345678. Returns None if invalid."""
    digits = re.sub(r"[\s\-()]", "", str(raw or ""))
    if digits.startswith("+"):
        digits = digits[1:]
    if re.fullmatch(r"0[17]\d{8}", digits):
        digits = "254" + digits[1:]
    elif re.fullmatch(r"[17]\d{8}", digits):
        digits = "254" + digits
    return digits if re.fullmatch(r"254[17]\d{8}", digits) else None


def mask_phone(phone):
    return f"{phone[:5]}***{phone[-3:]}" if phone and len(phone) >= 9 else ""
