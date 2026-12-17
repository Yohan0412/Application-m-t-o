# -*- coding: utf-8 -*-
from re import I
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware # ⬅️ Import nécessaire pour le CORS
import requests
from datetime import datetime

app = FastAPI()

# --- Configuration CORS ---
# ⚠️ Remplacez cette liste par l'URL de votre application React !
# Si vous utilisez Vite, c'est probablement http://localhost:5173
# Si vous utilisez create-react-app, c'est probablement http://localhost:3000
origins = [
     "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# --------------------------

villes = {
    "Nice": {"latitude": 43.7102, "longitude": 7.2620},
    "Paris": {"latitude": 48.8566, "longitude": 2.3522},
    "Lyon": {"latitude": 45.7640, "longitude": 4.8357},
    "Gap": {"latitude": 44.558, "longitude": 6.077},
    "Seyne Les Alpes": {"latitude": 44.6667, "longitude": 6.6333},
    "Montréal": {"latitude": 45.5017, "longitude": -73.5673},
    "Pointe à pitre": {"latitude": 16.2746, "longitude": -61.5571},
    "Orcières": {"latitude":44.6972, "longitude": 6.3236},
}

weather_dict = {
    0: "Clair",
    1: "Partiellement nuageux",
    2: "Nuageux",
    3: "Couvert",
    45: "Brouillard",
    48: "Brouillard givrant",
    51: "Bruine légère",
    53: "Bruine modérée",
    55: "Bruine dense",
    61: "Pluie faible",
    63: "Pluie modérée",
    65: "Pluie forte",
    66: "Pluie verglaçante",
    71: "Neige faible",
    73: "Neige modérée",
    75: "Neige forte",
    77: "Neige fine",
    80: "Averses de pluie",
    81: "Averses modérées",
    82: "Averses fortes",
    85: "Averses de neige faible",
    86: "Averses de neige forte",
    95: "Orage",
    99: "Orage violent / grêle"
}


@app.get("/meteo")
def get_meteo(ville: str):
    if ville not in villes:
        raise HTTPException(status_code=404, detail="Ville non trouvée")

    latitude = villes[ville]["latitude"]
    longitude = villes[ville]["longitude"]

    url = (
        f"https://api.open-meteo.com/v1/forecast?"
        f"latitude={latitude}&longitude={longitude}&"
        f"daily=temperature_2m_max,temperature_2m_min,weathercode,uv_index_max,precipitation_probability_max,precipitation_sum,rain_sum,snowfall_sum,sunrise,sunset&"
        f"hourly=temperature_2m,precipitation_probability,precipitation,relative_humidity_2m,windspeed,weathercode&"
        f"current_weather=true&timezone=Europe/Paris&"
    )
    
    url_air = (
        f"https://air-quality-api.open-meteo.com/v1/air-quality?latitude={latitude}&longitude={longitude}&current=european_aqi,pm10,pm2_5&timezone=auto"
        
    )

    response = requests.get(url)
    response_air = requests.get(url_air)
    data = response.json()
    data_air = response_air.json()

    windspeed = data["current_weather"]["windspeed"]

    
    air_quality = {
        "aqi": data_air["current"]["european_aqi"],
        "pm25": data_air["current"]["pm2_5"],
        "pm10": data_air["current"]["pm10"],
        "time": data_air["current"]["time"]
    }
    # Reformater proprement ce que tu veux renvoyer
    daily = []
    for i in range(len(data['daily']['time'])):
        daily.append({
            "date": data['daily']['time'][i],
            "t_max": data['daily']['temperature_2m_max'][i],
            "t_min": data['daily']['temperature_2m_min'][i],
            "uv_index_max": data['daily']['uv_index_max'][i],
            "rain_sum": data['daily']['rain_sum'][i],
            "snowfall_sum": data['daily']['snowfall_sum'][i],
            "precipitation_sum": data['daily']['precipitation_sum'][i],
            "sunrise": data['daily']['sunrise'][i],
            "sunset": data['daily']['sunset'][i],
            "precipitation_probability_max": data['daily']['precipitation_probability_max'][i],
            "weather": weather_dict.get(int(data['daily']['weathercode'][i]), "Code inconnu"),
            "returncodenumber": int(data['daily']['weathercode'][i]),
            
            
        })

    hourly = []
    for h in range(len(data['hourly']['time'])):
        date_obj = datetime.fromisoformat(data['hourly']['time'][h])
        hourly.append({
            "datetime": date_obj.strftime("%d/%m/%Y %H:%M"),
            "temperature_2m": data['hourly']['temperature_2m'][h],
            "precipitation_probability": data['hourly']['precipitation_probability'][h],
            "relative_humidity_2m": data['hourly']['relative_humidity_2m'][h],
            "windspeed": data['hourly']['windspeed'][h],
            "weather": weather_dict.get(int(data['hourly']['weathercode'][h]), "Code inconnu"),
            "returncodenumber": int(data['hourly']['weathercode'][h]),  
            
    })
    

    
    return {
       "ville": ville,
       "daily": daily,
       "hourly": hourly,
       "windspeed" : windspeed,
       "air_quality": air_quality,
       "source": "open-meteo"
    }