import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { Wedding, Guest } from '../types';
import { Search, Trash2, Check, UserPlus, LogOut, QrCode, X } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export function AdminView() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [selectedWeddingId, setSelectedWeddingId] = useState<string>('');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [search, setSearch] = useState('');
  
  // New Wedding Form
  const [newWedding, setNewWedding] = useState({ title: '', host_username: '', host_password: '', khqr_img_url: '' });
  const [showNewWedding, setShowNewWedding] = useState(false);

  // Scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWeddings();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (selectedWeddingId) {
      fetchGuests();
    } else {
      setGuests([]);
    }
  }, [selectedWeddingId]);

  useEffect(() => {
    if (isScanning && !scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );
      
      scannerRef.current.render(async (decodedText) => {
        // on success
        if (scannerRef.current) {
          scannerRef.current.pause(true);
        }
        
        try {
          const { data, error } = await supabase.from('guests').select('*').eq('id', decodedText).single();
          if (error || !data) {
            setScanMessage({ type: 'error', text: 'រកមិនឃើញភ្ញៀវនេះទេ! (Guest not found)' });
          } else {
            if (data.status === 'approved') {
              setScanMessage({ type: 'success', text: `ភ្ញៀវ ${data.name} បានអនុម័តរួចហើយ!` });
            } else {
              await updateGuestStatus(data.id, 'approved');
              setScanMessage({ type: 'success', text: `បានអនុម័តភ្ញៀវ ${data.name} ដោយជោគជ័យ!` });
            }
          }
        } catch (e) {
          setScanMessage({ type: 'error', text: 'មានបញ្ហាពេលស្កេន! (Error scanning)' });
        }
        
        setTimeout(() => {
          setScanMessage(null);
          if (scannerRef.current) {
            scannerRef.current.resume();
          }
        }, 3000);
        
      }, (error) => {
        // on error (ignore frequent errors)
      });
    }

    return () => {
      if (scannerRef.current && !isScanning) {
        scannerRef.current.clear().catch(e => console.error(e));
        scannerRef.current = null;
      }
    };
  }, [isScanning]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Simplified login for prototype
    const { data, error } = await supabase.from('admins').select('*').eq('username', username).eq('password', password).single();
    if (data) setIsAuthenticated(true);
    else alert('ព័ត៌មានចូលមិនត្រឹមត្រូវ! (Invalid credentials)');
  };

  const fetchWeddings = async () => {
    const { data } = await supabase.from('weddings').select('*').order('created_at', { ascending: false });
    if (data) {
      setWeddings(data);
      if (data.length > 0 && !selectedWeddingId) setSelectedWeddingId(data[0].id);
    }
  };

  const fetchGuests = async () => {
    if (!selectedWeddingId) return;
    const { data } = await supabase.from('guests').select('*').eq('wedding_id', selectedWeddingId).order('created_at', { ascending: false });
    if (data) setGuests(data);
  };

  const createWedding = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('weddings').insert([newWedding]);
    if (!error) {
      setShowNewWedding(false);
      setNewWedding({ title: '', host_username: '', host_password: '', khqr_img_url: '' });
      fetchWeddings();
    } else {
      alert(error.message);
    }
  };

  const updateGuestStatus = async (id: string, status: 'approved') => {
    const { error } = await supabase.from('guests').update({ status }).eq('id', id);
    if (!error) fetchGuests();
  };

  const deleteGuest = async (id: string) => {
    if (!confirm('តើអ្នកពិតជាចង់លុបមែនទេ? (Are you sure?)')) return;
    const { error } = await supabase.from('guests').delete().eq('id', id);
    if (!error) fetchGuests();
  };

  const filteredGuests = guests.filter(g => 
    g.name.toLowerCase().includes(search.toLowerCase()) || 
    g.phone.includes(search)
  );

  if (!isAuthenticated) {
    return (
      <div className="max-w-sm mx-auto bg-white rounded-3xl border border-slate-100 shadow-sm p-8 mt-12">
        <h2 className="text-xl font-bold font-hanuman text-slate-800 text-center mb-6">ចូលគណនីអ្នកគ្រប់គ្រង</h2>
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
          <button type="submit" className="w-full py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-2xl shadow-lg transition-all mt-4">
            ចូល (Login)
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-100 shrink-0">
        <div className="flex-1 w-full max-w-sm">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">ជ្រើសរើសកម្មវិធី (Select Wedding)</label>
          <select 
            className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 text-sm font-semibold focus:outline-none"
            value={selectedWeddingId}
            onChange={e => setSelectedWeddingId(e.target.value)}
          >
            {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
          </select>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={() => setIsScanning(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-5 py-3 rounded-xl transition-colors text-xs font-bold shadow-md">
            <QrCode className="w-4 h-4" /> ស្កេន QR
          </button>
          <button onClick={() => setShowNewWedding(!showNewWedding)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-pink-50 hover:bg-pink-100 text-pink-600 px-5 py-3 rounded-xl transition-colors text-xs font-bold">
            <UserPlus className="w-4 h-4" /> បង្កើតកម្មវិធីថ្មី
          </button>
          <button onClick={() => setIsAuthenticated(false)} className="px-5 py-3 text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors text-xs font-bold flex items-center justify-center">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isScanning && (
        <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg font-hanuman">ស្កេន QR កូដភ្ញៀវ</h3>
              <button onClick={() => {
                setIsScanning(false);
                if (scannerRef.current) {
                  scannerRef.current.clear().catch(e => console.error(e));
                  scannerRef.current = null;
                }
              }} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div id="reader" className="w-full rounded-2xl overflow-hidden border-2 border-slate-100"></div>
            
            {scanMessage && (
              <div className={`mt-4 p-4 rounded-xl text-center font-bold text-sm ${scanMessage.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                {scanMessage.text}
              </div>
            )}
            <p className="text-xs text-center text-slate-400 mt-4">ដាក់ QR Code ចំកណ្តាលប្រអប់</p>
          </div>
        </div>
      )}

      {showNewWedding && (
        <form onSubmit={createWedding} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5 shrink-0">
          <h3 className="md:col-span-2 text-lg font-bold text-slate-800 border-b border-slate-50 pb-3 mb-1 font-hanuman">បង្កើតកម្មវិធីថ្មី (New Wedding)</h3>
          <div className="space-y-1.5"><label className="text-xs font-semibold text-slate-600 ml-1">ចំណងជើងកម្មវិធី (Title)</label><input required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none" value={newWedding.title} onChange={e=>setNewWedding({...newWedding, title: e.target.value})} /></div>
          <div className="space-y-1.5"><label className="text-xs font-semibold text-slate-600 ml-1">KHQR Image URL</label><input className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none" value={newWedding.khqr_img_url} onChange={e=>setNewWedding({...newWedding, khqr_img_url: e.target.value})} /></div>
          <div className="space-y-1.5"><label className="text-xs font-semibold text-slate-600 ml-1">ឈ្មោះគណនីម្ចាស់កម្មវិធី (Host User)</label><input required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none" value={newWedding.host_username} onChange={e=>setNewWedding({...newWedding, host_username: e.target.value})} /></div>
          <div className="space-y-1.5"><label className="text-xs font-semibold text-slate-600 ml-1">ពាក្យសម្ងាត់ (Host Pass)</label><input required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none" value={newWedding.host_password} onChange={e=>setNewWedding({...newWedding, host_password: e.target.value})} /></div>
          <div className="md:col-span-2 flex justify-end gap-2 mt-2">
            <button type="button" onClick={()=>setShowNewWedding(false)} className="px-5 py-3 text-slate-500 font-bold text-xs rounded-xl bg-slate-100 hover:bg-slate-200">បោះបង់</button>
            <button type="submit" className="px-5 py-3 bg-slate-800 text-white font-bold text-xs rounded-xl hover:bg-slate-900">រក្សាទុក</button>
          </div>
        </form>
      )}

      <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden min-h-[400px]">
        <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 w-full">
            <h3 className="text-slate-800 font-bold font-hanuman whitespace-nowrap">បញ្ជីឈ្មោះភ្ញៀវ</h3>
            <div className="relative flex-1 max-w-xs">
              <input 
                type="text" placeholder="ស្វែងរកឈ្មោះ ឬ លេខទូរស័ព្ទ..." 
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-200 bg-slate-50 text-xs focus:outline-none"
              />
              <Search className="absolute left-4 top-2.5 text-slate-400 w-4 h-4" />
            </div>
          </div>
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
                <th className="px-6 py-4 text-right">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filteredGuests.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400 font-medium text-sm">មិនមានទិន្នន័យទេ</td></tr>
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
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end items-center gap-2">
                      {guest.status === 'pending' && (
                        <button onClick={() => updateGuestStatus(guest.id, 'approved')} className="px-3 py-1 bg-pink-500 hover:bg-pink-600 text-white rounded text-[10px] font-bold transition-colors">
                          Approve
                        </button>
                      )}
                      <button onClick={() => deleteGuest(guest.id)} className="p-2 text-slate-300 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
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
