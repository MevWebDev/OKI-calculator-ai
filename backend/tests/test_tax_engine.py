import pytest
from pytest import approx

from app.tax_engine import calculate_tax


@pytest.mark.parametrize(
    "savings_value,investments_value,no_oki_value,expected",
    [
        (0, 0, 0, 0),  # empty portfolio
        (25000, 0, 0, 0),  # savings exactly at the 25k cap
        (25000, 75000, 0, 0),  # both exemptions fully used, no tax
        (25000, 77000, 0, 17),  # 2k over the remaining 75k investment room
        (0, 100000, 0, 0),  # investments exactly at 100k when savings are 0
        (0, 110000, 0, 85),  # 10k over the 100k investment cap
        (26000, 0, 0, 9),  # 1k savings excess, 8.5 rounds to 9
        (40000, 60000, 0, 128),  # savings excess only; investments still under 75k room
        (40000, 70000, 0, 128),  # investments at 70k still under the 75k room
        (40000, 80000, 0, 170),  # savings excess plus 5k over the 75k room
        (10000, 95000, 0, 43),  # 10k savings leave 90k investment room; 5k excess
        (26000, 76000, 0, 17),  # 1k savings excess and 1k over the 75k room
        (0, 0, 100000, 850),  # OKIØ taxed on the full value from the first złoty
        (25000, 75000, 10000, 85),  # exemptions full, plus 10k OKIØ
        (25000, 85000, 10000, 170),  # 10k over investment room, plus 10k OKIØ
        (50000, 75000, 0, 213),  # savings above 25k still leave 75k investment room
        (50000, 75001, 0, 213),  # first złoty over that remaining room
        (24999, 0, 0, 0),  # one złoty under the savings cap
        (0, 99999, 0, 0),  # one złoty under the 100k investment cap
        (25001, 0, 0, 0),  # 1 zł excess * 0.0085 rounds to 0
        (0, 100001, 0, 0),  # same rounding on investments
        (25000, 75000, 1, 0),  # 1 zł of OKIØ also rounds to 0
        (10000000, 10000000, 10000000, 254150),  # large values
    ],
)
def test_calculate_tax(savings_value, investments_value, no_oki_value, expected):
    response =  calculate_tax(savings_value, investments_value, no_oki_value)
    assert response.tax == approx(
        expected
    )


@pytest.mark.parametrize(
    "savings_value,investments_value,no_oki_value",
    [
        (-1, -2, -3),  # all three inputs negative
        (-1, 1, 1),  # only savings negative
        (1, -1, 1),  # only investments negative
        (1, 1, -1),  # only OKIØ negative
        (-1, -1, 1),  # savings and investments negative
        (-1, 1, -1),  # savings and OKIØ negative
        (1, -1, -1),  # investments and OKIØ negative
    ],
)
def test_negative_values(savings_value, investments_value, no_oki_value):
    with pytest.raises(ValueError):
        calculate_tax(savings_value, investments_value, no_oki_value)
