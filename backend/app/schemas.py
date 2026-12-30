from pydantic import BaseModel


class OKI_TAX_INPUT(BaseModel):
    savings_value: int
    investments_value: int
    no_oki_value: int


class OKI_TAX_OUTPUT(BaseModel):
    tax: int
    total_value: int
    base: int
