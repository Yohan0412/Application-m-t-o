import React, { useRef, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Cloudy from "../lottie/Cloudy.json";
import Foggy from "../lottie/Foggy.json";
import Sun from "../lottie/Sun.json";
import Fog from "../lottie/Fog.json";
import Rain from "../lottie/Rain.json";
import Snow from "../lottie/Snow.json";
import Thunderstorm from "../lottie/Thunderstorm.json";
import "./MeteoTotal.css";
import CardRotative from "../Components/CardRotative";
import MeteoHeureDate from "../Components/MeteoHeureDate";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  ResponsiveContainer,
} from "recharts";
import AlerteComponent from "../Components/Alerte";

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
  77: Snow,
  80: Rain,
  81: Rain,
  82: Rain,
  85: Snow,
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

        // 1. Récupérer le code météo du Back-end
        const code = data.daily[0].returncodenumber; // Assurez-vous que FastAPI renvoie 'weather_code'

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

  // const firstHumidity = hourlyData[0].relative_humidity_2m;

  console.log("Météo data:", meteoData);
  console.log("Hourly data:", hourlyData);
  // console.log(firstHumidity);
  // console.log("Daily data:", dailyData);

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

  // Formattage de la date
  const formatDateFR = (dateStr) => {
    const date = new Date(dateStr);
    const formatted = date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    });

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  if (loading) {
    return <div>Chargement des données météo...</div>;
  }

  if (!meteoData) {
    return <div>Erreur lors de la connexion au back-end.</div>;
  }

  return (
    <div className="meteototal">
      <h1 className="title_detail">Météo Détaillée</h1>
      <h2 className="date_detail">
        {formatDateFR(meteoData.date)} à {ville}
      </h2>
      <div>
        <CardRotative
          meteoData={meteoData}
          dailyData={dailyData}
          lottiePath={lottiePath}
          hourlyData={hourlyData}
          date={date}
          ville={ville}
        />
      </div>
      <div className="Heures">
        <MeteoHeureDate
          meteoData={meteoData}
          dailyData={dailyData}
          lottiePath={lottiePath}
          hourlyData={hourlyData}
          date={date}
          ville={ville}
        />
      </div>
      <div style={{ width: "100%", height: 300, marginBottom: "20px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hourlyData}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="white" stopOpacity={0.8} />
                <stop offset="95%" stopColor="white" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="datetime"
              tickFormatter={(str) => str.slice(11, 16)}
              minTickGap={30}
              tick={{ fill: "white" }}
            />
            <YAxis
              unit="°"
              domain={["auto", "auto"]}
              tick={{ fill: "white" }}
            />
            <Tooltip
              labelFormatter={(value) =>
                `Heure : ${String(value || "").slice(11, 16)}`
              }
              formatter={(value) => [`${value} °C`, "Température"]}
              contentStyle={{
                backgroundColor: "#0f172a",
                borderColor: "#334155",
                borderRadius: "8px",
                color: "#fff",
                padding: "8px 12px",
              }}
              itemStyle={{ color: "#94a3b8" }}
              labelStyle={{ color: "#94a3b8", marginBottom: "4px" }}
            />
            <Area
              type="monotone"
              dataKey="temperature_2m"
              stroke="white"
              fillOpacity={1}
              fill="url(#colorTemp)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <AlerteComponent />
    </div>
  );
}

export default MeteoTotal;
