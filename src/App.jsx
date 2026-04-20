import axios from "axios";
import React, { useState, useEffect } from "react";

const App = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState("C");

  const API_KEY = import.meta.env.VITE_API_KEY;

  // 🌡 Temp convert
  const convertTemp = (temp) => {
    return unit === "C" ? temp : (temp * 9) / 5 + 32;
  };

  // 🌬 Wind convert
  const convertWind = (speed) => {
    return unit === "C"
      ? (speed * 3.6).toFixed(1) + " km/h"
      : (speed * 2.237).toFixed(1) + " mph";
  };

  // 🌍 Get weather by city
  const getWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      );

      setWeather(res.data);
      setError("");
    } catch (err) {
      setWeather(null);
      setError(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  // 🌍 Get weather by GPS
  const getLocationWeather = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const res = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
          );

          setWeather(res.data);
          setError("");
        } catch (err) {
          setError("Location fetch failed");
        }
        setLoading(false);
      },
      () => {
        setError("Permission denied");
        setLoading(false);
      }
    );
  };

  // 🚀 Auto load on first render
  useEffect(() => {
    getLocationWeather();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center">
      <div className="bg-white/20 backdrop-blur-lg shadow-xl rounded-2xl p-8 w-[350px] text-center text-white">

        <h1 className="text-3xl font-bold mb-6">🌤 Weather App</h1>

        {/* Input */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={city}
            placeholder="Enter city..."
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && getWeather()}
            className="w-full px-4 py-2 rounded-lg text-black outline-none"
          />
          <button
            onClick={getWeather}
            className="bg-yellow-400 hover:bg-yellow-500 px-4 py-2 rounded-lg text-black font-semibold"
          >
            🔍
          </button>
        </div>

        {/* 📍 Location Button */}
        <button
          onClick={getLocationWeather}
          className="bg-green-400 hover:bg-green-500 px-4 py-2 rounded-lg text-black font-semibold mb-3"
        >
          📍 Use My Location
        </button>

        {/* Loading */}
        {loading && <p className="text-yellow-200">Loading...</p>}

        {/* Error */}
        {error && (
          <p className="text-red-300 font-semibold mb-3">{error}</p>
        )}

        {/* Weather */}
        {weather && (
          <div className="mt-4">
            <h2 className="text-2xl font-bold">{weather.name}</h2>

            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt="weather icon"
              className="mx-auto"
            />

            <p className="text-lg capitalize">
              {weather.weather[0].description}
            </p>

            <h3 className="text-5xl font-bold my-3">
              {convertTemp(weather.main.temp).toFixed(1)}°{unit}
            </h3>

            {/* Toggle */}
            <button
              onClick={() => setUnit(unit === "C" ? "F" : "C")}
              className="bg-gray-200 text-black px-3 py-1 rounded-lg mt-2"
            >
              Switch to °{unit === "C" ? "F" : "C"}
            </button>

            <div className="flex justify-between mt-4 text-sm">
              <p>💧 Humidity: {weather.main.humidity}%</p>
              <p>🌬 Wind: {convertWind(weather.wind.speed)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;