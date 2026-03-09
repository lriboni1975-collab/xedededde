import React, { useState, useEffect } from 'react';
import { Lock, ShoppingBag, ExternalLink, RefreshCw, Search, Tag, TrendingDown, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AmazonDeal } from './types';
import { fetchAmazonDeals } from './services/dealService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const [deals, setDeals] = useState<AmazonDeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeal, setSelectedDeal] = useState<AmazonDeal | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [accessLogs, setAccessLogs] = useState<any[]>([]);
  const [logPassword, setLogPassword] = useState('');
  const [isLogAuthenticated, setIsLogAuthenticated] = useState(false);
  const [logError, setLogError] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googlePassword, setGooglePassword] = useState('');

  const logAccess = async (event: string, details: string = '') => {
    try {
      await fetch('/api/log-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, details }),
      });
    } catch (e) {
      console.error('Failed to log access', e);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/logs');
      const data = await res.json();
      setAccessLogs(data);
    } catch (e) {
      console.error('Failed to fetch logs', e);
    }
  };

  const handleGoogleLogin = () => {
    setShowGoogleModal(true);
  };

  const handleGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (googleEmail.includes('@') && googlePassword.length >= 4) {
      setIsAuthenticated(true);
      setShowGoogleModal(false);
      setLoginError(false);
      loadDeals();
      logAccess('login_success', `User ${googleEmail} logged in via Google (simulated)`);
    } else {
      setLoginError(true);
    }
  };

  const handleLogAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (logPassword === '13579') {
      setIsLogAuthenticated(true);
      setLogError(false);
      fetchLogs();
    } else {
      setLogError(true);
      setLogPassword('');
    }
  };

  useEffect(() => {
    if (showLogs && isLogAuthenticated) {
      fetchLogs();
    }
  }, [showLogs, isLogAuthenticated]);

  const loadDeals = async () => {
    setLoading(true);
    const data = await fetchAmazonDeals();
    setDeals(data);
    setLoading(false);
  };

  const filteredDeals = deals.filter(deal => 
    deal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    deal.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-black/5 w-full max-w-md"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-orange-200">
              <ShoppingBag className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-semibold text-zinc-900">DealRadar</h1>
            <p className="text-zinc-500 text-sm mt-1">Accedi per continuare</p>
          </div>

          <div className="space-y-4">
            {!showGoogleModal ? (
              <button
                onClick={handleGoogleLogin}
                className="w-full bg-white border border-zinc-200 text-zinc-700 font-medium py-4 rounded-2xl hover:bg-zinc-50 transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md active:scale-[0.98]"
              >
                <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                Accedi con Google
              </button>
            ) : (
              <motion.form 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                onSubmit={handleGoogleSubmit} 
                className="space-y-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-100"
              >
                <div className="flex items-center gap-2 mb-4">
                  <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Accedi con Google</span>
                </div>
                <input
                  type="email"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="Email o telefono"
                  className="w-full bg-white border border-zinc-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                  required
                />
                <input
                  type="password"
                  value={googlePassword}
                  onChange={(e) => setGooglePassword(e.target.value)}
                  placeholder="Inserisci la password"
                  className="w-full bg-white border border-zinc-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                  required
                />
                {loginError && <p className="text-red-500 text-[10px] text-center">Credenziali non valide per l'account Google.</p>}
                <div className="flex gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowGoogleModal(false)}
                    className="flex-1 text-zinc-500 text-sm font-medium py-3"
                  >
                    Annulla
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-blue-600 text-white text-sm font-medium py-3 rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    Avanti
                  </button>
                </div>
              </motion.form>
            )}
            <p className="text-[10px] text-zinc-400 text-center px-4">
              Accedendo accetti i termini di servizio e la privacy policy del tracker.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-zinc-100 sticky top-0 z-10 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <ShoppingBag className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-zinc-900 tracking-tight uppercase">DEALRADAR</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowLogs(!showLogs)}
              className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
              title="Access Logs"
            >
              <Lock className="w-5 h-5 text-zinc-600" />
            </button>
            <button 
              onClick={loadDeals}
              disabled={loading}
              className="p-2 hover:bg-zinc-100 rounded-full transition-colors disabled:opacity-50"
            >
              <RefreshCw className={cn("w-5 h-5 text-zinc-600", loading && "animate-spin")} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-6">
        {showLogs ? (
          <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm">
            {!isLogAuthenticated ? (
              <div className="max-w-xs mx-auto py-10">
                <h2 className="text-xl font-bold text-zinc-900 mb-4 text-center">Accesso Riservato</h2>
                <form onSubmit={handleLogAuth} className="space-y-4">
                  <input
                    type="password"
                    value={logPassword}
                    onChange={(e) => setLogPassword(e.target.value)}
                    placeholder="Password Amministratore"
                    className={cn(
                      "w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all",
                      logError && "border-red-500 bg-red-50"
                    )}
                  />
                  {logError && <p className="text-red-500 text-xs text-center">Password errata</p>}
                  <button type="submit" className="w-full bg-zinc-900 text-white font-medium py-3 rounded-xl">Sblocca Log</button>
                  <button type="button" onClick={() => setShowLogs(false)} className="w-full text-zinc-500 text-sm">Annulla</button>
                </form>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-zinc-900">Log Accessi</h2>
                  <button onClick={() => setShowLogs(false)} className="text-sm text-orange-500 font-medium">Chiudi</button>
                </div>
                <div className="space-y-4">
                  {accessLogs.map((log) => (
                    <div key={log.id} className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className={cn(
                          "text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                          log.event === 'login_success' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                        )}>
                          {log.event}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-zinc-600">{log.details}</p>
                    </div>
                  ))}
                  {accessLogs.length === 0 && <p className="text-center text-zinc-500 py-10">Nessun log trovato</p>}
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Search & Stats */}
            <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Cerca offerte..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-zinc-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {['Tutte', 'Elettronica', 'Casa', 'Moda', 'Informatica'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSearchTerm(cat === 'Tutte' ? '' : cat)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                  (searchTerm === cat || (cat === 'Tutte' && searchTerm === ''))
                    ? "bg-orange-500 text-white shadow-md shadow-orange-100"
                    : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-300"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Deals Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-4 border border-zinc-100 animate-pulse">
                <div className="aspect-square bg-zinc-100 rounded-2xl mb-4" />
                <div className="h-4 bg-zinc-100 rounded w-3/4 mb-2" />
                <div className="h-4 bg-zinc-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredDeals.map((deal) => (
                <motion.div
                  key={deal.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group bg-white rounded-3xl overflow-hidden border border-zinc-100 hover:border-orange-200 transition-all hover:shadow-xl hover:shadow-orange-500/5 flex flex-col"
                >
                  <div className="relative aspect-square">
                    <img 
                      src={deal.imageUrl} 
                      alt={deal.title}
                      className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
                      -{deal.discount}
                    </div>
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-zinc-500 uppercase tracking-wider border border-zinc-100">
                      {deal.category}
                    </div>
                  </div>
                  
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-semibold text-zinc-900 line-clamp-2 mb-2 group-hover:text-orange-600 transition-colors h-12">
                      {deal.title}
                    </h3>
                    
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-2xl font-bold text-zinc-900">{deal.price}</span>
                      {deal.originalPrice && (
                        <span className="text-sm text-zinc-400 line-through">{deal.originalPrice}</span>
                      )}
                    </div>

                    {/* Price History Chart */}
                    <div className="mb-6 h-24 w-full">
                      <div className="flex items-center gap-1 mb-2">
                        <TrendingDown className="w-3 h-3 text-emerald-500" />
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Andamento Prezzo</span>
                      </div>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={deal.priceHistory}>
                          <defs>
                            <linearGradient id={`colorPrice-${deal.id}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Tooltip 
                            contentStyle={{ fontSize: '10px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                            labelStyle={{ fontWeight: 'bold' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="price" 
                            stroke="#f97316" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill={`url(#colorPrice-${deal.id})`} 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    <a 
                      href={deal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full bg-zinc-900 hover:bg-orange-500 text-white font-semibold py-3 rounded-2xl transition-all shadow-lg shadow-zinc-200 hover:shadow-orange-200"
                    >
                      Vedi su Amazon
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && filteredDeals.length === 0 && (
          <div className="text-center py-20">
            <div className="bg-zinc-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="text-zinc-400 w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-zinc-900">Nessuna offerta trovata</h3>
            <p className="text-zinc-500">Prova a cambiare i termini della ricerca</p>
          </div>
        )}
      </>
    )}
  </main>

      {/* Mobile Nav / Footer */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-md bg-zinc-900/90 backdrop-blur-md rounded-full p-2 flex items-center justify-around shadow-2xl shadow-black/20 border border-white/10">
        <button className="p-3 text-white bg-white/10 rounded-full">
          <ShoppingBag className="w-6 h-6" />
        </button>
        <button className="p-3 text-zinc-400 hover:text-white transition-colors">
          <Tag className="w-6 h-6" />
        </button>
        <button className="p-3 text-zinc-400 hover:text-white transition-colors">
          <Search className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
