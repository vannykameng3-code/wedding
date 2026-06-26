import { useState, useEffect } from 'react';
import { GuestView } from './components/GuestView';
import { AdminView } from './components/AdminView';
import { HostView } from './components/HostView';

export default function App() {
  const [view, setView] = useState<'guest' | 'admin' | 'host'>('guest');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'admin') setView('admin');
      else if (hash === 'host') setView('host');
      else setView('guest');
    };
    
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <div className="h-screen w-full bg-slate-50 flex flex-col overflow-hidden font-sans">
      <header className="h-20 bg-white border-b border-pink-100 px-4 sm:px-8 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-lg shrink-0 border-2 border-pink-100">
            <img src="/e8590c1be9a4210e36aeb8e09be051c8.jpg" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-slate-800 font-bold text-xl leading-tight font-hanuman">ប្រព័ន្ធគ្រប់គ្រងភ្ញៀវមង្គលការ</h1>
            <p className="text-pink-500 text-xs font-medium uppercase tracking-wider">Wedding Management System</p>
          </div>
        </div>
        <div className="flex gap-2">
          <a href="#guest" className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all ${view === 'guest' ? 'bg-pink-50 text-pink-600 border-pink-200' : 'bg-white text-slate-500 border-slate-200'}`}>ភ្ញៀវ</a>
          <a href="#admin" className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all shadow-sm ${view === 'admin' ? 'bg-slate-800 text-white border-slate-700' : 'bg-white text-slate-500 border-slate-200'}`}>អ្នកគ្រប់គ្រង</a>
          <a href="#host" className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all ${view === 'host' ? 'bg-slate-800 text-white border-slate-700' : 'bg-white text-slate-500 border-slate-200'}`}>ម្ចាស់កម្មវិធី</a>
        </div>
      </header>
      
      <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {view === 'guest' && <GuestView />}
          {view === 'admin' && <AdminView />}
          {view === 'host' && <HostView />}
        </div>
      </main>
      
      <footer className="h-10 bg-slate-800 flex items-center justify-center text-[10px] text-slate-500 uppercase tracking-widest shrink-0">
        Powered by WeddingHub Pro &bull; &copy; 2024 &bull; Designed for Elegance
      </footer>
    </div>
  );
}

