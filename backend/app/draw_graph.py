from dotenv import load_dotenv

load_dotenv()

from app.agent import get_graph


def save_graph_image(path: str = "oki_graph.png") -> None:
    get_graph().get_graph().draw_png(path)


save_graph_image()
