from pytest import approx

from app.tax_engine import calculate_tax


def test_calculate_tax():
    assert calculate_tax(0, 0, 0) == approx(0)
    assert calculate_tax(25000, 0, 0) == approx(0)
    assert calculate_tax(
        25000,
        75000,
        0,
    ) == approx(0)
    assert calculate_tax(25000, 77000, 0) == approx(17)
    assert calculate_tax(0, 100000, 0) == approx(0)
    assert calculate_tax(0, 110000, 0) == approx(85)
    assert calculate_tax(26000, 0, 0) == approx(9)
    assert calculate_tax(40000, 60000, 0) == approx(128)
    assert calculate_tax(40000, 70000, 0) == approx(128)
    assert calculate_tax(40000, 80000, 0) == approx(170)
    assert calculate_tax(10000, 95000, 0) == approx(43)
    assert calculate_tax(26000, 76000, 0) == approx(17)
    assert calculate_tax(0, 0, 100000) == approx(850)
    assert calculate_tax(25000, 75000, 10000) == approx(85)
    assert calculate_tax(25000, 85000, 10000) == approx(170)
