# 🌦️ Application Météo Full-Stack

Application web de consultation météorologique et de qualité de l'air combinant une interface **React** dynamique et une API REST **Python / FastAPI** connectée aux données **Open-Meteo**.

## ✨ Fonctionnalités principales

- **Prévisions complètes** : météo horaire et prévisions sur la semaine pour une sélection de villes (Gap, Nice, Paris, Lyon, Seyne-les-Alpes, Montréal, Pointe-à-Pitre).
- **Indicateurs détaillés** : températures min/max, vitesse du vent, précipitations, indice UV et qualité de l'air (AQI européen, PM2.5, PM10).
- **Alertes & interface animée** : mise en avant des vigilances météo et illustrations animées via Lottie.
- **Agrégation côté serveur** : récupération, traduction et normalisation des données depuis deux endpoints Open-Meteo.

## 🧱 Architecture du projet

```text
meteo/
├── backend/        # API REST Python (FastAPI) — voir backend/README.md
├── frontend/       # Interface utilisateur (React) — voir frontend/README.md
└── README.md       # Documentation générale
```
