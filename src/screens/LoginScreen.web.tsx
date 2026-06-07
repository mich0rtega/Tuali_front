/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Mail, KeyRound, AlertCircle, Sparkles, TrendingUp, Compass, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const LoginScreen: React.FC = () => {
  const login = useAppStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Dynamically load Tailwind CSS CDN for styling on the web
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const existingScript = document.getElementById('tailwind-cdn');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://cdn.tailwindcss.com';
        script.id = 'tailwind-cdn';
        document.head.appendChild(script);
      }
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Simulate light network delay
    setTimeout(() => {
      if (
        email.trim().toLowerCase() === 'repartidor@tuali.com' &&
        password === 'arca'
      ) {
        login('ARC-38920', 'Carlos Mendoza');
      } else {
        setError('Credenciales inválidas. Copia los accesos rápidos indicados abajo.');
        setIsLoading(false);
      }
    }, 700);
  };

  const handleAutofill = () => {
    setEmail('repartidor@tuali.com');
    setPassword('arca');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-6 font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-12 md:min-h-[580px]">
        
        {/* Left Side: Brand Visuals and Impact Pitch */}
        <div className="hidden md:flex md:col-span-5 bg-[#723926] p-8 text-white flex-col justify-between relative overflow-hidden">
          {/* Subtle background abstract circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-16 translate-x-16 blur-xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#E71832]/20 rounded-full translate-y-32 -translate-x-16 blur-2xl" />
          
          <div className="relative z-10 text-left">
            <span className="bg-[#E71832] text-white text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              Arca Continental
            </span>
            <h2 className="text-3xl font-bold mt-6 tracking-tight leading-tight">
              Previendo la Sustitución, <br/>
              <span className="text-[#E71832]">Asegurando la Confianza.</span>
            </h2>
            <p className="text-sm text-yellow-100/85 mt-4 leading-relaxed">
              Tuali es la plataforma inteligente que evita decisiones a ciegas en bodega e inventario de camión.
            </p>
          </div>

          <div className="relative z-10 my-8 space-y-4 text-left">
            <div className="flex items-start gap-3">
              <span className="p-2 rounded-xl bg-white/10 text-white shrink-0 mt-0.5">
                <TrendingUp size={16} />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Predicciones Estadísticas</p>
                <p className="text-xs text-white/70">Recomienda sustitutos viables como Sprite basados en historial de compras del sector.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="p-2 rounded-xl bg-white/10 text-white shrink-0 mt-0.5">
                <Compass size={16} />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Logística de Precisión</p>
                <p className="text-xs text-white/70">Interacción directa con mapa, control de incident de ruta e inventario en tiempo real.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="p-2 rounded-xl bg-white/10 text-white shrink-0 mt-0.5">
                <CheckCircle2 size={16} />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Alertas Proactivas</p>
                <p className="text-xs text-white/70">Manda notificaciones al cliente: "Tu pedido podría tener un ajuste" antes de que llegue la unidad.</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-xs text-white/50 border-t border-white/10 pt-4 flex justify-between items-center">
            <span>Operación Arca Continental</span>
            <span>v2.4.0</span>
          </div>
        </div>

        {/* Right Side: Login Form with the Tuali Logo Space */}
        <div className="col-span-1 md:col-span-7 p-6 sm:p-8 md:p-12 flex flex-col justify-between bg-white relative">
          
          {/* Header & Logo Space */}
          <div className="w-full flex flex-col items-center md:items-start text-left">
            
            {/* Tuali Logo Container */}
            <div id="tuali-logo-container" className="flex items-center gap-3 mb-6 bg-slate-50 p-2.5 rounded-2xl border border-slate-100 pr-5 shadow-sm">
              <div className="w-12 h-12 bg-[#E71832] rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-md shadow-[#E71832]/20">
                T
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-2xl tracking-tight text-slate-800">tuali</span>
                  <span className="text-[10px] bg-amber-100 text-[#723926] font-bold px-1.5 py-0.5 rounded">CONECTADO</span>
                </div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">ARCA CONTINENTAL</p>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              Iniciar Sesión
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Ingresa tus credenciales de operador para iniciar la ruta de reparto.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4 my-6 text-left">
            {error && (
              <div className="p-3 bg-red-50 text-[#E71832] rounded-xl text-xs flex items-start gap-2.5 border border-red-100 animate-pulse">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">Correo Electrónico</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  id="email-input"
                  required
                  placeholder="repartidor@tuali.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E71832] focus:border-transparent transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">Contraseña de Acceso</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <KeyRound size={16} />
                </span>
                <input
                  type="password"
                  id="password-input"
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E71832] focus:border-transparent transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              disabled={isLoading}
              className="w-full py-3 bg-[#E71832] text-white font-semibold rounded-xl text-sm hover:bg-[#c2142a] active:scale-[0.99] transition-all shadow-md shadow-[#E71832]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:pointer-events-none"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Iniciar Jornada'
              )}
            </button>
          </form>

          {/* Demo Helper Box with 1-Click Access */}
          <div className="bg-amber-50/70 border border-amber-200/50 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-left">
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full inline-block mb-1">
                Acceso Demostración
              </span>
              <p className="text-xs text-slate-600">
                Usa el botón para rellenar de manera automática las credenciales autorizadas e iniciar tu ruta.
              </p>
            </div>
            <button
              type="button"
              id="autofill-btn"
              onClick={handleAutofill}
              className="w-full sm:w-auto text-xs bg-white text-[#723926] font-semibold border border-amber-200 shadow-sm px-4 py-2.5 rounded-lg hover:bg-amber-50 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Sparkles size={13} className="text-amber-500" />
              Auto-completar
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
