import math

def calculate_tax(savings_value, investments_value, no_oki_value):
    INVESTMENTS_LIMIT = 100000
    SAVINGS_LIMIT = 25000
    TOTAL_LIMIT = 100000
    
    tax = 0
    excess_savings = 0
    excess_investments = 0

    no_oki_tax = no_oki_value * 0.0085

    if(savings_value > SAVINGS_LIMIT):
        excess_savings = savings_value - SAVINGS_LIMIT

    if(investments_value > INVESTMENTS_LIMIT - min(savings_value, SAVINGS_LIMIT)):
            excess_investments = investments_value - INVESTMENTS_LIMIT + min(savings_value, SAVINGS_LIMIT)

    savings_tax = excess_savings * 0.0085
    investments_tax = excess_investments * 0.0085
    

    tax = investments_tax  + savings_tax + no_oki_tax

    return tax


        