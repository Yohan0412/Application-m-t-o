import { BrowserRouter as Router, Route, Routes, BrowserRouter } from 'react-router-dom';
import React from 'react';
import Home from "../Pages/Home";
import MeteoCard from '../Components/MeteoCard';
import MeteoHeure from '../Components/MeteoHeure';
import MeteoJours from '../Components/meteoJours';
import MeteoTotal from '../Pages/MeteoTotal';

function AppRouter() {
  return (

    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/meteo/:ville" element={<MeteoCard />} />
        <Route path="/meteoHeure/:ville/" element={<MeteoHeure />} />
        <Route path="/meteoJours/:ville" element={<MeteoJours />} />
        <Route path="/jour/:ville/:date" element={<MeteoTotal />} />
      </Routes>
    </Router>
  );
}

export default AppRouter;