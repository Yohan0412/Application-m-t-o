# 🌦️ API Météo & Qualité de l'air — Back-end

API REST développée en **Python** avec **FastAPI** permettant de récupérer, agréger et normaliser les prévisions météorologiques et les indices de qualité de l'air pour une sélection de villes, à destination d'un front-end **React**.

## 🚀 Fonctionnalités

- **Agrégation multi-API** : interrogation simultanée de l'API prévisions et de l'API qualité de l'air d'[Open-Meteo](https://open-meteo.com/) (sans clé API requise).
- **Normalisation des données** : traduction des codes météo WMO en libellés français, formatage des dates et structuration des données journalières (`daily`) et horaires (`hourly`).
- **Indicateurs complets** : températures min/max, indice UV, précipitations (pluie/neige), lever/coucher du soleil, humidité, vitesse du vent et qualité de l'air (`AQI européen`, `PM2.5`, `PM10`).
- **Validation & sécurité** : gestion des villes non répertoriées (`HTTP 404`) et configuration du middleware **CORS** pour l'application front-end.

## 🛠️ Stack technique

- **Langage** : Python 3
- **Framework** : FastAPI
- **Serveur ASGI** : Uvicorn
- **Client HTTP** : Requests

## 📍 Villes prises en charge

`Nice` • `Paris` • `Lyon` • `Gap` • `Seyne Les Alpes` • `Montréal` • `Pointe à pitre`

## ⚙️ Installation et lancement en local

pip install fastapi uvicorn requests
Lancer serveur : uvicorn main:app --reload

## 🔒 Configuration CORS

Le middleware `CORSMiddleware` de FastAPI est importé dans `main.py`.  
Si vous rencontrez un blocage CORS lors des appels depuis le front-end, ajoutez la configuration `app.add_middleware(CORSMiddleware, allow_origins=[...])` avec l'URL de votre interface (ex. `http://localhost:3000`).

### 1. Cloner le dépôt et accéder au dossier back-end

```bash
git clone <url-du-repo>
cd <nom-du-dossier-backend>


```
