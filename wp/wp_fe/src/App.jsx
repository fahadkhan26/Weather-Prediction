import { useState, useEffect } from 'react';
import { Search, Wind, Droplets, CloudRain, Thermometer, Activity, TrendingUp, BarChart3, Calendar as CalendarIcon, History, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line } from 'recharts';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from 'date-fns';

function App() {
  const [selectedDate, setSelectedDate] = useState(new Date('2025-01-01'));
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('temp'); 
  
  const [showHistory, setShowHistory] = useState(false);
  const [historyData, setHistoryData] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchWeather = async (dateObj) => {
    if (!dateObj) return;
    setLoading(true);
    setError(null);
    const formattedDate = format(dateObj, 'yyyy-MM-dd');

    try {
      const response = await fetch(`/api/weather/${formattedDate}/`);
      if (!response.ok) throw new Error('Data not found');
      const data = await response.json();
      setWeather(data);
    } catch (err) {
      setError(err.message);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    setShowHistory(true);
    if (historyData) return;
    
    setHistoryLoading(true);
    try {
      const response = await fetch(`/api/weather/history/`); 
      if (!response.ok) throw new Error('History data not available');
      const data = await response.json();
      setHistoryData(data);
    } catch (err) {
      console.error("Failed to fetch history", err);
      setHistoryData([]); 
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => { fetchWeather(selectedDate); }, []);

  const chartData = weather ? [weather.selected, ...weather.forecast].map(day => ({
    name: new Date(day.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
    xg_temp: parseFloat(day.xg_temp.toFixed(1)),
    rr_temp: parseFloat(day.rr_temp.toFixed(1)),
    actual_temp: day.actual_temp,
    xg_humidity: parseFloat(day.xg_humidity.toFixed(1)),
    rr_humidity: parseFloat(day.rr_humidity.toFixed(1)),
    actual_humidity: day.actual_humidity,
    xg_precip: parseFloat(day.xg_precip.toFixed(1)),
    rr_precip: parseFloat(day.rr_precip.toFixed(1)),
    actual_precip: day.actual_precip,
    xg_wind: parseFloat(day.xg_wind.toFixed(1)),
    rr_wind: parseFloat(day.rr_wind.toFixed(1)),
    actual_wind: day.actual_wind,
  })) : [];

  return (
    <div className="min-h-screen text-white font-sans selection:bg-blue-500 selection:text-white overflow-x-hidden relative flex flex-col">
      
      <WeatherBackground weather={weather} />

      <motion.div
        className="fixed inset-0 z-[-5] pointer-events-none"
        animate={{ scale: [1, 1.02, 1] }} 
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        style={{
          backgroundImage: "url('public/islamabad_dark_map2.jpg')", 
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.5, 
          mixBlendMode: 'screen', 
          filter: 'grayscale(100%) contrast(120%) brightness(1.2)', 
        }}
      />

      <div className="w-full border-b border-white/10 bg-black/20 backdrop-blur-md relative z-10 shadow-sm">
        <div className="max-w-[90rem] mx-auto py-8 px-6 flex justify-center items-center gap-24 md:gap-48">
          <img src="./logos/ned.png" alt="NED" className="h-24 md:h-32 cursor-pointer w-auto object-contain opacity-80 hover:opacity-100 hover:scale-110 hover:drop-shadow-[0_0_20px_rgba(255,255,255,0.35)] transition-all duration-300 ease-out" />
          <img src="./logos/ncbc.png" alt="NCBC" className="h-24 md:h-32 cursor-pointer w-auto object-contain opacity-80 hover:opacity-100 hover:scale-110 hover:drop-shadow-[0_0_20px_rgba(255,255,255,0.35)] transition-all duration-300 ease-out" />
          <img src="./logos/gcisc.png" alt="GCISC" className="h-24 md:h-32 cursor-pointer w-auto object-contain opacity-80 hover:opacity-100 hover:scale-110 hover:drop-shadow-[0_0_20px_rgba(255,255,255,0.35)] transition-all duration-300 ease-out" />
        </div>
      </div>

      <div className="flex cursor-pointer justify-center pt-16 pb-8 px-4 relative z-10">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-[3rem] px-12 py-10 shadow-2xl text-center max-w-4xl w-full relative overflow-hidden group">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-blue-500/20 blur-[120px] rounded-full group-hover:bg-blue-500/30 transition-all duration-1000"></div>
           <h1 className="relative z-10 text-6xl md:text-[8rem] leading-none font-bebas text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-white drop-shadow-2xl">
            ISLAMABAD METEO
          </h1>
          <p className="relative z-10 text-blue-100/90 mt-4 text-sm tracking-[0.4em] uppercase font-semibold">
            Advanced Weather Prediction System
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 mb-16 relative z-20 flex flex-col md:flex-row gap-4 justify-center items-center">
        <form 
          onSubmit={(e) => { e.preventDefault(); fetchWeather(selectedDate); }} 
          className="group relative flex items-center flex-1 w-full"
        >
          <div className="absolute inset-0 bg-white/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative w-full">
            <DatePicker 
              selected={selectedDate} 
              onChange={(date) => setSelectedDate(date)}
              dateFormat="dd-MM-yyyy"
              minDate={new Date('2025-01-01')}
              maxDate={new Date('2025-12-31')}
              className="w-full bg-slate-900/70 border border-white/20 text-white placeholder-slate-300 rounded-full py-6 pl-14 pr-48 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all shadow-2xl text-2xl tracking-wider uppercase cursor-pointer font-sans backdrop-blur-xl"
              wrapperClassName="w-full"
              showPopperArrow={false}
            />
            <CalendarIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-300 pointer-events-none" size={24} />
          </div>

          <button 
            type="submit" 
            className="absolute right-3 top-3 bottom-3 bg-blue-600 hover:bg-blue-500 text-white px-8 rounded-full font-bold text-xl transition-all shadow-lg hover:shadow-blue-500/50 flex items-center gap-3 z-10"
          >
            <Search size={24} />
            <span className="hidden md:inline">Analyze</span>
          </button>
        </form>

        <button 
          onClick={fetchHistory}
          className="h-[88px] aspect-square md:w-auto md:aspect-auto md:px-8 bg-slate-800/80 hover:bg-slate-700 border border-white/20 rounded-full flex items-center justify-center gap-3 transition-all backdrop-blur-xl group shadow-2xl"
          title="View Full Year History"
        >
          <History className="text-blue-300 group-hover:text-white transition-colors" size={28} />
          <span className="hidden md:inline font-bold text-lg text-blue-100 group-hover:text-white">Full Report</span>
        </button>
      </div>

      <main className="w-full max-w-[95rem] mx-auto px-6 space-y-8 relative z-10 flex-grow">
        
        {loading && (
          <div className="text-center py-20 animate-pulse">
            <div className="inline-block h-16 w-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mb-6"></div>
            <div className="text-2xl font-light tracking-widest text-blue-200">PROCESSING DATA...</div>
          </div>
        )}

        {error && <div className="p-6 bg-red-950/50 text-red-200 rounded-2xl border border-red-800/50 text-center backdrop-blur-md shadow-xl">{error}</div>}

        {weather && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            
            <div className="flex flex-col items-center text-center gap-3 mb-8 border-b border-white/10 pb-6">
              <span className="text-blue-100/80 text-sm uppercase tracking-widest">Forecast For</span>
              <span className="text-4xl md:text-5xl font-bold text-white drop-shadow-lg">
                {new Date(weather.selected.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}
              </span>
            </div>

            <ModelCard 
              title="XGBoost Prediction" subtitle="Gradient Boosting Machine (Primary)" icon={<Activity size={20} />} colorTheme="blue"
              data={{ temp: weather.selected.xg_temp, humidity: weather.selected.xg_humidity, precip: weather.selected.xg_precip, wind: weather.selected.xg_wind }}
            />

            <ModelCard 
              title="Ridge Regression" subtitle="L2 Regularized Linear Model (Secondary)" icon={<TrendingUp size={20} />} colorTheme="emerald"
              data={{ temp: weather.selected.rr_temp, humidity: weather.selected.rr_humidity, precip: weather.selected.rr_precip, wind: weather.selected.rr_wind }}
            />

            <div className="bg-slate-900/50 border border-white/10 p-8 rounded-[2.5rem] mt-16 backdrop-blur-xl shadow-2xl">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-6">
                <h3 className="text-2xl font-semibold flex items-center gap-3">
                  <div className="p-3 bg-purple-500/20 rounded-xl"><BarChart3 className="text-purple-300 w-6 h-6" /></div>
                  <span className="drop-shadow-md">7-Day Model Comparison</span>
                </h3>
                <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-white/10 overflow-x-auto max-w-full backdrop-blur-md shadow-inner">
                  <TabButton active={activeTab === 'temp'} onClick={() => setActiveTab('temp')} label="Temperature" />
                  <TabButton active={activeTab === 'humidity'} onClick={() => setActiveTab('humidity')} label="Humidity" />
                  <TabButton active={activeTab === 'precip'} onClick={() => setActiveTab('precip')} label="Precipitation" />
                  <TabButton active={activeTab === 'wind'} onClick={() => setActiveTab('wind')} label="Wind Speed" />
                </div>
              </div>
              
              <div className="h-[500px] w-full min-w-0 block">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorXg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={getColor(activeTab, 'blue')} stopOpacity={0.4}/>
                        <stop offset="95%" stopColor={getColor(activeTab, 'blue')} stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorRr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={getColor(activeTab, 'emerald')} stopOpacity={0.4}/>
                        <stop offset="95%" stopColor={getColor(activeTab, 'emerald')} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={14} tickLine={false} axisLine={false} tickMargin={10} />
                    <YAxis stroke="#94a3b8" fontSize={14} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}`} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '16px', backdropFilter: 'blur(8px)' }} itemStyle={{ color: '#e2e8f0', fontSize: '14px', padding: '4px 0' }} cursor={{ stroke: 'rgba(255,255,255,0.3)', strokeWidth: 2 }} />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '30px', fontSize: '14px' }}/>
                    <Area type="monotone" name="XGBoost" dataKey={`xg_${activeTab}`} stroke={getColor(activeTab, 'blue')} strokeWidth={4} fillOpacity={1} fill="url(#colorXg)" animationDuration={1500} />
                    <Area type="monotone" name="Ridge" dataKey={`rr_${activeTab}`} stroke={getColor(activeTab, 'emerald')} strokeWidth={4} fillOpacity={1} fill="url(#colorRr)" animationDuration={1500} />
                    <Line type="monotone" name="Actual" dataKey={`actual_${activeTab}`} stroke="#f59e0b" strokeWidth={3} dot={{r: 6, strokeWidth: 2, stroke: '#f59e0b', fill: '#0f172a'}} animationDuration={1500} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </motion.div>
        )}
      </main>

      {/* --- FOOTER --- */}
      <footer className="relative z-10 w-full py-8 mt-20 border-t border-white/5 bg-black/30 backdrop-blur-md text-center">
        <p className="text-slate-500 text-xs font-bold tracking-[0.2em] uppercase">
          &copy; 2025 Islamabad Meteo. All Rights Reserved.
        </p>
        <p className="text-slate-600 text-[10px] mt-2 tracking-wider font-medium opacity-70">
          Developed in collaboration with NED University, NCBC & GCISC
        </p>
      </footer>

      {/* --- HISTORY MODAL (GLASS MORPHED) --- */}
      <AnimatePresence>
        {showHistory && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0f172a] border border-white/20 rounded-[2rem] w-full max-w-6xl h-[85vh] flex flex-col shadow-2xl overflow-hidden relative"
            >
              {/* Header - CENTERED and BIGGER */}
              <div className="p-8 border-b border-white/10 relative flex justify-center items-center bg-[#0f172a] z-20">
                <div className="text-center">
                  <h2 className="text-5xl font-bebas tracking-wider text-white drop-shadow-md">Annual Weather Report</h2>
                  <p className="text-blue-300 text-lg uppercase tracking-widest font-bold mt-2">Recorded Actual Data (2025)</p>
                </div>
                {/* Close Button - Stays Absolute Right */}
                <button 
                  onClick={() => setShowHistory(false)} 
                  className="absolute right-8 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="text-slate-400 hover:text-white" size={36} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-auto px-6 pb-6 custom-scrollbar bg-[#0f172a]">
                {historyLoading ? (
                   <div className="h-full flex flex-col items-center justify-center space-y-4">
                      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-blue-200 animate-pulse tracking-widest">FETCHING RECORDS...</p>
                   </div>
                ) : !historyData || historyData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500">No historical records found.</div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    {/* Fixed Header: Solid Background to Prevent See-Through */}
                    <thead className="sticky h-10 top-0 bg-[#0f172a] z-10 shadow-lg border-b border-white/10">
                      <tr>
                        <th className="p-4 text-sm font-bold text-slate-400 uppercase tracking-widest">Date</th>
                        <th className="p-4 text-sm font-bold text-blue-300 uppercase tracking-widest">Temp (°C)</th>
                        <th className="p-4 text-sm font-bold text-cyan-300 uppercase tracking-widest">Humidity (%)</th>
                        <th className="p-4 text-sm font-bold text-indigo-300 uppercase tracking-widest">Precip (mm)</th>
                        <th className="p-4 text-sm font-bold text-emerald-300 uppercase tracking-widest">Wind (km/h)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {historyData.map((record, index) => (
                        <tr key={index} className="hover:bg-white/5 transition-colors group">
                          <td className="p-4 font-mono text-slate-300">{new Date(record.date).toLocaleDateString()}</td>
                          <td className="p-4 font-bold text-white group-hover:text-blue-200">{record.actual_temp}</td>
                          <td className="p-4 font-bold text-white group-hover:text-cyan-200">{record.actual_humidity}</td>
                          <td className="p-4 font-bold text-white group-hover:text-indigo-200">{record.actual_precip}</td>
                          <td className="p-4 font-bold text-white group-hover:text-emerald-200">{record.actual_wind}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

// --- RESTORED LUXURY WEATHER BACKGROUND ---
function WeatherBackground({ weather }) {
  let bgGradient = "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900 via-slate-900 to-black";
  let mode = "default"; 

  if (weather) {
    const avgTemp = (weather.selected.xg_temp + weather.selected.rr_temp) / 2;
    const avgPrecip = (weather.selected.xg_precip + weather.selected.rr_precip) / 2;
    const avgWind = (weather.selected.xg_wind + weather.selected.rr_wind) / 2;

    if (avgPrecip > 2) {
      mode = "rain"; 
      bgGradient = "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-slate-800 to-gray-950";
    } else if (avgWind > 15) {
      mode = "wind";
      bgGradient = "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-800 via-slate-800 to-blue-950";
    } else if (avgTemp > 30) {
      mode = "hot";
      bgGradient = "bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-orange-700 via-red-900 to-slate-950";
    } else if (avgTemp < 15) {
      mode = "cold";
      bgGradient = "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-800 via-blue-900 to-slate-950";
    }
  }

  return (
    <div className={`fixed inset-0 ${bgGradient} -z-10 transition-[background] duration-[3000ms] ease-in-out`}>
      <div className="absolute inset-0 opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
      <AnimatePresence mode='wait'>
        {mode === 'hot' && (
          <motion.div key="hot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 2 }} className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.6, 0.4] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} className="absolute -bottom-[30%] -left-[10%] w-[90vw] h-[90vw] bg-orange-600/30 rounded-full blur-[150px] mix-blend-screen" />
            {[...Array(10)].map((_, i) => (
               <motion.div key={i} className="absolute w-2 h-2 bg-orange-300/40 rounded-full blur-[2px]" initial={{ y: "110vh", x: Math.random() * 100 + "vw", opacity: 0 }} animate={{ y: "-10vh", opacity: [0, 0.8, 0] }} transition={{ duration: Math.random() * 5 + 5, repeat: Infinity, ease: "linear", delay: i * 0.5 }} />
            ))}
          </motion.div>
        )}
        {mode === 'cold' && (
          <motion.div key="cold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 2 }} className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} className="absolute -top-[50%] -right-[50%] w-[150vmax] h-[150vmax] bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent blur-3xl opacity-50" />
             {[...Array(30)].map((_, i) => (
               <motion.div key={i} className="absolute bg-white/60 rounded-full w-[2px] h-[2px] blur-[0.5px]" initial={{ y: -20, x: Math.random() * 100 + "vw" }} animate={{ y: "110vh", x: `calc(${Math.random() * 100 + "vw"} + ${Math.random() * 20 - 10}vw)` }} transition={{ duration: Math.random() * 10 + 5, repeat: Infinity, ease: "linear", delay: i * 0.2 }} />
             ))}
          </motion.div>
        )}
        {mode === 'rain' && (
          <motion.div key="rain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }} className="absolute inset-0 overflow-hidden pointer-events-none">
             <motion.div animate={{ opacity: [0, 0.2, 0, 0.1, 0] }} transition={{ duration: 5, repeat: Infinity, times: [0, 0.02, 0.04, 0.06, 1], delay: 2 }} className="absolute inset-0 bg-blue-200/30 mix-blend-overlay" />
             {[...Array(40)].map((_, i) => (
               <motion.div key={i} className="absolute w-[1px] h-16 bg-gradient-to-b from-transparent via-blue-300/40 to-transparent" initial={{ y: -100, x: Math.random() * 100 + "vw" }} animate={{ y: "120vh" }} transition={{ duration: 0.8 + Math.random()*0.5, repeat: Infinity, ease: "linear", delay: Math.random() }} />
             ))}
          </motion.div>
        )}
        {mode === 'wind' && (
          <motion.div key="wind" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.5 }} className="absolute inset-0 overflow-hidden pointer-events-none">
             {[...Array(15)].map((_, i) => (
               <motion.div key={i} className="absolute h-[2px] bg-gradient-to-r from-transparent via-teal-200/20 to-transparent blur-[1px]" style={{ width: Math.random() * 400 + 100 + "px", top: Math.random() * 100 + "vh" }} initial={{ x: "-50vw", opacity: 0 }} animate={{ x: "120vw", opacity: [0, 1, 0] }} transition={{ duration: Math.random() * 2 + 1, repeat: Infinity, ease: "linear", delay: Math.random() * 1.5 }} />
             ))}
          </motion.div>
        )}
        {mode === 'default' && (
          <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 2 }} className="absolute inset-0 pointer-events-none">
            <motion.div animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.1, 1] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[-30%] left-[10%] w-[80vw] h-[80vw] bg-blue-600/20 rounded-full blur-[180px] mix-blend-screen" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- HELPER COMPONENTS ---

function TabButton({ active, onClick, label }) {
  return (
    <button onClick={onClick} className={`px-6 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${active ? 'bg-blue-600 text-white shadow-lg scale-105' : 'text-blue-200/70 hover:text-white hover:bg-white/10'}`}>
      {label}
    </button>
  );
}

function getColor(tab, type) {
  if (type === 'blue') return '#60a5fa';
  if (type === 'emerald') return '#34d399';
  return '#fff';
}

function ModelCard({ title, subtitle, icon, colorTheme, data }) {
  const styles = colorTheme === 'blue' 
    ? { border: 'border-blue-400/30', bg: 'bg-blue-500/20', text: 'text-blue-300', icon: 'text-blue-400' }
    : { border: 'border-emerald-400/30', bg: 'bg-emerald-500/20', text: 'text-emerald-300', icon: 'text-emerald-400' };

  return (
    <div className={`relative overflow-hidden rounded-[2.5rem] border ${styles.border} bg-slate-900/50 backdrop-blur-xl p-8 transition-all hover:bg-slate-900/70 hover:scale-[1.01] duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.12)] group`}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      <div className="flex items-start justify-between mb-10 relative z-10">
        <div>
          <div className={`flex items-center gap-3 ${styles.icon} mb-2`}>
            {icon}
            <h3 className="font-bold tracking-widest uppercase text-base text-white drop-shadow-sm">{title}</h3>
          </div>
          <p className={`${styles.text} text-sm tracking-wide font-medium`}>{subtitle}</p>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-xs font-bold ${styles.bg} ${styles.text} border ${styles.border} uppercase tracking-wider shadow-sm`}>AI Model</div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
        <StatBox label="Temperature" value={data.temp.toFixed(1)} unit="°C" icon={<Thermometer size={16} className={styles.icon}/>} />
        <StatBox label="Humidity" value={data.humidity.toFixed(1)} unit="%" icon={<Droplets size={16} className={styles.icon}/>} />
        <StatBox label="Precipitation" value={data.precip.toFixed(1)} unit="mm" icon={<CloudRain size={16} className={styles.icon}/>} />
        <StatBox label="Wind Speed" value={data.wind.toFixed(1)} unit="km/h" icon={<Wind size={16} className={styles.icon}/>} />
      </div>
    </div>
  );
}

function StatBox({ label, value, unit, icon }) {
  return (
    <div className="flex flex-col group/stat">
      <span className="text-blue-200/60 text-xs uppercase mb-2 flex items-center gap-2 font-bold group-hover/stat:text-blue-100 transition-colors">{icon} {label}</span>
      <span className="text-4xl font-black text-white tracking-tight drop-shadow-md">{value}<span className="text-lg text-blue-200/60 ml-1 font-semibold">{unit}</span></span>
    </div>
  )
}

export default App;