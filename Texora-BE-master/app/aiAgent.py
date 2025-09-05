import google.generativeai as genai
from fastapi import HTTPException

def aiAgent(cardData, chunk_size=50):
    if isinstance(cardData, dict) and "card_data" in cardData:
        cardData = cardData["card_data"]

    if not cardData:
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")

    try:
        if isinstance(cardData, list):
            genai.configure(api_key="AIzaSyC5_r35HEmrbmxHpeO0U5pnA3uQYNTDlvU")
            model = genai.GenerativeModel("gemini-2.5-flash")
            
            results = []
            for i in range(0, len(cardData), chunk_size):
                chunk = cardData[i:i + chunk_size]
                chunk_str = " | ".join(map(str, chunk))
                response = model.generate_content(
                    f"Analyze the data given: {chunk_str}. Give AI Agent recommendation."
                )
                results.append(response.text)

            return " ".join(results)
        else:
            card_text_str = str(cardData)
            genai.configure(api_key="AIzaSyC5_r35HEmrbmxHpeO0U5pnA3uQYNTDlvU")
            model = genai.GenerativeModel("gemini-2.5-flash")
            response = model.generate_content(
                f"Analyze the data given: {card_text_str}. Give AI Agent recommendation."
            )
            return response.text

    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail="Internal Server Error")
