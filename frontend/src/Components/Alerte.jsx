import React, { useRef, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Alerte from "../lottie/Alerte.json";
import "./Alerte.css";
import Lottie from "lottie-react";

function AlerteComponent() {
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

  const reglesAlerte = [
    {
      id: "gel",
      test: (h) => h.temperature_2m < 0,
      message: "Risque de verglas",
    },
    {
      id: "canicule",
      test: (h) => h.temperature_2m > 30,
      message: "Forte chaleur",
    },
    {
      id: "vent",
      test: (h) => h.wind_speed_10m > 70,
      message: "Vent violent",
    },
  ];

  const alertesActives = hourlyData.reduce((acc, heure) => {
    reglesAlerte.forEach((regle) => {
      if (regle.test(heure)) {
        acc.push({
          id: `${regle.id}-${heure.datetime}`,
          heure: heure.datetime.split(" ")[1] || heure.datetime.slice(11, 16),
          message: regle.message,
        });
      }
    });
    return acc;
  }, []);

  return (
    <div className="Alerte">
      <h3 className="alert-title">Alertes pour {ville}</h3>
      <div className="alert-list">
        {alertesActives.length > 0 ? (
          alertesActives.map((alert, index) => (
            <div key={index} className="alert-item">
              <div className="alert-item-content">
                <Lottie
                  className="Lottie-alert"
                  animationData={Alerte}
                  loop
                  autoplay
                />
                <span>
                  {alert.heure} Heures {alert.message}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p>Aucune alerte météo pour cette journée.</p>
        )}
      </div>
    </div>
  );
}

export default AlerteComponent;
