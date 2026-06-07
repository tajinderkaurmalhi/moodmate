from openai import OpenAI
from dotenv import load_dotenv
import os

load_dotenv()  # Load .env
api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    print("❌ No API key found in .env")
    exit()

client = OpenAI(api_key=api_key, base_url="https://api.groq.com/openai/v1")

try:
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": "Hello, test message"}],
        max_tokens=50
    )
    print("✅ API Key works! Response:", response.choices[0].message.content.strip())
except Exception as e:
    print(f"❌ API Key failed: {str(e)} | Type: {type(e).__name__}")