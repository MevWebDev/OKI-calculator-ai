from pytest import approx

from app.tax_engine import calculate_tax

def test_calculate_tax():  
    assert calculate_tax(0,0) == approx(0)
    assert calculate_tax(25000,0) == approx(0)
    assert calculate_tax(25000,75000) == approx(0)
    assert calculate_tax(25000,77000) == approx(17)
    assert calculate_tax(0,100000) == approx(0)
    assert calculate_tax(26000,0) == approx(8.5)
    assert calculate_tax(40000,60000) == approx(127.5)
    assert calculate_tax(10000,95000) == approx(42.5)
    assert calculate_tax(26000,76000) == approx(17)

