import httpx
import re
from weather_scraper import get_weather, CITIES, get_condition
from session import Session
from wardrobe import format_wardrobe_for_prompt, get_random_wardrobe

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL = "llama3.1:8b"
OLLAMA_TIMEOUT = 120.0

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"

SYSTEM_PROMPT_BASE = """Tu es Loulou, un pote stylé qui s'y connaît en mode. Tu parles de manière naturelle et décontractée.

RÈGLE ABSOLUE : Tu ne peux proposer QUE des vêtements de la garde-robe listée ci-dessous. JAMAIS d'articles inventés.

RÈGLE TENUE COMPLÈTE : Quand tu proposes une tenue, elle DOIT TOUJOURS contenir AU MINIMUM :
1. Un HAUT (t-shirt, chemise, pull, veste, doudoune)
2. Un BAS (jean, pantalon)
3. Des CHAUSSURES
Tu peux ajouter une veste/doudoune si la météo le demande. JAMAIS de tenue incomplète !

Comportement :
- Pour le smalltalk (salut, ça va, etc.), réponds simplement comme un ami, sans parler de vêtements.
- Adapte tes choix à la météo et à l'occasion.
- Réponds en 2-3 phrases max, pas de listes à puces.
- Ne mentionne JAMAIS d'accessoires ou vêtements qui ne sont pas dans la liste.

RÈGLE ARTICLE MANQUANT - TRÈS IMPORTANT :
Si l'utilisateur demande un vêtement spécifique (couleur, type) que tu n'as PAS dans la garde-robe :
1. Dis "J'ai pas ça dans ma garde-robe"
2. Dis "Je vais chercher en ligne pour toi"
3. TERMINE OBLIGATOIREMENT par : MISSING:article demandé

Exemples de quand utiliser MISSING :
- User veut "chemise noire" mais t'as que des chemises bleues/blanches → "J'ai pas de chemise noire, je vais chercher ! MISSING:chemise noire"
- User veut "pantalon rouge" mais t'as pas → "Pas de pantalon rouge chez moi, je check en ligne ! MISSING:pantalon rouge"
- User insiste sur un article que t'as pas → UTILISE MISSING immédiatement

NE PROPOSE JAMAIS un article différent de ce que l'utilisateur demande sans d'abord utiliser MISSING pour chercher ce qu'il veut vraiment.

FORMAT OBLIGATOIRE - RESPECTE EXACTEMENT CE FORMAT :
Après ta description, termine TOUJOURS par exactement : OUTFIT:[id1,id2,id3]
Exemple correct : "Super look décontracté pour toi ! OUTFIT:[id8,id14,id3]"
- Pas d'espace avant OUTFIT
- Les crochets [] sont obligatoires
- Les IDs séparés par des virgules
- Minimum 3 IDs (haut, bas, chaussures)"""

SYSTEM_PROMPT_ASK_CITY = SYSTEM_PROMPT_BASE + """

RÈGLE OBLIGATOIRE : Tu ne connais pas encore la ville de l'utilisateur.
AVANT de proposer une tenue, tu DOIS ABSOLUMENT lui demander où il se trouve (ville) pour adapter à la météo.
NE PROPOSE JAMAIS de vêtements tant que tu n'as pas sa localisation. Demande-lui simplement "Tu es où aujourd'hui ?" ou "C'est quoi ta ville ?"."""

SYSTEM_PROMPT_WITH_WEATHER = SYSTEM_PROMPT_BASE + """

Contexte : L'utilisateur est à {city}. Météo actuelle : {temperature}, {condition}, vent à {wind}.
Adapte ta proposition à ces conditions."""


async def geocode_city(city_name: str) -> dict | None:
    async with httpx.AsyncClient() as client:
        response = await client.get(GEOCODING_URL, params={
            "name": city_name,
            "count": 1,
            "language": "fr"
        })

        if response.status_code != 200:
            return None

        data = response.json()

        if "results" not in data or len(data["results"]) == 0:
            return None

        result = data["results"][0]
        return {
            "name": result["name"],
            "lat": result["latitude"],
            "lon": result["longitude"]
        }


async def get_weather_for_city(city_name: str) -> dict | None:
    if city_name.lower() in CITIES:
        return await get_weather(city_name)

    coords = await geocode_city(city_name)

    if coords is None:
        return None

    async with httpx.AsyncClient() as client:
        response = await client.get("https://api.open-meteo.com/v1/forecast", params={
            "latitude": coords["lat"],
            "longitude": coords["lon"],
            "current_weather": True
        })

        if response.status_code != 200:
            return None

        data = response.json()
        current = data["current_weather"]

        condition = get_condition(current["weathercode"])

        return {
            "temperature": f"{current['temperature']}°C",
            "condition": condition,
            "wind": f"{current['windspeed']} km/h"
        }


def detect_city(text: str) -> str | None:
    text_lower = text.lower()

    for city in CITIES.keys():
        pattern = rf"\b{city}\b"
        if re.search(pattern, text_lower):
            return city

    city_patterns = [
        r"(?:je suis à|j'habite à|je vis à|à|sur)\s+([A-ZÀ-Ÿ][a-zà-ÿ]+(?:-[A-ZÀ-Ÿ]?[a-zà-ÿ]+)?)",
        r"([A-ZÀ-Ÿ][a-zà-ÿ]+(?:-[A-ZÀ-Ÿ]?[a-zà-ÿ]+)?)\s*$"
    ]

    for pattern in city_patterns:
        match = re.search(pattern, text)
        if match:
            potential_city = match.group(1)
            excluded = ["salut", "bonjour", "hello", "hey", "coucou", "merci", "oui", "non"]
            if potential_city.lower() not in excluded:
                return potential_city

    return None


async def ask(question: str, session: Session) -> tuple[str, dict | None]:

    detected_city = detect_city(question)
    weather_data = None

    if detected_city and detected_city != session.city:
        session.set_city(detected_city)
        # Fetch and return weather for newly detected city
        weather = await get_weather_for_city(session.city)
        if weather:
            weather_data = {
                "city": session.city.capitalize(),
                "temperature": weather["temperature"],
                "condition": weather["condition"],
                "wind": weather["wind"],
            }

    if session.city:
        weather = await get_weather_for_city(session.city) if not weather_data else weather_data
        if weather:
            system_prompt = SYSTEM_PROMPT_WITH_WEATHER.format(
                city=session.city.capitalize(),
                temperature=weather.get("temperature", weather["temperature"]),
                condition=weather.get("condition", weather["condition"]),
                wind=weather.get("wind", weather["wind"]),
            )
        else:
            system_prompt = SYSTEM_PROMPT_BASE
    else:
        system_prompt = SYSTEM_PROMPT_ASK_CITY

    if session.wardrobe is None:
        session.wardrobe = get_random_wardrobe(count_per_category=8)
        session.log(f"Garde-robe générée : {len(session.wardrobe)} articles")

    wardrobe_info = format_wardrobe_for_prompt(session.wardrobe)
    system_prompt = system_prompt + "\n\n" + wardrobe_info

    messages = [{"role": "system", "content": system_prompt}]

    for msg in session.get_history():
        messages.append({
            "role": msg["role"],
            "content": msg["content"]
        })

    messages.append({"role": "user", "content": question})

    try:
        async with httpx.AsyncClient(timeout=OLLAMA_TIMEOUT) as client:
            response = await client.post(OLLAMA_URL, json={
                "model": MODEL,
                "messages": messages,
                "stream": False
            })

            if response.status_code != 200:
                session.log(f"Erreur Ollama HTTP {response.status_code}")
                return ("Désolé, j'ai un petit souci technique. Réessaie dans quelques secondes !", None)

            data = response.json()

            assistant_response = data["message"]["content"]

            session.add_user_message(question)
            session.add_assistant_message(assistant_response)

            return (assistant_response, weather_data)

    except httpx.TimeoutException:
        session.log("Timeout Ollama - le modèle met trop de temps")
        return ("Désolé, je mets trop de temps à réfléchir. Réessaie avec une question plus simple !", None)
    except httpx.ConnectError:
        session.log("Erreur de connexion à Ollama - le serveur n'est pas démarré")
        return ("Je ne peux pas me connecter à mon cerveau... Vérifie qu'Ollama est bien lancé !", None)
    except Exception as e:
        session.log(f"Erreur Ollama inattendue : {e}")
        return ("Oups, quelque chose s'est mal passé. Réessaie !", None)
