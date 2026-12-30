from decimal import ROUND_HALF_UP, Decimal

from app.schemas import OKI_TAX_OUTPUT


def round_pln(value):
    return Decimal(str(value)).quantize(Decimal(1), rounding=ROUND_HALF_UP)


def calculate_tax(savings_value, investments_value, no_oki_value):

    if savings_value < 0 or investments_value < 0 or no_oki_value < 0:
        raise ValueError("Wartości nie mogą być ujemne")

    SAVINGS_LIMIT = Decimal(25000)
    INVESTMENTS_LIMIT = Decimal(100000)
    TAX_RATE_2027 = Decimal("0.0085")

    excess_savings = 0
    excess_investments = 0

    if savings_value > SAVINGS_LIMIT:
        excess_savings = savings_value - SAVINGS_LIMIT

    if investments_value > INVESTMENTS_LIMIT - min(savings_value, SAVINGS_LIMIT):
        excess_investments = (
            investments_value - INVESTMENTS_LIMIT + min(savings_value, SAVINGS_LIMIT)
        )

    total_value = savings_value + investments_value + no_oki_value

    base = round_pln(excess_investments + excess_savings + no_oki_value)

    tax = round_pln(base * TAX_RATE_2027)

    return OKI_TAX_OUTPUT(tax=int(tax), total_value=total_value, base=int(base))
