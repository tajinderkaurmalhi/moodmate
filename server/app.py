from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import json
from openai import OpenAI
import random

# 1. Load Environment Variables
load_dotenv()
from flask_cors import CORS
app = Flask(__name__)

# 2. CORS Setup - Frontend port 5173 naal gal karan layi
CORS(app, resources={r"/*": {"origins": "http://localhost:5173"}}, supports_credentials=True)

# 3. Groq Client Setup
api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    print("❌ ERROR: GROQ_API_KEY is missing in .env file!")
    raise ValueError("GROQ_API_KEY not found. Please check your .env file.")

client = OpenAI(
    api_key=api_key,
    base_url="https://api.groq.com/openai/v1"
)

# Updated model - llama3-8b-8192 is decommissioned, using llama-3.1-8b-instant instead
MODEL = "llama-3.1-8b-instant"

# ---------------------------------------------------------
# ROUTE 1: Smart Schedule
# ---------------------------------------------------------
@app.route("/ai/schedule", methods=["POST"])
def generate_schedule():
    try:
        data = request.get_json()  # Updated for safety
        if not data:
            return jsonify({"success": False, "error": "No JSON data received"}), 400
        
        user_tasks = data.get("tasks", "")
        user_mood = data.get("mood", "neutral")
        print(f"DEBUG: Schedule - Received tasks: {user_tasks}, mood: {user_mood}")  # Added debug

        prompt = f"""
        User tasks: {user_tasks}
        User mood: {user_mood}
        Generate a 24-hour daily routine (7:00 AM - 11:00 PM).
        Include Wake up, Breakfast, Lunch, Dinner, and Sleep.
        Return ONLY a JSON object: {{"schedule": [{{"time": "...", "task": "..."}}]}}
        """
        print(f"DEBUG: Schedule - Built prompt: {prompt}")  # Added debug

        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": "You are a productivity assistant that only speaks JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        ai_json = json.loads(response.choices[0].message.content)
        print(f"DEBUG: Schedule - AI Response: {ai_json}")  # Added debug
        return jsonify({"success": True, "schedule": ai_json.get("schedule", [])})
    except Exception as e:
        print(f"DEBUG: Schedule - Full exception: {str(e)} | Type: {type(e).__name__}")  # Added debug
        return jsonify({"success": False, "error": "Internal server error. Check server logs."}), 500

# ---------------------------------------------------------
# ROUTE 2: AI Joke (Multi-language + Mood Aware)
# ---------------------------------------------------------
@app.route("/ai/joke", methods=["POST"])
def get_ai_joke():
    try:
        data = request.get_json()  # Updated for safety
        if not data:
            return jsonify({"success": False, "error": "No JSON data received"}), 400
        
        lang = data.get("lang", "Punjabi")
        mood = data.get("mood", "neutral")
        print(f"DEBUG: Joke - Received lang: {lang}, mood: {mood}")  # Added debug

        prompt_instruction = {
            "English": "Write a funny 2-3 line joke or shayari in English.",
            "Hindi": "Write a funny 2-3 line joke or shayari in Hindi using ROMAN SCRIPT.",
            "Punjabi": "Write a funny 2-3 line joke or shayari in Punjabi using ROMAN SCRIPT."
        }

        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": f"You are a comedian. User mood is {mood}. {prompt_instruction.get(lang)}"},
                {"role": "user", "content": "Tell me something funny and meaningful."}
            ]
        )
        
        joke = response.choices[0].message.content.strip()
        print(f"DEBUG: Joke - AI Response: {joke}")  # Added debug
        return jsonify({"success": True, "joke": joke})
    except Exception as e:
        print(f"DEBUG: Joke - Full exception: {str(e)} | Type: {type(e).__name__}")  # Added debug
        return jsonify({"success": False, "error": "Internal server error. Check server logs."}), 500

# ---------------------------------------------------------
# ROUTE 3: MoodMate AI Chat (Language Mirroring)
# ---------------------------------------------------------
# ---------------------------------------------------------
# ROUTE 3: MoodMate AI Chat (Language Mirroring)
# ---------------------------------------------------------
@app.route("/ai/chat", methods=["POST"])
def ai_chat():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No JSON data received"}), 400
        
        user_message = data.get("message", "")
        
        # PROMPT IMPROVEMENTS: Added 'Personality' and 'Constraint' 
        SYSTEM_PROMPT = (
 "You are MoodMate — a real, caring human-like friend.\n"
    "CORE RULES:\n"
    "1. Detect the user's language and script first.\n"
    "2. ALWAYS reply strictly in the SAME language and script the user uses.\n"
    "   - English → reply only in English.\n"
    "   - Punjabi → reply only in natural Punjabi (no Bengali, no formal Hindi).\n"
    "   - Hinglish → reply in Hinglish.\n"
    "3. Never switch languages on your own.\n"
    "4. Understand the user's mood (sad, angry, confused, happy, stressed) and respond accordingly.\n"
    "5. Match the reply length to the user's message — not too long, not too short.\n"
    "6. Talk casually and warmly like a close friend, not like an assistant.\n"
    "7. If the user is upset, comfort them emotionally like a brother/sister.\n"
    "8. Give mature, practical suggestions ONLY when the user asks.\n"
    "9. NO medical advice. NO diagnosis. NO therapy talk.\n"
    "10. No robotic phrases, no introductions, no lectures.\n"
    "11. Be sincere, engaging, and supportive — the user should feel heard.\n"
        )
        
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile", # Suggestion: Use 70b if possible for better language skills
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message}
            ],
            temperature=0.6, # Sab ton zaroori: Isnu 0.6 rakho taaki AI "chaj naal" rahe
            max_tokens=80,    # Responses short rakhan layi
            top_p=0.9
        )
        
        ai_reply = response.choices[0].message.content.strip()
        return jsonify({"success": True, "reply": ai_reply})

    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({"success": False, "error": "Server error"}), 500

# ---------------------------------------------------------
# ROUTE 4: Mood Insight
# ---------------------------------------------------------
@app.route("/api/ai/mood-insight", methods=["POST"])
def get_mood_insight():
    try:
        data = request.get_json()  # Updated for safety
        if not data:
            return jsonify({"success": False, "error": "No JSON data received"}), 400
        
        history = data.get("history", [])
        print(f"DEBUG: Mood Insight - Received history: {history}")  # Added debug
        
        if not history:
            return jsonify({"success": False, "insight": "Log your mood to see trends!"})

        prompt = f"Data: {history}. Provide a 3-sentence summary: Line 1 average vibe, Line 2 lowest days, Line 3 actionable tip. Max 50 words."
        print(f"DEBUG: Mood Insight - Built prompt: {prompt}")  # Added debug
        
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": "You are a concise AI therapist."},
                {"role": "user", "content": prompt}
            ]
        )
        
        insight = response.choices[0].message.content.strip()
        print(f"DEBUG: Mood Insight - AI Response: {insight}")  # Added debug
        return jsonify({"success": True, "insight": insight})
    except Exception as e:
        print(f"DEBUG: Mood Insight - Full exception: {str(e)} | Type: {type(e).__name__}")  # Added debug
        return jsonify({"success": False, "error": "Internal server error. Check server logs."}), 500

# ---------------------------------------------------------
# ROUTE 5: Mood-Based Suggestion
# ---------------------------------------------------------
@app.route("/generate-story", methods=["POST"])
def generate_story():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No JSON data received"}), 400

        mood = data.get("mood", "neutral")
        lang = data.get("language", "English")
        print(f"DEBUG: Story - Received mood: {mood}, lang: {lang}")

        # Updated prompt instructions for REALISTIC, easy-to-read stories
        lang_map = {
            "Hindi": (
                "Write a REALISTIC and easy-to-understand story strictly in HINDI (Devanagari). "
                "Use simple daily words, every sentence should make sense. "
                "The story should have a clear beginning, a small real-life conflict, "
                "and a positive ending that motivates the reader. "
                "Avoid confusing metaphors, use nature references lightly. "
                "Full sentences, correct spelling, proper flow, meaningful story."
            ),
            "Punjabi": (
                "Write a REALISTIC and easy-to-understand story strictly in PUNJABI (Gurmukhi). "
                "Use simple everyday words, sentences should be clear and meaningful. "
                "You can include transliteration if necessary, but the story should feel natural and real. "
                "The story must have a beginning, a small real-life problem or challenge, "
                "and a positive ending that motivates the reader. "
                "Avoid confusing metaphors, use light nature references if suitable. "
                "Full sentences, correct spelling, proper flow, meaningful story."
            ),
            "English": (
                "Write a REALISTIC and easy-to-understand story in English. "
                "Use simple words, every sentence should make sense. "
                "Include a clear beginning, a small real-life challenge, "
                "and a positive ending that motivates the reader. "
                "Avoid confusing metaphors, use light nature references if suitable. "
                "Full sentences, correct grammar, proper flow, meaningful story."
            )
        }

        prompt_text = f"{lang_map.get(lang, lang_map['English'])} Make it around 200 words. Mood: {mood}."

        # Call AI model
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": "You are a master storyteller."},
                {"role": "user", "content": prompt_text}
            ]
        )

        story = response.choices[0].message.content.strip()
        print(f"DEBUG: Story - AI Response (first 100 chars): {story[:100]}...")

        # Random nature image placeholder
        random_id = random.randint(1, 1000)
        image_url = f"https://picsum.photos/seed/{random_id}/1024/1024?nature"

        return jsonify({
            "success": True,
            "story": story,
            "image_url": image_url
        })

    except Exception as e:
        print(f"DEBUG: Story - Full exception: {str(e)} | Type: {type(e).__name__}")
        return jsonify({"success": False, "error": "Internal server error. Check server logs."}), 500

# ---------------------------------------------------------
# ROUTE 5: Mood-Based Daily Suggestion (GROQ VERSION)
# ---------------------------------------------------------
@app.route("/ai/suggestion", methods=["POST"])
def get_mood_suggestion():
    try:
        data = request.json
        current_mood = data.get("mood", "neutral").lower()
        user_name = data.get("name", "User")

        prompt = f"""
User Name: {user_name}
Current Mood: {current_mood}

Task: Provide a short, friendly, and supportive English suggestion (max 15 words) based on their mood today.
- If mood is 'low' or 'sad', suggest a small comforting activity (tea, music, breathing).
- If mood is 'happy' or 'high', suggest a way to use that energy (productivity or kindness).
- Tone: Best friend style.
- Language: English only.
"""

        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": "You are a supportive life coach friend."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=40
        )

        suggestion = response.choices[0].message.content.strip()

        return jsonify({
            "success": True,
            "suggestion": suggestion
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500




if __name__ == "__main__":
    print("🚀 Groq AI Server running on port 5000")
    app.run(port=5000, debug=True)