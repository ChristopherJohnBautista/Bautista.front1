  import { useEffect, useState } from 'react';
  import axios from 'axios';
  import { Users, GraduationCap, LayoutDashboard, Sun, MapPin, Loader2, BarChart3, LogOut, X, Search } from 'lucide-react';
  import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler } from 'chart.js';
  import { Pie, Line } from 'react-chartjs-2';

  ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler);

  export default function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [data, setData] = useState<any>(null);
    
    const [weather, setWeather] = useState<any>(null);
    const [forecast, setForecast] = useState<any[]>([]);
    
    const [showStudentList, setShowStudentList] = useState(false);
    const [showCourseList, setShowCourseList] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchWeather = async (city: string) => {
      const API_KEY = 'f1cfa488d106075985c36024978bf13f';
      try {
        const currentRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`);
        setWeather(currentRes.data);

        const forecastRes = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`);
        const dailyData = forecastRes.data.list.filter((reading: any) => reading.dt_txt.includes("12:00:00")).slice(0, 5);
        setForecast(dailyData);
      } catch (err: any) {
        if (err.response?.status === 404) alert("City not found!");
        console.error("Weather Error:", err);
      }
    };

    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        const res = await axios.post('http://127.0.0.1:8000/api/login', {
          email: loginEmail,
          password: loginPassword
        });
        localStorage.setItem('token', res.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        setIsAuthenticated(true);
      } catch (err) {
        alert("Login Failed!");
      }
    };

    const handleLogout = () => {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      setData(null);
    };

    useEffect(() => {
      if (isAuthenticated) {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };
        axios.get('http://127.0.0.1:8000/api/dashboard-data', config)
          .then(res => setData(res.data))
          .catch(err => console.error(err));
        fetchWeather('Tagum'); 
      }
    }, [isAuthenticated]);

    if (!isAuthenticated) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
          <form onSubmit={handleLogin} className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-slate-200">
            <div className="flex justify-center mb-6 text-blue-600"><LayoutDashboard size={48}/></div>
            <h2 className="text-3xl font-black text-center mb-2 tracking-tighter uppercase">Academic Login</h2>
            <p className="text-center text-slate-400 mb-8 text-sm font-bold uppercase tracking-widest">IT15 Final Project</p>
            <div className="space-y-4">
              <input type="email" placeholder="Email Address" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-blue-500" onChange={(e) => setLoginEmail(e.target.value)} required />
              <input type="password" placeholder="Password" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-blue-500" onChange={(e) => setLoginPassword(e.target.value)} required />
              <button type="submit" className="w-full bg-blue-600 text-white font-black p-4 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 uppercase tracking-widest">Sign In</button>
            </div>
          </form>
        </div>
      );
    }

    if (!data) return (
      <div className="h-screen flex flex-col items-center justify-center space-y-4 bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={48} />
        <p className="font-black text-slate-400 animate-pulse uppercase tracking-[0.3em]">Loading System...</p>
      </div>
    );

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
        <nav className="bg-white border-b px-8 py-5 flex justify-between items-center sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-2 font-black text-xl text-blue-600 italic tracking-tighter">
            <LayoutDashboard size={24} /> LAICA ONGGAO IT15
          </div>
          <div className="flex items-center gap-6">
              <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 hover:text-red-500 font-bold text-xs transition-colors uppercase tracking-widest">
                  <LogOut size={16}/> Logout
              </button>
              <div className="text-slate-300 text-xs font-black border-l pl-6 uppercase tracking-widest">{new Date().toDateString()}</div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-8">
          {/* TOP SECTION: Stats and Weather */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            
            {/* Left Column: Stats & Main Chart */}
            <div className="lg:col-span-2 flex flex-col gap-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div onClick={() => setShowStudentList(true)} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm cursor-pointer hover:shadow-md transition-all group relative overflow-hidden">
                  <Users className="text-blue-500 mb-4 group-hover:scale-110 transition-transform" size={32} />
                  <h4 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Total Students</h4>
                  <p className="text-5xl font-black tracking-tighter">{data.stats.totalStudents}</p>
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Users size={80}/></div>
                </div>

                <div onClick={() => setShowCourseList(true)} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm cursor-pointer hover:shadow-md transition-all group relative overflow-hidden">
                  <GraduationCap className="text-emerald-500 mb-4 group-hover:scale-110 transition-transform" size={32} />
                  <h4 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Active Courses</h4>
                  <p className="text-5xl font-black tracking-tighter">{data.stats.totalCourses}</p>
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><GraduationCap size={80}/></div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex-1">
                <h3 className="font-black text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-2 text-slate-400">
                  <BarChart3 size={16} className="text-blue-600"/> Monthly Attendance Metrics
                </h3>
                <div className="h-[250px]">
                  <Line data={{
                    labels: data.attendanceData.map((a: any) => a.date),
                    datasets: [{ 
                      label: 'Attendance', 
                      data: data.attendanceData.map((a: any) => a.attendance_count), 
                      borderColor: '#2563eb', 
                      backgroundColor: 'rgba(37, 99, 235, 0.05)',
                      fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#fff', borderWidth: 3
                    }]
                  }} options={{ maintainAspectRatio: false, scales: { x: { display: false }, y: { beginAtZero: true } } }} />
                </div>
              </div>
            </div>
{/* Right Column: Upgraded Weather Module */}
<div className="group bg-gradient-to-br from-indigo-950 via-blue-900 to-blue-700 p-1 rounded-[3.5rem] shadow-[0_32px_64px_-16px_rgba(30,58,138,0.4)] relative overflow-hidden flex flex-col min-h-[550px] transition-all duration-500 hover:shadow-blue-500/20">
  <div className="bg-slate-950/20 backdrop-blur-3xl m-1 rounded-[3.2rem] p-8 flex-1 flex flex-col justify-between relative overflow-hidden">
    
    {/* Animated Background Sun */}
    <Sun className="absolute -right-16 -bottom-16 text-white/5 rotate-12 group-hover:rotate-45 transition-transform duration-1000" size={350} />

    <div className="relative z-10 space-y-8">
      {/* Search Input */}
      <div className="relative group/search">
        <input 
          type="text" 
          placeholder="Change Location..." 
          className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:bg-white/20 focus:border-white/30 transition-all pr-12 text-white placeholder:text-blue-200/50 font-bold"
          onKeyDown={(e) => { if(e.key === 'Enter') { fetchWeather(e.currentTarget.value); e.currentTarget.value = ""; } }} 
        />
        <MapPin size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-blue-300" />
      </div>

      {/* Main Temperature Display */}
      <div className="flex justify-between items-start">
        <div className="animate-in slide-in-from-left duration-700">
          <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-300 mb-2 drop-shadow-md">
            {weather?.name || "Local Forecast"}
          </h2>
          <div className="flex items-start">
             <p className="text-8xl font-black tracking-tighter text-white">{weather ? Math.round(weather.main.temp) : '--'}</p>
             <span className="text-4xl font-black text-blue-400 mt-2">°</span>
          </div>
          <p className="text-blue-100 font-black capitalize text-sm tracking-wide bg-white/10 px-3 py-1 rounded-lg inline-block border border-white/5 backdrop-blur-md">
            {weather?.weather[0]?.description}
          </p>
        </div>
        {weather && (
          <div className="relative">
            <div className="absolute inset-0 bg-blue-400 blur-3xl opacity-20 animate-pulse"></div>
            <img 
              src={`http://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`} 
              className="w-32 h-32 drop-shadow-2xl relative z-10" 
              alt="weather icon" 
            />
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/5 p-5 rounded-[2rem] border border-white/10 backdrop-blur-xl group/stat hover:bg-white/10 transition-colors">
          <p className="text-[9px] font-black text-blue-300 uppercase tracking-widest mb-1">Humidity</p>
          <p className="text-3xl font-black text-white">{weather?.main?.humidity}<span className="text-sm text-blue-400 ml-1">%</span></p>
        </div>
        <div className="bg-white/5 p-5 rounded-[2rem] border border-white/10 backdrop-blur-xl group/stat hover:bg-white/10 transition-colors">
          <p className="text-[9px] font-black text-blue-300 uppercase tracking-widest mb-1">Wind Speed</p>
          <p className="text-3xl font-black text-white">{weather?.wind?.speed}<span className="text-sm text-blue-400 ml-1">m/s</span></p>
        </div>
      </div>

      {/* Forecast Section */}
      <div className="bg-black/20 rounded-[2.5rem] p-6 backdrop-blur-2xl border border-white/10">
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-200 mb-6 text-center">5-Day Outlook</p>
        <div className="flex justify-between items-center">
          {forecast.map((day, i) => (
            <div key={i} className="flex flex-col items-center group/day hover:-translate-y-1 transition-transform">
              <span className="text-[10px] font-black text-blue-300 mb-1 uppercase tracking-tighter">
                {new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <div className="bg-white/5 rounded-xl p-1 mb-1">
                <img src={`http://openweathermap.org/img/wn/${day.weather[0].icon}.png`} className="w-10 h-10" alt="icon" />
              </div>
              <span className="text-sm font-black text-white">{Math.round(day.main.temp)}°</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
</div>
          </div>

          {/* BOTTOM SECTION: Distribution and Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col">
                <h3 className="font-black text-xs uppercase tracking-[0.3em] mb-8 text-center text-slate-400">Program Distribution</h3>
                <div className="h-64 relative">
                  <Pie data={{
                    labels: data.courseDistribution.map((c: any) => c.name),
                    datasets: [{ 
                      data: data.courseDistribution.map((c: any) => c.count), 
                      backgroundColor: ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'],
                      borderWidth: 8, borderColor: '#ffffff'
                    }]
                  }} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { weight: 'bold', size: 10 } } } } }} />
                </div>
              </div>

              <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                <h3 className="font-black text-xs uppercase tracking-[0.3em] mb-8 text-slate-400">Recent Campus Activity</h3>
                <div className="overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-50 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                        <th className="pb-4">Student</th>
                        <th className="pb-4">Program</th>
                        <th className="pb-4">Enrollment Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {data.recentStudents?.slice(0, 5).map((student: any) => (
                        <tr key={student.id} className="group hover:bg-slate-50 transition-colors">
                          <td className="py-4">
                            <div className="font-black text-slate-700 group-hover:text-blue-600 transition-colors">{student.name}</div>
                            <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{student.email}</div>
                          </td>
                          <td className="py-4">
                            <span className="bg-slate-100 text-slate-500 px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-tighter group-hover:bg-blue-50 group-hover:text-blue-600">
                              {student.course?.name}
                            </span>
                          </td>
                          <td className="py-4 text-slate-400 font-bold text-xs">
                            {new Date(student.enrollment_date).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
          </div>

         {/* STUDENT LIST MODAL - ENHANCED VISUALS */}
{showStudentList && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-all">
    <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col h-[80vh] animate-in zoom-in duration-300 border border-white/20">
      
      {/* Header Section with Gradient Top Bar */}
      <div className="relative">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500"></div>
        <div className="p-8 pb-6 bg-white flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-black text-4xl tracking-tighter uppercase bg-gradient-to-r from-slate-900 to-slate-500 bg-clip-text text-transparent">
                Student Database
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                <p className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em]">Live Academic Portal</p>
              </div>
            </div>
            <button 
              onClick={() => { setShowStudentList(false); setSearchTerm(''); }} 
              className="group p-4 bg-slate-50 hover:bg-red-500 text-slate-400 hover:text-white rounded-[1.5rem] transition-all duration-300 shadow-inner"
            >
              <X size={20} className="group-hover:rotate-90 transition-transform" />
            </button>
          </div>

          <div className="relative group">
            <input 
              type="text" 
              placeholder="Filter by name, email, or department..." 
              className="w-full p-5 pl-14 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 font-bold transition-all placeholder:text-slate-300"
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
            />
            <Search size={22} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
            {searchTerm && (
               <span className="absolute right-6 top-1/2 -translate-y-1/2 bg-blue-100 text-blue-600 text-[10px] font-black px-3 py-1 rounded-full">
                 { (data.allStudents || data.recentStudents).filter((s: any) => s.name.toLowerCase().includes(searchTerm.toLowerCase())).length } RESULTS
               </span>
            )}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
        <table className="w-full text-left border-separate border-spacing-0">
          <thead className="sticky top-0 bg-white/80 backdrop-blur-md z-20">
            <tr>
              <th className="py-5 text-[11px] text-slate-400 uppercase font-black tracking-[0.2em] border-b-2 border-slate-100">
                Identity Profile
              </th>
              <th className="py-5 text-[11px] text-slate-400 uppercase font-black tracking-[0.2em] border-b-2 border-slate-100">
                Department / Program
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {(data.allStudents || data.recentStudents)
              .filter((s: any) => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((s: any, idx: number) => (
                <tr key={s.id} className="group transition-all duration-300">
                  <td className="py-6 pr-4 align-middle group-hover:translate-x-1 transition-transform">
                    <div className="flex items-center gap-4">
                      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center font-black text-white text-lg shadow-lg rotate-3 group-hover:rotate-0 transition-all ${
                        idx % 3 === 0 ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-200' : 
                        idx % 3 === 1 ? 'bg-gradient-to-br from-emerald-400 to-teal-600 shadow-emerald-200' : 
                        'bg-gradient-to-br from-amber-400 to-orange-500 shadow-orange-200'
                      }`}>
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-black text-slate-800 text-lg leading-none mb-1 group-hover:text-blue-600 transition-colors">
                          {s.name}
                        </div>
                        <div className="text-xs text-slate-400 font-bold tracking-tight">
                          {s.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-6 align-middle">
                    <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-wider text-slate-600 group-hover:bg-white group-hover:border-blue-200 group-hover:text-blue-600 group-hover:shadow-sm transition-all">
                      <GraduationCap size={14} className="text-slate-300 group-hover:text-blue-400" />
                      {s.course?.name || "General Education"}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}
          {/* ... (keep your existing imports and logic) ... */}

          {/* ADD THIS BLOCK RIGHT AFTER YOUR STUDENT LIST MODAL */}
{/* COURSE LIST MODAL - CLEAN HIGH GRAPHICS WITH SEARCH */}
{showCourseList && (
  <div className="fixed inset-0 z-[101] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md transition-all">
    <div className="bg-white w-full max-w-md rounded-[3.5rem] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)] overflow-hidden animate-in fade-in zoom-in duration-500 border border-white/40">
      
      {/* Header Section */}
      <div className="p-10 pb-6 bg-gradient-to-b from-emerald-50/50 to-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-100/50 rounded-full blur-3xl"></div>
        
        <div className="flex justify-between items-start relative z-10 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-emerald-500 rounded-xl text-white shadow-lg shadow-emerald-200">
                <GraduationCap size={20} />
              </div>
              <span className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.3em]">Curriculum Overview</span>
            </div>
            <h3 className="font-black text-4xl tracking-tighter uppercase text-slate-800 leading-none">
              Active <br/> <span className="text-emerald-500">Courses</span>
            </h3>
          </div>
          <button 
            onClick={() => { setShowCourseList(false); setSearchTerm(''); }} 
            className="p-4 bg-white hover:bg-emerald-500 hover:text-white text-slate-400 rounded-2xl transition-all shadow-sm border border-slate-100 active:scale-95"
          >
            <X size={20}/>
          </button>
        </div>

        {/* Search Bar for Courses */}
        <div className="relative group z-10">
          <input 
            type="text" 
            placeholder="Search programs..." 
            className="w-full p-4 pl-12 bg-slate-100/50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500/50 focus:bg-white focus:ring-4 focus:ring-emerald-500/5 font-bold transition-all placeholder:text-slate-400 text-sm"
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
        </div>
      </div>

      {/* Content Area */}
      <div className="p-8 pt-2 space-y-3 max-h-[45vh] overflow-y-auto custom-scrollbar">
        {data.courseDistribution
          .filter((c: any) => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
          .map((c: any, i: number) => (
            <div key={i} className="group relative p-6 rounded-[2.2rem] bg-slate-50 border border-slate-100 hover:border-emerald-200 hover:bg-white hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300">
              <div className="flex justify-between items-center relative z-10">
                <div className="flex flex-col">
                  <span className="font-black text-slate-700 text-lg group-hover:text-emerald-700 transition-colors leading-tight">
                    {c.name}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    Dept ID: {100 + i}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <div className="h-10 w-10 bg-emerald-50 rounded-full flex items-center justify-center mb-1 group-hover:bg-emerald-500 transition-colors">
                     <Users size={16} className="text-emerald-500 group-hover:text-white" />
                  </div>
                  <div className="text-right">
                    <span className="block text-xl font-black text-slate-800 leading-none">
                      {c.count}
                    </span>
                    <span className="text-[8px] font-black text-emerald-500 uppercase tracking-tighter">Students</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
        {/* Empty State */}
        {data.courseDistribution.filter((c: any) => c.name.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
          <div className="py-12 text-center">
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No matching programs</p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-8 bg-slate-50/80 backdrop-blur-sm border-t border-slate-100">
        <div className="flex justify-between items-center px-2">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Total Programs: <span className="text-emerald-600">{data.courseDistribution.length}</span>
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black text-slate-300 uppercase">Live Update</span>
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
        </main>
      </div>
    );
  }