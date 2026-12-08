import Lottie from 'lottie-react';
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import "./MeteoCard.css"
import Cloudy from '../lottie/Cloudy.json';
import Foggy from "../lottie/Foggy.json";
import Sun from "../lottie/Sun.json";
import Fog from "../lottie/Fog.json";
import Rain from "../lottie/Rain.json";
import Snow from "../lottie/Snow.json";
import Thunderstorm from "../lottie/Thunderstorm.json";
import Ciel from "../assets/ciel.png"
import Wind from "../lottie/Wind.json"
import thermometre from "../lottie/Thermometer.json"
import pourcentage from "../lottie/percentage.json"
import "./meteoJours.css"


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

}

function MeteoJours() {
  const [meteoData, setMeteoData] = useState(null);
  const [hourlyData, setHourlyData] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lottiePath, setLottiePath] = useState(null)
  const {ville} = useParams();

  useEffect(() => {
    const apiUrl = `http://localhost:8000/meteo?ville=${ville}`; 

    fetch(apiUrl)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        setMeteoData(data.daily[0]); // On prend les données du jour 1
        setHourlyData(data.hourly);
        setDailyData(data.daily);


        // 1. Récupérer le code météo du Back-end
        const code = data.daily[0].returncodenumber; // Assurez-vous que FastAPI renvoie 'weather_code'
        
        // 2. Trouver le chemin Lottie correspondant
        const path = LOTTIES_MAPPING[code] || null;
        setLottiePath(path); 
      })
      .catch(error => {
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
console.log("Daily data:", dailyData);

// --- Logique de filtrage ---
const today = new Date();
const todayStr = today.toLocaleDateString('fr-FR', {
  day: '2-digit', month: '2-digit', year: 'numeric'
});

const hourlyToday = hourlyData.filter(item => 
  item.datetime?.startsWith(todayStr)
);  

console.log("Hourly today:", hourlyToday);


// Formattage de la date
const formatDateFR = (dateStr) => {
  const date = new Date(dateStr);
  const formatted = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long"
  });

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

  return (
    <div className='meteoheure'>
        {dailyData.length > 0 ? (
        dailyData.map((item, index) => (
           <Link 
          to={`/jour/${ville}/${item.date}`}  // <-- Ici tu mets la route avec ville et date
          key={index} 
          value={item.date}
          className="link-jour" // optionnel pour CSS
        >
          <div className="box_jours" key={index}>
            <div>{formatDateFR(item.date)}</div>
            
      {item.returncodenumber != null && LOTTIES_MAPPING[item.returncodenumber]  ? (
            <Lottie
              className="pictogramme-j"
              animationData={LOTTIES_MAPPING[item.returncodenumber]}
              loop
              autoplay
            />
          ) : (
            <p>Icône non dispo pour le code : {item.returncodenumber}</p>
          )}

           <div>{item.weather}</div> 
            <div>{item.t_max}°C</div>
            <div>{item.t_min}°C</div>
          </div>
          </Link>
        ))
      ) : (
        <div>Aucune donnée disponible</div>
      )}
    </div>
  );
}

export default MeteoJours;