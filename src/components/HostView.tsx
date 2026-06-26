import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Wedding, Guest } from '../types';
import { Search, Download, Users, UserCheck, DollarSign, LogOut } from 'lucide-react';
import * as XLSX from 'xlsx';

export function HostView() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (isAuthenticated && wedding) {
      fetchGuests();
    }
  }, [isAuthenticated, wedding]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.from('weddings').select('*').eq('host_username', username).eq('host_password', password).single();
    if (data) {
      setWedding(data);
      setIsAuthenticated(true);
    } else {
      alert('ព័ត៌មានចូលមិនត្រឹមត្រូវ! (Invalid credentials)');
    }
  };

  const fetchGuests = async () => {
    if (!wedding) return;
    const { data } = await supabase.from('guests').select('*').eq('wedding_id', wedding.id).order('created_at', { ascending: false });
    if (data) setGuests(data);
  };

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(guests.map(g => ({
      'ឈ្មោះ (Name)': g.name,
      'លេខទូរស័ព្ទ (Phone)': g.phone,
      'អ្នកមកជាមួយ (Companions)': g.companions,
      'ទំនាក់ទំនង (Relation)': g.relation_type,
      'ប្រាក់ចងដៃ (Amount)': g.amount,
      'ស្ថានភាព (Status)': g.status,
      'កំណត់សម្គាល់ (Notes)': g.note,
      'កាលបរិច្ឆេទ (Date)': new Date(g.created_at).toLocaleString()
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Guests");
    XLSX.writeFile(wb, `${wedding?.title}_Guests.xlsx`);
  };

  const filteredGuests = guests.filter(g => 
    g.name.toLowerCase().includes(search.toLowerCase()) || 
    g.phone.includes(search)
  );

  const totalRegistered = guests.length;
  const approvedGuests = guests.filter(g => g.status === 'approved');
  const actualAttendees = approvedGuests.length + approvedGuests.reduce((sum, g) => sum + (g.companions || 0), 0);
  const totalGiftMoney = guests.reduce((sum, g) => sum + Number(g.amount || 0), 0);

  if (!isAuthenticated) {
    return (
      <div className="max-w-sm mx-auto bg-white rounded-3xl border border-slate-100 shadow-sm p-8 mt-12">
        <h2 className="text-xl font-bold font-hanuman text-slate-800 text-center mb-6">ចូលគណនីម្ចាស់កម្មវិធី</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 ml-1">ឈ្មោះអ្នកប្រើប្រាស់</label>
            <input required type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 ml-1">ពាក្យសម្ងាត់</label>
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm" />
          </div>
          <button type="submit" className="w-full py-4 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-2xl shadow-lg shadow-pink-200 transition-all mt-4">
            ចូល (Login)
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex justify-between items-center bg-white p-5 rounded-3xl shadow-sm border border-slate-100 shrink-0">
        <h2 className="text-xl font-bold font-hanuman text-slate-800">{wedding?.title}</h2>
        <button onClick={() => setIsAuthenticated(false)} className="px-5 py-2.5 text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors text-xs font-bold flex items-center gap-2">
          <LogOut className="w-4 h-4" /> ចាកចេញ
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between h-32">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">សរុបភ្ញៀវចុះឈ្មោះ</span>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-800">{totalRegistered}</span>
            {/* <span className="text-[10px] text-pink-500 font-bold bg-pink-50 px-2 py-1 rounded-full">+0 ថ្ងៃនេះ</span> */}
          </div>
        </div>
        
        <div className="bg-slate-800 p-5 rounded-3xl border border-slate-700 shadow-md flex flex-col justify-between text-white h-32">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">ចំនួនអ្នកចូលរួមសរុប</span>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-white">{actualAttendees}</span>
            <span className="text-xs opacity-60 font-medium">គ្រួសារ & មិត្តភក្តិ</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between border-l-4 border-l-emerald-400 h-32">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">ថវិកាសរុប (USD)</span>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-800 tracking-tighter">${totalGiftMoney.toFixed(2)}</span>
            {/* <span className="text-emerald-500 text-sm font-bold">$ AVG {totalRegistered > 0 ? (totalGiftMoney/totalRegistered).toFixed(0) : 0}</span> */}
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden min-h-[400px]">
        <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 w-full">
            <h3 className="text-slate-800 font-bold font-hanuman whitespace-nowrap">របាយការណ៍ភ្ញៀវ</h3>
            <div className="relative flex-1 max-w-xs">
              <input 
                type="text" placeholder="ស្វែងរកឈ្មោះ ឬ លេខទូរស័ព្ទ..." 
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-200 bg-slate-50 text-xs focus:outline-none"
              />
              <Search className="absolute left-4 top-2.5 text-slate-400 w-4 h-4" />
            </div>
          </div>
          <button onClick={handleExport} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full text-xs font-bold hover:bg-slate-200 flex items-center gap-2 transition-colors">
            <Download className="w-4 h-4" /> ទាញយករបាយការណ៍ (Excel)
          </button>
        </div>
        
        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 bg-slate-50 text-slate-400 uppercase text-[10px] font-bold tracking-widest border-b border-slate-100 z-10">
              <tr>
                <th className="px-6 py-4">ឈ្មោះ</th>
                <th className="px-4 py-4">ទូរស័ព្ទ</th>
                <th className="px-4 py-4">អ្នកមកជាមួយ</th>
                <th className="px-4 py-4">ទំនាក់ទំនង</th>
                <th className="px-4 py-4">ប្រាក់ចងដៃ</th>
                <th className="px-4 py-4 text-center">ស្ថានភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filteredGuests.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400 font-medium text-sm">មិនមានទិន្នន័យទេ</td></tr>
              ) : filteredGuests.map(guest => (
                <tr key={guest.id} className={`hover:bg-slate-50 transition-colors ${guest.status === 'pending' ? 'bg-amber-50/20' : ''}`}>
                  <td className="px-6 py-4 font-semibold text-slate-700">{guest.name}</td>
                  <td className="px-4 py-4 text-slate-500 font-mono">{guest.phone}</td>
                  <td className="px-4 py-4 text-slate-500">+{guest.companions} នាក់</td>
                  <td className="px-4 py-4 text-slate-500">{guest.relation_type}</td>
                  <td className="px-4 py-4 font-bold text-slate-800">${guest.amount}</td>
                  <td className="px-4 py-4">
                    <div className="flex justify-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${guest.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        {guest.status === 'approved' ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
