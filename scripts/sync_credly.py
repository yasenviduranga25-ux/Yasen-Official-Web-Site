import json
import os
import requests
from pathlib import Path

username = os.environ["CREDLY_USERNAME"]

url = f"https://www.credly.com/users/{username}/badges.json"

response = requests.get(
    url,
    headers={"Accept": "application/json"},
    timeout=30
)

response.raise_for_status()
data = response.json()

badges = []
skills = {}

for item in data.get("data", []):

    if item.get("public") is False:
        continue

    if item.get("state") != "accepted":
        continue

    template = item.get("badge_template") or {}

    issuer_entities = (
        item.get("issuer", {}).get("entities", [])
    )

    issuer = ", ".join(
        entity.get("entity", {}).get("name", "")
        for entity in issuer_entities
        if entity.get("entity")
    )

    badge_skills = template.get("skills", [])

    badge = {
        "id": item.get("id"),
        "name": template.get("name", "Untitled badge"),
        "issuer": issuer,
        "description": template.get("description", ""),
        "issuedOn": item.get("issued_at_date", ""),
        "imageUrl": item.get("image_url", ""),
        "credlyUrl": (
            f"https://www.credly.com/badges/{item.get('id')}/public_url"
        )
    }

    badges.append(badge)

    for skill in badge_skills:
        name = skill.get("name")

        if name:
            skills[name.lower()] = {
                "name": name,
                "description": f"Associated with {badge['name']}"
            }

result = {
    "badges": badges,
    "skills": list(skills.values())
}

output = Path("data/credly.json")
output.parent.mkdir(parents=True, exist_ok=True)

output.write_text(
    json.dumps(result, indent=2),
    encoding="utf-8"
)

print(f"Updated {len(badges)} badges")
print(f"Extracted {len(skills)} unique skills")