from fastapi import FastAPI, HTTPException
from google import genai
import base64

app = FastAPI()

# Initialize the client once
client = genai.Client(api_key="AIzaSyC5_r35HEmrbmxHpeO0U5pnA3uQYNTDlvU")

def aiAgentImage(prompt: str):
    if not prompt:
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash-image-preview",
            contents=[prompt],
        )

        # Extract the first image directly
        image_base64 = None
        for part in response.candidates[0].content.parts:
            if getattr(part, "inline_data", None) and part.inline_data.data:
                # Convert binary image data to base64
                image_base64 = base64.b64encode(part.inline_data.data).decode("utf-8")
                break

        if not image_base64:
            raise HTTPException(status_code=500, detail="No image returned by the model")

        return {"image_base64": image_base64}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image generation failed: {e}")
