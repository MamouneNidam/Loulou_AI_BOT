import re
import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from ollama_client import ask
from weather_scraper import get_weather
from session import Session
from wardrobe import get_items_by_ids, load_wardrobe
from spritesheet import create_spritesheet
from zalando_scraper import search_zalando, format_zalando_results

app = FastAPI()

RESULT_DIR = os.path.join(os.path.dirname(__file__), "result")
if not os.path.exists(RESULT_DIR):
    os.makedirs(RESULT_DIR)
app.mount("/result", StaticFiles(directory=RESULT_DIR), name="result")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/weather")
async def weather(city: str = "lyon"):
    data = await get_weather(city)

    if data is None:
        return {
            "success": False,
            "error": "Impossible de récupérer la météo"
        }

    return {
        "success": True,
        "city": city,
        "temperature": data["temperature"],
        "condition": data["condition"],
        "wind": data["wind"],
    }


@app.get("/wardrobe")
async def wardrobe():
    items = load_wardrobe()
    return {
        "success": True,
        "items": items
    }


def extract_budget(text: str) -> int | None:
    patterns = [
        r"(\d+)\s*(?:€|euros?|eur)",
        r"(?:€|euros?)\s*(\d+)",
        r"(\d+)\s*(?:max|maximum)",
        r"(\d+)"
    ]

    for pattern in patterns:
        match = re.search(pattern, text.lower())
        if match:
            return int(match.group(1))

    return None


@app.websocket("/ws")
async def chat(websocket: WebSocket):

    await websocket.accept()

    session = Session()
    session.log("Client WebSocket connecté")

    # Send wardrobe on connection
    wardrobe_items = load_wardrobe()
    await websocket.send_json({
        "type": "wardrobe",
        "items": wardrobe_items
    })

    try:
        while True:
            message = await websocket.receive()

            if message["type"] == "websocket.disconnect":
                break

            question = message.get("text")
            if not question:
                continue

            if session.waiting_for_budget:
                budget = extract_budget(question)

                if budget:
                    item_query = session.missing_item
                    session.log(f"Budget détecté : {budget}€ pour {item_query}")

                    products = await search_zalando(item_query, max_price=budget)
                    response = format_zalando_results(products, item_query)

                    session.waiting_for_budget = False
                    session.missing_item = None

                    # Send products to frontend for Inspirations widget
                    if products:
                        await websocket.send_json({
                            "type": "products",
                            "query": item_query,
                            "items": products
                        })
                else:
                    response = "J'ai pas compris ton budget. Dis-moi un montant en euros, genre '50€' ou '100 euros max'."

                await websocket.send_text(response)
                continue

            response, weather_data = await ask(question, session)
            session.log(f"État actuel : {session.summary()}")

            if weather_data:
                await websocket.send_json({
                    "type": "weather",
                    "city": weather_data["city"],
                    "temperature": weather_data["temperature"],
                    "condition": weather_data["condition"],
                    "wind": weather_data["wind"]
                })

            missing_match = re.search(r"MISSING\s*:\s*([^.\n]+)", response)

            if missing_match:
                # Clean the extracted item - remove any OUTFIT reference
                missing_item = missing_match.group(1).strip()
                missing_item = re.sub(r"\s*OUTFIT.*", "", missing_item).strip()
                session.missing_item = missing_item
                session.waiting_for_budget = True
                session.log(f"Article manquant détecté : {session.missing_item}")

                response = re.sub(r"\s*MISSING\s*:.+?(?:\n|$)", "", response)
                response = response.strip() + "\n\nC'est quoi ton budget max ?"

                await websocket.send_text(response)
                continue

            outfit_match = re.search(r"OUTFIT\s*:\s*\[?([0-9,\s]+)\]?", response)
            spritesheet_path = None

            if outfit_match:
                ids = [id.strip() for id in outfit_match.group(1).split(",")]
                items = get_items_by_ids(ids)

                if items:
                    spritesheet_path = await create_spritesheet(items)
                    session.log(f"Spritesheet créé : {spritesheet_path}")

                response = re.sub(r"\s*OUTFIT\s*:\s*\[?[0-9,\s]+\]?", "", response)

            if spritesheet_path:
                # Determine occasion from context
                occasion = "Look du jour"
                if session.city:
                    occasion = f"Look à {session.city.capitalize()}"

                # Add to history
                history_entry = session.add_outfit_to_history(occasion, spritesheet_path, items)

                await websocket.send_json({
                    "type": "outfit",
                    "message": response.strip(),
                    "spritesheet": spritesheet_path,
                    "items": [{"id": item["id"], "name": item["name"], "image_url": item["image_url"]} for item in items]
                })

                # Send history update
                await websocket.send_json({
                    "type": "history",
                    "entry": history_entry
                })
            else:
                await websocket.send_text(response)

    except WebSocketDisconnect:
        session.log("Client WebSocket déconnecté")
    except Exception as e:
        session.log(f"Erreur WebSocket : {e}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
