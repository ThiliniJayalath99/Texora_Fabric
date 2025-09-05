import { useEffect, useState } from "react";
import { savePreferences, getRecommendations } from "../lib/api";
import { motion } from "framer-motion";
import { User, Recommendation } from "../types";
import { getCurrentWeather } from "../lib/api";
import Reports from "./Reports";
import LocationPickerModal from "../components/LocationPickerModal";
import AIAgentRecommendations from "../components/AIAgentRecommendations";
import { useAuth } from "../hooks/useAuth";
import { useDispatch, useSelector } from 'react-redux';
import { setRecommendations, setRecommendationContext } from '../store/recommendationSlice';
import { updateUserProfile, fetchUserProfile, updateUserPreferences } from '../store/userSlice';
import { AppDispatch, RootState } from '../store';
import { garmentOptions, fiberOptions, weaveOptions } from '../constants/options';
import NoRecommendations from '../components/NoRecommendations';
import { useNotification } from '../hooks/useNotification';
import FeedbackTable from '../components/FeedbackTable';

export default function Dashboard() {
  const { user, fetchUser } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const { showError, showSuccess } = useNotification();
  const recommendationsState = useSelector((state: RootState) => state.recommendations);
  const { recommendations: recs, garmentType, temperature: tempC, humidity, windSpeed } = recommendationsState;
  const { preferred_fibers: preferredFibers, preferred_weaves: preferredWeaves } = user?.preferences || { preferred_fibers: [], preferred_weaves: [] };
  const [lat, setLat] = useState<number | "">(6.9271);
  const [lon, setLon] = useState<number | "">(79.8612);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [browserLat, setBrowserLat] = useState<number | undefined>(undefined);
  const [browserLon, setBrowserLon] = useState<number | undefined>(undefined);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setBrowserLat(position.coords.latitude);
          setBrowserLon(position.coords.longitude);
          if (lat === "") setLat(position.coords.latitude);
          if (lon === "") setLon(position.coords.longitude);
        },
        (error) => {
          console.error("Error getting user location:", error);
        }
      );
    }
  }, []);

  const onSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await dispatch(updateUserPreferences({ preferred_fibers: preferredFibers, preferred_weaves: preferredWeaves }));
      showSuccess("Preferences saved successfully!");
    } catch (error: any) {
      showError(error.message || "Failed to save preferences.");
    }
  };

  const onRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!garmentType) {
      showError("Please select a garment type.");
      return;
    }
    setIsLoadingRecommendations(true);
    try {
      const payload = {
        garment_type: garmentType,
        preferences: { preferred_fibers: user.preferences.preferred_fibers, preferred_weaves: user.preferences.preferred_weaves },
        climate: { temp_c: tempC, humidity },
      };
      const data = await getRecommendations(payload);
      dispatch(setRecommendations(data));
      dispatch(setRecommendationContext({
        ...recommendationsState, // Spread existing state
        garmentType,
        temperature: tempC,
        humidity,
        windSpeed,
      }));
    } catch (error: any) {
      showError(error.message || "Failed to get recommendations.");
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  const onClearPrefs = async () => {
    if (!user) return;
    try {
      await dispatch(updateUserPreferences({ preferred_fibers: [], preferred_weaves: [] }));
      showSuccess("Preferences cleared successfully!");
    } catch (error: any) {
      showError(error.message || "Failed to clear preferences.");
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow mb-4">
        <div className="flex flex-col md:flex-row items-end gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              Latitude
            </label>
            <input
              type="number"
              value={lat}
              onChange={(e) =>
                setLat(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="6.9271"
              className="mt-1 block w-44 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              Longitude
            </label>
            <input
              type="number"
              value={lon}
              onChange={(e) =>
                setLon(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="79.8612"
              className="mt-1 block w-44 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md"
            />
          </div>
          <button
            type="button"
            onClick={async () => {
              if (lat === "" || lon === "") {
                return showError("Set latitude and longitude");
              }
              try {
                const w = await getCurrentWeather(lat as number, lon as number);
                dispatch(setRecommendationContext({
                  ...recommendationsState, // Spread existing state
                  garmentType, // Keep existing garmentType if not changed by weather
                  temperature: w.temperature_c,
                  humidity: w.relative_humidity,
                  windSpeed: w.windspeed,
                }));
              } catch {
                showError("Failed to fetch weather");
              }
            }}
            className="h-10 px-4 rounded-md bg-indigo-600 text-white"
          >
            Use Live Weather
          </button>
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            className="h-10 px-4 rounded-md bg-blue-600 text-white"
          >
            Select on Map
          </button>
        </div>
      </div>
      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelectLocation={(selectedLat, selectedLng) => {
          setLat(selectedLat);
          setLon(selectedLng);
          setIsLocationModalOpen(false);
        }}
        initialLat={typeof lat === 'number' ? lat : browserLat}
        initialLng={typeof lon === 'number' ? lon : browserLon}
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 z-0">
          <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Fabric Recommendations
            </h2>
            {isLoadingRecommendations ? (
              <div className="flex justify-center items-center h-48">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
                <p className="ml-4 text-gray-600 dark:text-gray-300">Loading recommendations...</p>
              </div>
            ) : recs.length > 0 ? (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {recs.map((r, idx) => (
                  <motion.div
                    key={idx}
                    className="bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                  >
                    <div className="flex items-center">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {r.fabric}
                      </h3>
                    </div>
                    {r.image_base64 && (
                      <div className="mt-4">
                        <img
                          src={`data:image/jpeg;base64,${r.image_base64}`}
                          alt={r.fabric}
                          className="w-full h-48 object-cover rounded-md"
                        />
                      </div>
                    )}
                    <div className="flex items-center mt-2">
                      <span className="px-2 py-1 text-xs font-semibold text-white bg-indigo-500 rounded-full">
                        {r.fiber}
                      </span>
                      <span className="ml-2 px-2 py-1 text-xs font-semibold text-white bg-green-500 rounded-full">
                        {r.weave}
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l3 3a1 1 0 001.414-1.414L11 9.586V6z" clipRule="evenodd" />
                        </svg>
                        <p>Warmth: {r.warmth.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M11 3.055A9.001 9.001 0 1020 11H13V3.055z" />
                          <path d="M11 3.055A9.001 9.001 0 1020 11H13V3.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 4.055A8.001 8.001 0 1019 11H12V4.055z" />
                          <path d="M11 4.055A8.001 8.001 0 1019 11H12V4.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 5.055A7.001 7.001 0 1018 11H11V5.055z" />
                          <path d="M11 5.055A7.001 7.001 0 1018 11H11V5.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 6.055A6.001 6.001 0 1017 11H11V6.055z" />
                          <path d="M11 6.055A6.001 6.001 0 1017 11H11V6.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 7.055A5.001 5.001 0 1016 11H11V7.055z" />
                          <path d="M11 7.055A5.001 5.001 0 1016 11H11V7.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 8.055A4.001 4.001 0 1015 11H11V8.055z" />
                          <path d="M11 8.055A4.001 4.001 0 1015 11H11V8.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 9.055A3.001 3.001 0 1014 11H11V9.055z" />
                          <path d="M11 9.055A3.001 3.001 0 1014 11H11V9.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 10.055A2.001 2.001 0 1013 11H11V10.055z" />
                          <path d="M11 10.055A2.001 2.001 0 1013 11H11V10.055z" stroke="#fff" strokeWidth="0.5" />
                          <path d="M11 11.055A1.001 1.001 0 1012 11H11V11.055z" />
                          <path d="M11 11.055A1.001 1.001 0 1012 11H11V11.055z" stroke="#fff" strokeWidth="0.5" />
                        </svg>
                        <p>Breathability: {r.breathability.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <p>Sustainability: {r.sustainability.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-purple-500" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                          <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                        <p>Garment Types: {r.garment_types}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        <p>GSM: {r.gsm.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-teal-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7a1 1 0 011.414-1.414L10 14.586l6.293-6.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <p>Moisture Wicking: {r.moisture_wicking.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 110-6 3 3 0 010 6z" />
                        </svg>
                        <p>UV Protection: {r.uv_protection.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M11.49 3.17C10.79 2.47 9.21 2.47 8.51 3.17L2.49 9.19C1.8 9.88 1.8 11.12 2.49 11.81L8.51 17.83C9.21 18.53 10.79 18.53 11.49 17.83L17.51 11.81C18.2 11.12 18.2 9.88 17.51 9.19L11.49 3.17zM10 11a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                        </svg>
                        <p>Durability: {r.durability.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-pink-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-2-6a1 1 0 00-1 1v3a1 1 0 002 0V9a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <p>Comfort: {r.comfort.toFixed(2)}</p>
                      </div>
                    </div>
                    
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <NoRecommendations />
            )}
          </div>
        </div>
        <div>
          {user && (
            <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Your Preferences
              </h2>
              <form onSubmit={onSavePrefs} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="gender"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Gender
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    value={user?.gender || ""}
                    onChange={(e) =>
                      dispatch(updateUserProfile({ gender: e.target.value, age: user?.age || 0 }))
                    }
                  >
                    <option value="">-- Select Gender --</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="age"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Age
                  </label>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                    value={user?.age || ""}
                    onChange={(e) =>
                      dispatch(updateUserProfile({ gender: user?.gender || '', age: Number(e.target.value) }))
                    }
                  />
                </div>
                <div>
                  <label
                    htmlFor="preferred_fibers"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200 flex items-center"
                  >
                    Preferred Fibers
                    {user?.preferences?.preferred_fibers?.[0] && (
                      <span className="ml-2 w-2 h-2 bg-indigo-500 rounded-full"></span>
                    )}
                  </label>
                  <select
                    id="preferred_fibers"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    value={preferredFibers?.[0] || ""}
                    onChange={(e) =>
                      dispatch(updateUserPreferences({ preferred_fibers: e.target.value ? [e.target.value] : [], preferred_weaves: preferredWeaves }))
                    }
                  >
                    <option value="">-- Select Fiber --</option>
                    {fiberOptions.map((f) => (
                      <option key={f} value={f.toLowerCase()}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="preferred_weaves"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200 flex items-center"
                  >
                    Preferred Weaves
                    {user?.preferences?.preferred_weaves?.[0] && (
                      <span className="ml-2 w-2 h-2 bg-green-500 rounded-full"></span>
                    )}
                  </label>
                  <select
                    id="preferred_weaves"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    value={preferredWeaves?.[0] || ""}
                    onChange={(e) =>
                      dispatch(updateUserPreferences({ preferred_fibers: preferredFibers, preferred_weaves: e.target.value ? [e.target.value] : [] }))
                    }
                  >
                    <option value="">-- Select Weave --</option>
                    {weaveOptions.map((w) => (
                      <option key={w} value={w.toLowerCase()}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={onClearPrefs}
                  className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 mt-2"
                >
                  Clear Preferences
                </button>
              </form>
            </div>
          )}
          <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-md p-6 mt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Get Recommendations
            </h2>
            <form onSubmit={onRecommend} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="garment_type"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  Garment Type
                </label>
                <select
                  id="garment_type"
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={garmentType || ""}
                  onChange={(e) => dispatch(setRecommendationContext({ ...recommendationsState, garmentType: e.target.value }))}
                >
                  <option value="" disabled>-- Select Garment Type --</option>
                  {garmentOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="temp_c"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  Temperature (°C)
                </label>
                <input
                  type="number"
                  id="temp_c"
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  value={tempC}
                  onChange={(e) => dispatch(setRecommendationContext({ ...recommendationsState, temperature: Number(e.target.value) }))}
                />
              </div>
              <div>
                <label
                  htmlFor="humidity"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  Humidity (%)
                </label>
                <input
                  type="number"
                  id="humidity"
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  value={humidity}
                  onChange={(e) => dispatch(setRecommendationContext({ ...recommendationsState, humidity: Number(e.target.value) }))}
                />
              </div>
              <div>
                <label
                  htmlFor="windspeed"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  Wind Speed (m/s)
                </label>
                <input
                  type="number"
                  id="windspeed"
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  value={windSpeed}
                  onChange={(e) => dispatch(setRecommendationContext({ ...recommendationsState, windSpeed: Number(e.target.value) }))}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoadingRecommendations}
              >
                {isLoadingRecommendations ? "Loading..." : "Get Recommendations"}
              </button>
            </form>
          </div>
        </div>
      </div>
      {recs?.length ? <Reports recs={recs} /> : <></>}
      {/* {recs?.length ? <AIAgentRecommendations cardData={recs} /> : <></>} */}
      <div className="mt-4">
        <button
          onClick={exportToCsv}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={recs.length === 0}
        >
          Export Recommendations to CSV
        </button>
      </div>
      <div className="mt-8">
        <FeedbackTable />
      </div>
    </>
  );

  function exportToCsv() {
    if (recs.length === 0) return;

    const headers = Object.keys(recs[0]).join(',');
    const csvContent = recs.map(r => Object.values(r).join(',')).join('\n');
    const fullCsv = `${headers}\n${csvContent}`;

    const blob = new Blob([fullCsv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'recommendations.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}
