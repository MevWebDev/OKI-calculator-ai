from pydantic import BaseModel


class OKI_TAX_INPUT(BaseModel):
    savings_value: int
    investments_value: int
    no_oki_value: int
