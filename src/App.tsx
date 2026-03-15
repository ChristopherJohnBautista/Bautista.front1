import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { 
  Users, GraduationCap, LayoutDashboard, BarChart3, X, Search, 
  Wind, Droplets, MapPin, Clock, Power, Thermometer, RotateCcw, 
  Calendar as CalendarIcon, RefreshCw
} from 'lucide-react';
import { 
  Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, 
  LinearScale, BarElement, PointElement, LineElement, Filler 
} from 'chart.js';
import { Doughnut, Line, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler);

const getWeatherVisuals = (code: number) => {
  if (code === 0) return { label: 'Clear Sky', class: 'from-blue-400 to-blue-600', img: 'https://images.unsplash.com/photo-1504386106331-3e4e71712b38?auto=format&fit=crop&q=80&w=800' };
  if (code <= 3) return { label: 'Partly Cloudy', class: 'from-slate-400 to-blue-500', img: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&q=80&w=800' };
  if (code >= 95) return { label: 'Thunderstorm', class: 'from-gray-700 to-purple-900', img: 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?auto=format&fit=crop&q=80&w=800' };
  if (code >= 51 && code <= 67) return { label: 'Rainy', class: 'from-indigo-600 to-blue-800', img: 'https://images.unsplash.com/photo-1534274988757-a28bf1f539cf?auto=format&fit=crop&q=80&w=800' };
  if (code >= 80 && code <= 82) return { label: 'Showers', class: 'from-blue-600 to-cyan-800', img: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&q=80&w=800' };
  return { label: 'Cloudy', class: 'from-slate-500 to-gray-700', img: 'https://images.unsplash.com/photo-1483977399921-6cf34967482d?auto=format&fit=crop&q=80&w=800' };
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [data, setData] = useState<any>(null);
  const [weather, setWeather] = useState<any>(null);
  const [weatherSearch, setWeatherSearch] = useState('');
  const [showStudents, setShowStudents] = useState(false);
  const [showCourses, setShowCourses] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [pieSearch, setPieSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const academicCalendar = [
    { date: 'Mar 18', event: 'Midterm Examinations', type: 'Academic', attendance: '98%' },
    { date: 'Mar 24', event: 'Foundation Day', type: 'Holiday', attendance: '0%' },
    { date: 'Apr 02', event: 'Inter-School Sports', type: 'Event', attendance: '92%' },
    { date: 'Apr 15', event: 'Research Colloquium', type: 'Academic', attendance: '95%' },
  ];

  const fetchWeather = async (city: string) => {
    if (!city) return;
    try {
      const geoRes = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
      if (!geoRes.data.results) { alert("City not found"); return; }
      const { latitude, longitude, name, utc_offset_seconds } = geoRes.data.results[0];
      const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`);
      const current = weatherRes.data.current;
      const visuals = getWeatherVisuals(current.weather_code);
      const getIcon = (code: number) => {
        if (code === 0) return '01d';
        if (code <= 3) return '02d';
        if (code >= 95) return '11d';
        if (code >= 51 && code <= 67) return '09d';
        return '03d';
      };
      setWeather({
        name, timezone: utc_offset_seconds, temp: Math.round(current.temperature_2m),
        humidity: current.relative_humidity_2m, feels_like: Math.round(current.apparent_temperature),
        wind: current.wind_speed_10m, icon: getIcon(current.weather_code),
        label: visuals.label, bgImg: visuals.img, theme: visuals.class
      });
    } catch (err) { console.error(err); }
  };

  const getCityTime = (offsetSeconds: number) => {
    const utc = currentTime.getTime() + (currentTime.getTimezoneOffset() * 60000);
    const nd = new Date(utc + (1000 * offsetSeconds));
    return nd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  useEffect(() => {
    if (isAuthenticated) {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      axios.get('http://127.0.0.1:8000/api/dashboard-data', config).then(res => setData(res.data));
      fetchWeather('Tagum'); 
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setData(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/login', { email: loginEmail, password: loginPassword });
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      setIsAuthenticated(true);
    } catch (err) { alert("Login Failed!"); }
  };

  const cardHover = "transition-all duration-500 ease-in-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/10";
  const chartColors = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#06b6d4'];
  
  const filteredPieData = useMemo(() => {
    if (!data) return [];
    return data.courseDistribution.filter((c: any) => 
      c.name.toLowerCase().includes(pieSearch.toLowerCase())
    );
  }, [data, pieSearch]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6">
        <form onSubmit={handleLogin} className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-md border border-slate-100">
          <div className="flex justify-center mb-8"><div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center text-white"><LayoutDashboard size={32} /></div></div>
          <h2 className="text-4xl font-black text-center mb-2 tracking-tighter uppercase italic text-slate-900">ACADEMIC PORTAL</h2>
          <div className="space-y-4">
            <input type="email" placeholder="Email" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" onChange={(e) => setLoginEmail(e.target.value)} required />
            <input type="password" placeholder="Password" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" onChange={(e) => setLoginPassword(e.target.value)} required />
            <button type="submit" className="w-full bg-slate-900 text-white font-black p-5 rounded-2xl uppercase tracking-widest text-xs mt-4">Log In</button>
          </div>
        </form>
      </div>
    );
  }

  if (!data) return <div className="h-screen flex items-center justify-center bg-[#f8fafc] font-black text-slate-300 tracking-tighter text-2xl animate-pulse italic uppercase">Initializing System...</div>;

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-100">
      
      {/* SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-100 z-50">
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100"><LayoutDashboard size={24} /></div>
            <span className="font-black text-2xl tracking-tighter uppercase italic">ACADEMIC PORTAL</span>
          </div>
          <nav className="space-y-2 flex-1">
            <button onClick={() => {setShowStudents(false); setShowCourses(false);}} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all ${!showStudents && !showCourses ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}>
                <BarChart3 size={18} /> Overview
            </button>
            <button onClick={() => {setShowStudents(true); setShowCourses(false);}} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all ${showStudents ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}>
                <Users size={18} /> Students
            </button>
            <button onClick={() => {setShowCourses(true); setShowStudents(false);}} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all ${showCourses ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}>
                <GraduationCap size={18} /> Courses
            </button>
          </nav>
          <div className="pt-6 border-t border-slate-50">
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-red-50 text-red-600 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-red-600 hover:text-white transition-all group">
              <Power size={18} className="group-hover:rotate-90 transition-transform" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 ml-72 p-12 space-y-10 overflow-auto">
        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div onClick={() => setShowStudents(true)} className={`bg-white p-8 rounded-[2.5rem] border border-slate-200/60 shadow-sm flex items-center justify-between h-52 cursor-pointer ${cardHover}`}>
                <div className="flex flex-col justify-between h-full">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Total Enrollment</p>
                  <h3 className="text-6xl font-black text-slate-900 tracking-tighter">{data.stats.totalStudents}</h3>
                </div>
                <div className="w-20 h-20 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-indigo-500"><Users size={32} /></div>
            </div>

            <div onClick={() => setShowCourses(true)} className={`bg-white p-8 rounded-[2.5rem] border border-slate-200/60 shadow-sm flex items-center justify-between h-52 cursor-pointer ${cardHover}`}>
                <div className="flex flex-col justify-between h-full">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Course Units</p>
                  <h3 className="text-6xl font-black text-slate-900 tracking-tighter">{data.stats.totalCourses}</h3>
                </div>
                <div className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center text-emerald-500"><GraduationCap size={32} /></div>
            </div>

            <div className={`relative p-8 rounded-[2.5rem] shadow-2xl flex flex-col justify-between h-52 overflow-hidden group transition-all duration-700 hover:-translate-y-2 bg-gradient-to-br ${weather?.theme || 'from-slate-800 to-slate-900'}`}>
                {weather?.bgImg && <img src={weather.bgImg} className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40 group-hover:scale-110 transition-transform duration-1000" alt="weather-bg" />}
                <div className="relative z-10 flex items-center bg-white/10 rounded-xl px-4 py-2 border border-white/10 backdrop-blur-md">
                    <Search size={14} className="text-white/40 mr-2" />
                    <input type="text" placeholder="SEARCH CITY..." className="bg-transparent border-none outline-none text-[10px] font-black text-white w-full tracking-widest uppercase placeholder:text-white/20" value={weatherSearch} onChange={(e) => setWeatherSearch(e.target.value)} onKeyDown={(e) => { if(e.key === 'Enter') { fetchWeather(weatherSearch); setWeatherSearch(''); } }} />
                    <button onClick={() => fetchWeather(weather?.name || 'Tagum')} className="ml-2 text-white/40 hover:text-white transition-all"><RefreshCw size={12} /></button>
                </div>
                <div className="relative z-10 flex items-end justify-between mt-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-1 text-white/70 text-[10px] font-black uppercase tracking-widest drop-shadow-md"><MapPin size={10} /> {weather?.name || 'SYNCING...'}</div>
                        <h3 className="text-6xl font-black text-white tracking-tighter leading-none drop-shadow-lg">{weather?.temp ?? '--'}°</h3>
                        <div className="flex items-center gap-3">
                          <div className="text-[10px] font-black text-white bg-black/20 px-2 py-1 rounded-md backdrop-blur-sm tracking-widest uppercase flex items-center gap-1"><Clock size={10} /> {weather ? getCityTime(weather.timezone) : '--:--'}</div>
                          <span className="text-[9px] font-black text-white/60 uppercase tracking-tighter">{weather?.label}</span>
                        </div>
                    </div>
                    {weather && <img src={`http://openweathermap.org/img/wn/${weather.icon}@4x.png`} alt="icon" className="w-24 h-24 drop-shadow-2xl animate-pulse" />}
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-xl p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-500 border-t border-white/10 z-20">
                    <div className="grid grid-cols-3 gap-2">
                        <div className="text-center"><Droplets size={14} className="mx-auto text-cyan-300 mb-1" /><p className="text-xs font-black text-white">{weather?.humidity}%</p></div>
                        <div className="text-center"><Wind size={14} className="mx-auto text-slate-200 mb-1" /><p className="text-xs font-black text-white">{weather?.wind}km/h</p></div>
                        <div className="text-center"><Thermometer size={14} className="mx-auto text-orange-300 mb-1" /><p className="text-xs font-black text-white">{weather?.feels_like}°</p></div>
                    </div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
          <div className={`xl:col-span-2 bg-white p-10 rounded-[2.5rem] border border-slate-200/60 shadow-sm ${cardHover}`}>
            <h3 className="font-black text-xs uppercase tracking-[0.3em] text-slate-400 mb-12">Attendance Flow</h3>
            <div className="h-[340px]">
              <Line data={{
                labels: data.attendanceData.map((a: any) => a.date),
                datasets: [{ data: data.attendanceData.map((a: any) => a.attendance_count), borderColor: '#4f46e5', backgroundColor: 'rgba(79, 70, 229, 0.01)', fill: true, tension: 0.45, pointRadius: 0, borderWidth: 1.2 }]
              }} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 9, weight: 800 }, color: '#cbd5e1' } }, y: { border: { display: false }, grid: { color: '#f8fafc' }, ticks: { font: { size: 9, weight: 800 }, color: '#cbd5e1' } } } }} />
            </div>
          </div>

          {/* PROGRAM SPLIT - FULLY SEARCHABLE */}
          <div className={`bg-white p-10 rounded-[2.5rem] border border-slate-200/60 shadow-sm flex flex-col relative z-20 ${cardHover}`}>
            <div className="flex justify-between items-center mb-10 relative z-30">
              <h3 className="font-black text-xs uppercase tracking-[0.3em] text-slate-400">PIE CHART</h3>
              <div className="flex items-center gap-2">
                {selectedCourse && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedCourse(null); }} 
                    className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all z-50 cursor-pointer"
                  >
                    <RotateCcw size={12} />
                  </button>
                )}
                <div className="relative flex items-center bg-slate-50 border border-slate-100 rounded-xl px-3 py-1.5 focus-within:bg-white transition-all">
                  <Search size={12} className="text-slate-400 mr-2" />
                  <input 
                    type="text" 
                    placeholder="FIND..." 
                    className="bg-transparent border-none outline-none text-[9px] font-black text-slate-600 w-16 tracking-widest uppercase" 
                    value={pieSearch} 
                    onChange={(e) => {
                      setPieSearch(e.target.value);
                      setSelectedCourse(null);
                    }} 
                  />
                </div>
              </div>
            </div>

            <div className="relative h-56 w-full mb-8 z-10">
              <Doughnut 
                data={{
                  labels: filteredPieData.map((c: any) => c.name),
                  datasets: [{ 
                    data: filteredPieData.map((c: any) => c.count), 
                    backgroundColor: filteredPieData.map((c: any, i: number) => 
                      selectedCourse ? (c.name === selectedCourse.name ? chartColors[i % chartColors.length] : '#f1f5f9') : chartColors[i % chartColors.length]
                    ),
                    spacing: 8, borderRadius: 4, borderWidth: 0 
                  }]
                }} 
                options={{ 
                  maintainAspectRatio: false, 
                  plugins: { legend: { display: false } }, 
                  cutout: '85%',
                  onClick: (evt, elements) => {
                    if (elements.length > 0) {
                      const index = elements[0].index;
                      setSelectedCourse(filteredPieData[index]);
                    }
                  }
                }} 
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-6 text-center select-none">
                <span className={`font-black text-slate-900 tracking-tighter leading-none transition-all duration-300 ${selectedCourse ? 'text-2xl' : 'text-4xl'}`}>
                  {selectedCourse ? selectedCourse.count : filteredPieData.reduce((acc: number, curr: any) => acc + curr.count, 0)}
                </span>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">
                  {selectedCourse ? selectedCourse.name : (pieSearch ? 'Filtered Students' : 'Total Students')}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-3 max-h-[160px] custom-scrollbar relative z-50">
              {filteredPieData.length > 0 ? (
                filteredPieData.map((c: any, i: number) => (
                  <button 
                    key={i} 
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedCourse(c);
                    }} 
                    className={`w-full flex justify-between items-center cursor-pointer p-3 rounded-2xl transition-all duration-300 border-none outline-none ${
                      selectedCourse?.name === c.name 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 translate-x-1' 
                        : 'bg-transparent hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-3 pointer-events-none">
                      <div 
                        className="w-2.5 h-2.5 rounded-full border border-white/20" 
                        style={{ backgroundColor: selectedCourse?.name === c.name ? 'white' : chartColors[i % chartColors.length] }} 
                      />
                      <span className="text-[10px] font-black uppercase tracking-tight">{c.name}</span>
                    </div>
                    <span className={`text-[10px] font-black pointer-events-none ${selectedCourse?.name === c.name ? 'text-white' : 'text-slate-300'}`}>
                      {c.count}
                    </span>
                  </button>
                ))
              ) : (
                <div className="text-center py-4 text-[10px] font-black text-slate-300 uppercase tracking-widest italic">
                  No matches found
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CALENDAR & BAR CHART */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
          <div className={`xl:col-span-2 bg-white p-10 rounded-[2.5rem] border border-slate-200/60 shadow-sm flex flex-col ${cardHover}`}>
            <div className="flex items-center justify-between mb-8">
               <h3 className="font-black text-xs uppercase tracking-[0.3em] text-slate-400">Academic Calendar</h3>
               <CalendarIcon size={16} className="text-rose-500" />
            </div>
            <div className="flex-1 space-y-4">
              <div className="grid grid-cols-4 pb-4 border-b border-slate-50 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                <span>Date</span><span className="col-span-2">Scheduled Event</span><span className="text-right">Attendance</span>
              </div>
              <div className="space-y-2 overflow-y-auto max-h-[220px] pr-2 custom-scrollbar">
                {academicCalendar.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-4 items-center p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                    <span className="text-sm font-black text-slate-800">{item.date}</span>
                    <div className="col-span-2 flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${item.type === 'Holiday' ? 'bg-rose-500' : 'bg-indigo-500'}`} />
                      <div><p className="text-sm font-bold text-slate-700">{item.event}</p><p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{item.type}</p></div>
                    </div>
                    <div className="text-right"><span className={`px-3 py-1.5 rounded-xl text-[10px] font-black ${item.attendance === '0%' ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-600'}`}>{item.attendance}</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`bg-white p-10 rounded-[2.5rem] border border-slate-200/60 shadow-sm ${cardHover}`}>
            <h3 className="font-black text-xs uppercase tracking-[0.3em] text-slate-400 mb-10">Monthly Enrollment</h3>
            <div className="h-[280px]">
              <Bar data={{ labels: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'], datasets: [{ data: [12, 19, 15, 22, 30, 25], backgroundColor: '#6366f1', borderRadius: 8, barThickness: 12 }] }} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 9, weight: 800 }, color: '#cbd5e1' } }, y: { border: { display: false }, grid: { color: '#f8fafc' }, ticks: { font: { size: 9, weight: 800 }, color: '#cbd5e1' } } } }} />
            </div>
          </div>
        </div>
      </main>

      {/* STUDENT MODAL */}
      {showStudents && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl h-[80vh] flex flex-col overflow-hidden animate-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-white">
                <h3 className="font-black text-3xl tracking-tighter uppercase italic">Student Registry</h3>
                <button onClick={() => {setShowStudents(false); setSearchTerm('');}} className="p-4 bg-slate-50 rounded-2xl hover:bg-red-500 hover:text-white transition-all"><X size={20}/></button>
              </div>
              <div className="p-8 bg-slate-50/50 flex-1 overflow-y-auto">
                <input type="text" placeholder="SEARCH STUDENTS..." className="w-full p-5 bg-white border border-slate-200 rounded-2xl outline-none mb-8 font-black text-xs uppercase" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <table className="w-full text-left">
                  <thead><tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100"><th className="pb-6">Profile</th><th className="pb-6">Program</th></tr></thead>
                  <tbody className="divide-y divide-slate-50">
                    {data.recentStudents.filter((s: any) => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map((s: any) => (
                      <tr key={s.id}><td className="py-6 font-black text-slate-800 tracking-tight">{s.name}</td><td className="py-6 font-black text-indigo-500 text-[10px] uppercase tracking-widest">{s.course?.name}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
         </div>
       )}

      {/* COURSE MODAL */}
      {showCourses && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl h-[80vh] flex flex-col overflow-hidden animate-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-white">
                <h3 className="font-black text-3xl tracking-tighter uppercase italic">Course Registry</h3>
                <button onClick={() => {setShowCourses(false); setSearchTerm('');}} className="p-4 bg-slate-50 rounded-2xl hover:bg-red-500 hover:text-white transition-all"><X size={20}/></button>
              </div>
              <div className="p-8 bg-slate-50/50 flex-1 overflow-y-auto">
                <input type="text" placeholder="SEARCH COURSES..." className="w-full p-5 bg-white border border-slate-200 rounded-2xl outline-none mb-8 font-black text-xs uppercase" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <table className="w-full text-left">
                  <thead><tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100"><th className="pb-6">Course Name</th><th className="pb-6">Enrollment Count</th></tr></thead>
                  <tbody className="divide-y divide-slate-50">
                    {data.courseDistribution.filter((c: any) => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map((c: any, idx: number) => (
                      <tr key={idx}><td className="py-6 font-black text-slate-800 tracking-tight">{c.name}</td><td className="py-6 font-black text-emerald-500 text-[10px] uppercase tracking-widest">{c.count} Students</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
         </div>
       )}
    </div>
  );
}