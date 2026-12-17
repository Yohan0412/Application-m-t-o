import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Cloudy from "../lottie/Cloudy.json";
import Foggy from "../lottie/Foggy.json";
import Sun from "../lottie/Sun.json";
import Fog from "../lottie/Fog.json";
import Rain from "../lottie/Rain.json";
import Snow from "../lottie/Snow.json";
import Thunderstorm from "../lottie/Thunderstorm.json";
import "./Card.rotative.css";
import Lottie from "lottie-react";
import Moon from "../lottie/moon.json";
import sun from "../lottie/Sun.json";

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
  66: Rain,
  71: Snow,
  73: Snow,
  75: Snow,
  77: Snow,
  80: Rain,
  81: Rain,
  82: Rain,
  85: Snow,
  86: Snow,
  95: Thunderstorm,
  99: Thunderstorm,
};

function MeteoTotal() {
  const [flipped, setFlipped] = useState(false);
  const { ville, date } = useParams();
  const [meteoData, setMeteoData] = useState(null);
  const [hourlyData, setHourlyData] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lottiePath, setLottiePath] = useState(null);

  useEffect(() => {
    const apiUrl = `http://localhost:8000/meteo?ville=${ville}&/${date}`;

    fetch(apiUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        // 1. On transforme "2026-02-01" en ["2026", "02", "01"]
        const [year, month, day] = date.split("-");

        // 2. On reconstruit au format "01/02/2026"
        const dateAuFormatFR = `${day}/${month}/${year}`;

        // 3. Maintenant on peut filtrer les données horaires !
        const filteredHours = data.hourly.filter((item) =>
          item.datetime.startsWith(dateAuFormatFR),
        );

        setHourlyData(filteredHours);

        setMeteoData(data.daily[date]);

        setDailyData(data.daily);

        // Sélection du jour
        const jourSelectionne =
          data.daily.find((item) => item.date === date) || data.daily[0];
        setMeteoData(jourSelectionne);
        console.log("Jour selectionné:", jourSelectionne);

        // 1. Récupérer le code météo du Back-end
        const code = jourSelectionne.returncodenumber; // Assurez-vous que FastAPI renvoie 'weather_code'

        // 2. Trouver le chemin Lottie correspondant
        const path = LOTTIES_MAPPING[code] || null;
        setLottiePath(path);
      })
      .catch((error) => {
        console.error("Échec de la liaison back-front:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [ville, date]);

  if (loading) {
    return <div>Chargement des données météo...</div>;
  }

  if (!meteoData) {
    return <div>Erreur lors de la connexion au back-end.</div>;
  }

  const firstHumidity = hourlyData[0].relative_humidity_2m;

  console.log("Météo data:", meteoData);
  console.log("Hourly data:", hourlyData);
  // console.log(firstHumidity);
  console.log("Daily data:", dailyData);

  // --- Logique de filtrage ---
  const today = new Date();
  const todayStr = today.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const hourlyToday = hourlyData.filter((item) =>
    item.datetime?.startsWith(todayStr),
  );

  console.log("Hourly today:", hourlyToday);

  // 1. Récupérer l'heure actuelle au format "HH:00" (ex: "17:00")
  const currentHour = new Date().getHours().toString().padStart(2, "0") + ":00";

  // 2. Trouver l'élément dans votre tableau qui contient cette heure
  const currentWeatherData = hourlyData.find((item) =>
    item.datetime.includes(currentHour),
  );

  const getUVMessage = (uv) => {
    if (uv >= 11) return { text: "Risque Extrême ⚠️", color: "#9b59b6" };
    if (uv >= 8) return { text: "Risque Très Élevé 🔴", color: "#e74c3c" };
    if (uv >= 6) return { text: "Risque Élevé 🟠", color: "#e67e22" };
    if (uv >= 3) return { text: "Risque Modéré 🟡", color: "#f1c40f" };
    return { text: "Faible 🟢", color: "#28a745" };
  };

  const uvInfo = getUVMessage(meteoData.uv_index_max);

  return (
    <div className="meteototal">
      <div
        className={`flip-card ${flipped ? "is-flipped" : ""}`}
        onClick={() => setFlipped(!flipped)}
      >
        <div className="flip-card-inner">
          {/* FACE AVANT : Résumé */}
          <div className="flip-card-front">
            <div className="lottie-container">
              {" "}
              {lottiePath ? (
                <Lottie
                  className="flip"
                  // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
                  animationData={lottiePath}
                  loop={true}
                  autoplay={true}
                />
              ) : (
                <p>
                  Icône non disponible pour le code :{" "}
                  {meteoData.returncodenumber}
                </p>
              )}
            </div>
            <div className="flip-card-back"></div>
            <h3>{meteoData.weather}</h3>
            <div className="temp-container">
              <p className="temp-main">{meteoData.t_min}°C</p>
              <p className="temp-main">{meteoData.t_max}°C</p>
            </div>
            <p>Cliquez pour plus de détails</p>
          </div>

          {/* FACE ARRIÈRE : Détails */}
          <div className="flip-card-back">
            <ul className="details-list">
              <li className="temp-back">
                Vent max: {currentWeatherData.windspeed} km/h
              </li>
              <li style={{ color: uvInfo.color }} className="temp-back">
                IndiceUV max: {meteoData.uv_index_max}
              </li>
              <li className="temp-back">Humidité: {firstHumidity}%</li>
              <li className="temp-back">
                Proba Précipitations Max:{" "}
                {meteoData.precipitation_probability_max}%
              </li>
              <li className="temp-back">
                Précipitations pluie: {meteoData.rain_sum}mm
              </li>
              <li className="temp-back">
                Précipitations Neige: {meteoData.snowfall_sum}cm
              </li>
              <li className="temp-back">
                Somme Précipitations Max: {meteoData.precipitation_sum}mm
              </li>
              <div className="heure_journuit">
                <li className="temp-back">
                  {" "}
                  <Lottie
                    className="planete"
                    // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
                    animationData={sun}
                    loop={true}
                    autoplay={true}
                  />{" "}
                  {meteoData.sunrise.slice(11, 16)}
                </li>
                <li className="temp-back">
                  {" "}
                  <Lottie
                    className="planete"
                    // Le chemin/URL (lottiePath) est utilisé ici comme 'animationData'
                    animationData={Moon}
                    loop={true}
                    autoplay={true}
                  />{" "}
                  {meteoData.sunset.slice(11, 16)}
                </li>
              </div>
            </ul>
            <p className="tap-hint">Retourner</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MeteoTotal;
