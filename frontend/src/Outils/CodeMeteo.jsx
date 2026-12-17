import Cloudy from "../lottie/Cloudy.json";
import Foggy from "../lottie/Foggy.json";
import Sun from "../lottie/Sun.json";
import Fog from "../lottie/Fog.json";
import Rain from "../lottie/Rain.json";
import Snow from "../lottie/Snow.json";
import Thunderstorm from "../lottie/Thunderstorm.json";


export const LOTTIES_MAPPING = {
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
  86: Snow,
  95: Thunderstorm,
  99: Thunderstorm,
};

export function getWeatherLottie(weatherCode) {
  return LOTTIES_MAPPING[weatherCode] || Sun; // Default to Sun if code not found
}