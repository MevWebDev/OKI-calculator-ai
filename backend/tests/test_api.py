from fastapi.testclient import TestClient
from httpx2 import _status_codes

from app.main import app


client = TestClient(app)


def test_tax_ok():
    response = client.get(
        "tax",
        params={
            "savings_value": 10000,
            "investments_value": 40000,
            "no_oki_value": 0,
        },
    )
    assert response.status_code == 200
    assert response.json() == {"tax": 0}

def test_tax_negative_values():
    response = client.get(
        "tax",
        params={
            "savings_value": -100,
            "investments_value": 40000,
            "no_oki_value": 0,
        })
    assert response.status_code == 400
    assert response.json() == {"detail": "values cannot be negative"}

def test_invalid_values():
    response = client.get(
        "tax",
        params={
            "savings_value": "tango",
            "investments_value": "bango",
            "no_oki_value": "musztarda",
        })
    assert response.status_code == 422

    
    
