import os

from functools import lru_cache
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI

from langgraph.graph import START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition

from app.tax_engine import calculate_tax

SYSTEM_PROMPT = (
    "Jesteś asystentem, który wyjaśnia podatek od OKI w 2027 roku. "
    "Kazda liczbe bierz WYLACZNIE z narzedzia oki_tax, nigdy nie licz sam. "
    "Jesli brakuje kwot, dopytaj o nie. Odpowiadaj krotko po polsku. "
    "To nie jest porada inwestycyjna ani podatkowa. "
)


@tool
def oki_tax(savings_value: int, investments_value: int, no_oki_value: int) -> dict:
    """Oblicza podatek OKI za 2027. Kwoty w PLN: srednia wartosc oszczednosci, inwestycji w OKI oraz aktywow poza zwolnieniem"""
    return calculate_tax(savings_value, investments_value, no_oki_value).model_dump()


TOOLS = [oki_tax]


def build_graph(llm):
    model = llm.bind_tools(TOOLS)

    def call_model(state: MessagesState):
        messages = [SystemMessage(SYSTEM_PROMPT)] + state["messages"]
        return {"messages": [model.invoke(messages)]}

    builder = StateGraph(MessagesState)
    builder.add_node("llm", call_model)
    builder.add_node("tools", ToolNode(TOOLS))
    builder.add_edge(START, "llm")
    builder.add_conditional_edges("llm", tools_condition)
    builder.add_edge("tools", "llm")
    return builder.compile()


@lru_cache
def get_graph():
    llm = ChatGoogleGenerativeAI(
        model=os.getenv("LLM_MODEL", "gemini-3.5-flash-lite"), max_tokens=500
    )
    return build_graph(llm)
