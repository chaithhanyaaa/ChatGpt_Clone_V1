from app.services.redis_service import (
    get_summary,
    get_recent_messages,
    save_summary
)

from app.services.persistence_service import (
    update_summary_async
)

from app.core.llm import llm as model
llm=model

def generate_summary(conversation_id: str):

    old_summary = get_summary(conversation_id) or ""

    messages = get_recent_messages(conversation_id)

    user_messages = [
        m for m in messages
        if m.get("role") == "user"
    ]

    messages_text = "\n".join(
        [
            f"user: {m['content']}"
            for m in user_messages
        ]
    )

    prompt = f"""
You are a memory extraction system.

Your job is to maintain accurate long-term memory.

IMPORTANT RULES:

1. Extract facts ONLY from:
   - Previous memory
   - User messages

2. Assistant responses are NOT reliable facts.

3. Never create memory from assistant messages.

4. Never infer missing information.

5. Never invent names, dates, times, locations,
   prices, IDs, addresses, phone numbers,
   counts, relationships, or events.

6. Preserve exact values whenever present.

7. If information is uncertain, omit it.

8. If a user corrects a previous fact,
   replace the old fact with the new one.

9. Keep important preferences,
   personal details, goals,
   ongoing projects, deadlines,
   and user-provided facts.

10. Remove temporary conversational noise.

PREVIOUS MEMORY:
{old_summary}

NEW USER MESSAGES:
{messages_text}

Return ONLY valid JSON.

Schema:

{{
  "personal_info": {{}},
  "preferences": [],
  "projects": [],
  "goals": [],
  "important_facts": [],
  "deadlines": [],
  "notes": []
}}
"""

    try:
        response = llm.invoke(prompt)

        new_summary = response.content.strip()

        save_summary(
            conversation_id,
            new_summary
        )

        update_summary_async(
            conversation_id,
            new_summary
        )

        return new_summary

    except Exception as e:
        print(f"Summary generation failed: {e}")
        return old_summary