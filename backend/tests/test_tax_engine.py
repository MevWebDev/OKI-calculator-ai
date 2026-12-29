import pytest
from pytest import approx

from app.tax_engine import calculate_tax


@pytest.mark.parametrize(
    "savings_value,investments_value,no_oki_value,expected",
    [
        (0, 0, 0, 0),
        (25000, 0, 0, 0),
        (25000, 75000, 0, 0),
        (25000, 77000, 0, 17),
        (0, 100000, 0, 0),
        (0, 110000, 0, 85),
        (26000, 0, 0, 9),
        (40000, 60000, 0, 128),
        (40000, 70000, 0, 128),
        (40000, 80000, 0, 170),
        (10000, 95000, 0, 43),
        (26000, 76000, 0, 17),
        (0, 0, 100000, 850),
        (25000, 75000, 10000, 85),
        (25000, 85000, 10000, 170),
    ],
)
def test_calculate_tax(savings_value, investments_value, no_oki_value, expected):
    assert calculate_tax(savings_value, investments_value, no_oki_value) == approx(
        expected
    )


@pytest.mark.parametrize(
    "savings_value,investments_value,no_oki_value",
    [
        (-1, -2, -3),
        (-1, 1, 1),
        (1, -1, 1),
        (1, 1, -1),
        (-1, -1, 1),
        (-1, 1, -1),
        (1, -1, -1),
    ],
)
def test_negative_values(savings_value, investments_value, no_oki_value):
    with pytest.raises(ValueError):
        calculate_tax(savings_value, investments_value, no_oki_value)
