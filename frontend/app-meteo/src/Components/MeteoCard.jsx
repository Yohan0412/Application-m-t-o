import Lottie from "lottie-react";
import React, { useRef, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./MeteoCard.css";
import AirQuality from "../lottie/Air Quality.json";
import Cloudy from "../lottie/Cloudy.json";
import Foggy from "../lottie/Foggy.json";
import Sun from "../lottie/Sun.json";
import Fog from "../lottie/Fog.json";
import Rain from "../lottie/Rain.json";
import Snow from "../lottie/Snow.json";
import Thunderstorm from "../lottie/Thunderstorm.json";
import Ciel from "../assets/ciel.png";
import Wind from "../lottie/Wind.json";
import thermometre from "../lottie/Thermometer.json";
import pourcentage from "../lottie/percentage.json";
import MeteoHeure from "./MeteoHeure";
import MeteoJours from "./meteoJours";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AlerteComponent from "./Alerte";

const LOTTIES_MAPPING = {
  0: Sun,
  1: Foggy,
  2: Cloudy,
  3: Cloudy,
  45: Fog,
  48: Fog,
  51: Fog,
  53: Fog,
  55: Fog,
  61: Rain,
  63: Rain,
  65: Rain,
  71: Snow,
  73: Snow,
  75: Snow,
  80: Rain,
  81: Rain,
  82: Rain,
  85: Snow,
  95: Thunderstorm,
  99: Thunderstorm,
};

function MeteoCard() {
  const [meteoData, setMeteoData] = useState(null);
  const [hourlyData, setHourlyData] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lottiePath, setLottiePath] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const { ville } = useParams();
  const alertedRef = useRef(false);

  useEffect(() => {
    const apiUrl = `http://localhost:8000/meteo?ville=${ville}`;

    fetch(apiUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        setMeteoData(data.daily[0]); // On prend les données du jour 1
        setHourlyData(data.hourly);
        setDailyData(data.daily);
        setAirQuality(data.air_quality);

        // 1. Récupérer le code météo du Back-end
        const code = data.daily[0].returncodenumber; // Assurez-vous que FastAPI renvoie 'weather_code'

        // 2. Trouver le chemin Lottie correspondant
        const path = LOTTIES_MAPPING[code] || null;
        setLottiePath(path);
        // const tempsFroid = data.daily[0](h => h.t_min < 4);
        //     if (tempsFroid && !alertedRef.current) {
        //       toast.error(`❄️ Alerte : température basse détectée (<4°C) à ${ville}`);
        //       alertedRef.current = true;
        //     }
      })
      .catch((error) => {
        console.error("Échec de la liaison back-front:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [ville]);

  if (loading) {
    return <div>Chargement des données météo...</div>;
  }

  if (!meteoData) {
    return <div>Erreur lors de la connexion au back-end.</div>;
  }

  const firstHumidity = hourlyData[0].relative_humidity_2m;

  console.log("Météo data:", meteoData);
  console.log("Hourly data:", hourlyData);
  console.log(firstHumidity);
  console.log("Air quality:", airQuality);
  console.log("traget:", dailyData[0]);

  // 1. Récupérer l'heure actuelle au format "HH:00" (ex: "17:00")
  const currentHour = new Date().getHours().toString().padStart(2, "0") + ":00";

  // 2. Trouver l'élément dans votre tableau qui contient cette heure
  const currentWeatherData = hourlyData.find((item) =>
    item.datetime.includes(currentHour),
  );

  const getAqiColor = (aqi) => {
    if (aqi <= 20) return "#50f0e6"; // Turquoise
    if (aqi <= 40) return "#50ccaa"; // Vert
    if (aqi <= 60) return "#f0e641"; // Jaune
    if (aqi <= 80) return "#ff5050"; // Rouge
    return "#960032"; // Pourpre
  };

  const tempsFroid = dailyData[0].t_min < 4; // Vérifie seulement le premier jour

  if (tempsFroid && !alertedRef.current) {
    toast.error(`❄️ Alerte : Attention risque de verglas (<4°C) à ${ville}`);
    alertedRef.current = true;
  }

  return (
    <div
      className="Meteocard"
      style={{ backgroundImage: `url(${Ciel})`, height: "auto" }}
    >
      <h1 className="ville">Météo de {ville}</h1>

      <h1 className="sous_title">Météo Actuelle</h1>
      <h3 className="sous_title">Date: {meteoData.date}</h3>
      <div className="card">
        <div className="gauche">
          <section>
            {lottiePath ? (
              <Lottie
                className="pictogramme"
                // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
                animationData={lottiePath}
                loop={true}
                autoplay={true}
              />
            ) : (
              <p>
                Icône non disponible pour le code : {meteoData.returncodenumber}
              </p>
            )}
          </section>
          <h2 className="meteostatus">{meteoData.weather}</h2>
        </div>

        <div className="droite">
          <div className="wind">
            <Lottie
              className="picto"
              // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
              animationData={AirQuality}
              loop={true}
              autoplay={true}
            />
            <h3
              className="infos aqi-badge"
              style={{ "--aqi-color": getAqiColor(airQuality.aqi) }}
            >
              IQA: {airQuality.aqi}
            </h3>
          </div>
          <div className="wind">
            <Lottie
              className="picto"
              // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
              animationData={thermometre}
              loop={true}
              autoplay={true}
            />
            <h3 className="infos">
              {meteoData.t_min} °C / {meteoData.t_max}°C
            </h3>
          </div>
          <div className="wind">
            <Lottie
              className="picto"
              // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
              animationData={Wind}
              loop={true}
              autoplay={true}
            />
            <h3 className="infos">
              Vitesse du vent : {currentWeatherData.windspeed} kmh
            </h3>
          </div>
          <div className="wind">
            <Lottie
              className="picto"
              // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
              animationData={pourcentage}
              loop={true}
              autoplay={true}
            />
            <h3 className="infos">
              Probabilité de précipitation :{" "}
              {currentWeatherData.precipitation_probability} %
            </h3>
          </div>
          <div className="wind">
            <Lottie
              className="picto"
              // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
              animationData={pourcentage}
              loop={true}
              autoplay={true}
            />
            <h3 className="infos">
              Taux d'humidité : {currentWeatherData.relative_humidity_2m} %
            </h3>
          </div>
        </div>
      </div>
      <h1 className="title_card1">Prévisions 24h</h1>
      <div className="Heures">
        <MeteoHeure />
      </div>
      <h1 className="title_card1">Prévisions 7 jours</h1>
      <div className="heures">
        <MeteoJours />
      </div>
    </div>
  );
}

export default MeteoCard;
