import uuid
from datetime import datetime

MAX_HISTORY_MESSAGES = 50
MAX_OUTFIT_HISTORY = 20


class Session:

    def __init__(self):
        self.id = str(uuid.uuid4())[:8]
        self.city = None
        self.messages = []
        self.wardrobe = None
        self.missing_item = None
        self.waiting_for_budget = False
        self.outfit_history = []

    def add_outfit_to_history(self, occasion: str, spritesheet: str, items: list[dict]):
        """Add an outfit to the history."""
        outfit_entry = {
            "id": f"outfit-{len(self.outfit_history) + 1}",
            "date": datetime.now().isoformat(),
            "occasion": occasion,
            "spritesheet": spritesheet,
            "items": [{"id": item["id"], "name": item["name"], "image_url": item["image_url"]} for item in items]
        }
        self.outfit_history.insert(0, outfit_entry)  # Most recent first

        # Limit history size
        if len(self.outfit_history) > MAX_OUTFIT_HISTORY:
            self.outfit_history = self.outfit_history[:MAX_OUTFIT_HISTORY]

        self.log(f"Outfit ajouté à l'historique : {occasion}")
        return outfit_entry

    def get_outfit_history(self) -> list[dict]:
        """Get the outfit history."""
        return self.outfit_history

    def log(self, message: str):
        print(f"[Session {self.id}] {message}")

    def summary(self) -> dict:
        return {
            "id": self.id,
            "city": self.city,
            "message_count": len(self.messages)
        }

    def set_city(self, city: str):
        self.city = city
        self.log(f"Ville définie : {city}")

    def _trim_history(self):
        if len(self.messages) > MAX_HISTORY_MESSAGES:
            self.messages = self.messages[-MAX_HISTORY_MESSAGES:]

    def add_user_message(self, content: str):
        self.messages.append({
            "role": "user",
            "content": content
        })
        self._trim_history()
        preview = content[:60] + "..." if len(content) > 60 else content
        self.log(f"User : {preview}")

    def add_assistant_message(self, content: str):
        self.messages.append({
            "role": "assistant",
            "content": content
        })
        self._trim_history()
        preview = content[:60] + "..." if len(content) > 60 else content
        self.log(f"Assistant : {preview}")

    def get_history(self, limit: int = 10) -> list:
        return self.messages[-limit:]
