import React, { useState, useEffect } from 'react';
import {  useParams } from 'react-router-dom';
import Cloudy from '../lottie/Cloudy.json';
import Foggy from "../lottie/Foggy.json";
import Sun from "../lottie/Sun.json";
import Fog from "../lottie/Fog.json";
import Rain from "../lottie/Rain.json";
import Snow from "../lottie/Snow.json";
import Thunderstorm from "../lottie/Thunderstorm.json";
import "./Card.rotative.css"
import Lottie from 'lottie-react';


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
  95: Thunderstorm,
  99: Thunderstorm,

}

function MeteoHeureDate() {
  const [flipped, setFlipped] = useState(false);
  const {ville, date} = useParams();
  const [meteoData, setMeteoData] = useState(null);
  const [hourlyData, setHourlyData] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lottiePath, setLottiePath] = useState(null)


  useEffect(() => {
    const apiUrl = `http://localhost:8000/meteo?ville=${ville}&/${date}`; 

    fetch(apiUrl)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        // 1. On transforme "2026-02-01" en ["2026", "02", "01"]
  const [year, month, day] = date.split('-');
  
  // 2. On reconstruit au format "01/02/2026"
  const dateAuFormatFR = `${day}/${month}/${year}`;

  // 3. Maintenant on peut filtrer les données horaires !
  const filteredHours = data.hourly.filter(item => 
    item.datetime.startsWith(dateAuFormatFR)
  );

        setHourlyData(filteredHours);
        
        setMeteoData(data.daily[date]); 
        
        setDailyData(data.daily);

        // Sélection du jour
const jourSelectionne = data.daily.find(item => item.date === date) || data.daily[0];
setMeteoData(jourSelectionne);
console.log("Jour selectionné:", jourSelectionne);




        // 1. Récupérer le code météo du Back-end
        const code = jourSelectionne.returncodenumber; // Assurez-vous que FastAPI renvoie 'weather_code'
        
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
const todayStr = today.toLocaleDateString('fr-FR', {
  day: '2-digit', month: '2-digit', year: 'numeric'
});

const hourlyToday = hourlyData.filter(item => 
  item.datetime?.startsWith(todayStr)
);  

console.log("Hourly today:", hourlyToday);

// 1. Récupérer l'heure actuelle au format "HH:00" (ex: "17:00")
const currentHour = new Date().getHours().toString().padStart(2, '0') + ':00';

// 2. Trouver l'élément dans votre tableau qui contient cette heure
const currentWeatherData = hourlyData.find(item => item.datetime.includes(currentHour));


const getUVMessage = (uv) => {
  if (uv >= 11) return { text: "Risque Extrême ⚠️", color: "#9b59b6" };
  if (uv >= 8) return { text: "Risque Très Élevé 🔴", color: "#e74c3c" };
  if (uv >= 6) return { text: "Risque Élevé 🟠", color: "#e67e22" };
  if (uv >= 3) return { text: "Risque Modéré 🟡", color: "#f1c40f" };
  return { text: "Faible 🟢", color: "#28a745" };
};




  return (
    <div className='meteoheure'>
        {hourlyData.length > 0 ? (
        hourlyData.map((item, index) => (
          <div className="box_heure" key={index}>
            <div>{item.datetime.slice(11, 16)}</div>
            
      {item.returncodenumber !== undefined && LOTTIES_MAPPING[item.returncodenumber] ? (
            <Lottie
              className="pictogramme-h"
              animationData={LOTTIES_MAPPING[item.returncodenumber]}
              loop
              autoplay
            />
          ) : (
            <p>Icône non dispo pour le code : {item.returncodenumber}</p>
          )}

           <div>{item.weather}</div> 
            <div>{item.temperature_2m}°C</div>
            <div>{item.precipitation_probability} %</div>
          </div>
        ))
      ) : (
        <div>Aucune donnée disponible</div>
      )}
      
    </div>
  
  );
}

export default MeteoHeureDate;