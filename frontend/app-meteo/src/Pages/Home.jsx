import React, { useState } from "react";
import "./Home.css";
import montagne from "../assets/montagne.webp";
import mer from "../assets/mer.jpg";
import { useNavigate } from "react-router-dom";
import Menu from "../Components/Menu";
import paca from "../assets/PACA.png";

function Home() {
  const [ville, setVille] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(ville);
    navigate(`meteo/${encodeURIComponent(ville)}`);
  };

  return (
    <div className="home">
     <Menu />
      {/* Background split */}
      <div className="left" style={{ backgroundImage: `url(${montagne})` }}></div>
      <div className="right" style={{ backgroundImage: `url(${mer})` }}></div>
      
      {/* Contenu au-dessus */}
      <div className="overlay">
        <h1>Météo PACA</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Choisissez votre ville"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
          />
          <button type="submit">Envoyer</button>
        </form>
      </div>
      <div className="paca-container">
          <img className="paca" src={paca} alt="PACA" />
        </div>
    </div>
  );
}

export default Home;
