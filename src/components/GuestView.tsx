import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Wedding } from '../types';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import QRCode from 'react-qr-code';

export function GuestView() {
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [selectedWedding, setSelectedWedding] = useState<Wedding | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    companions: 0,
    relation_type: 'ខាងកូនកំលោះ',
    amount: '',
    note: ''
  });
  
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const [registeredGuestId, setRegisteredGuestId] = useState<string | null>(null);

  useEffect(() => {
    fetchWeddings();
  }, []);

  const fetchWeddings = async () => {
    const { data, error } = await supabase.from('weddings').select('*').order('created_at', { ascending: false });
    if (data) {
      setWeddings(data);
      if (data.length > 0) setSelectedWedding(data[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWedding) return;
    
    setStatus('submitting');
    
    const { data, error } = await supabase.from('guests').insert([{
      wedding_id: selectedWedding.id,
      name: formData.name,
      phone: formData.phone,
      companions: formData.companions,
      relation_type: formData.relation_type,
      amount: formData.amount ? parseFloat(formData.amount) : 0,
      note: formData.note,
      status: 'pending'
    }]).select('id').single();

    if (error) {
      console.error(error);
      setErrorMessage(error.message);
      setStatus('error');
    } else {
      setRegisteredGuestId(data.id);
      setStatus('success');
      setFormData({
        name: '', phone: '', companions: 0, relation_type: 'ខាងកូនកំលោះ', amount: '', note: ''
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (status === 'success') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl shadow-sm border border-pink-100 p-8 text-center mt-8">
        <div className="flex justify-center mb-4">
          <CheckCircle2 className="w-16 h-16 text-emerald-500" />
        </div>
        <h2 className="text-xl font-bold font-hanuman text-slate-800 mb-2">ចុះឈ្មោះដោយជោគជ័យ!</h2>
        <p className="text-slate-500 mb-6 text-sm">សូមរក្សាទុក QR Code នេះសម្រាប់ការចូលរួមកម្មវិធី។ សូមអរគុណ!</p>
        
        {registeredGuestId && (
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-inner inline-block">
              <QRCode value={registeredGuestId} size={150} />
            </div>
          </div>
        )}

        <button 
          onClick={() => {
            setStatus('idle');
            setRegisteredGuestId(null);
          }}
          className="w-full py-4 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-2xl shadow-lg shadow-pink-200 transition-all"
        >
          ត្រឡប់ទៅទំព័រដើម
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto bg-white rounded-3xl border border-pink-100 shadow-sm flex flex-col p-6 overflow-hidden">
      <div className="mb-6">
        <h2 className="text-slate-800 font-bold text-xl mb-1 font-hanuman">ចុះឈ្មោះភ្ញៀវកិត្តិយស</h2>
        <p className="text-slate-400 text-sm">សូមបំពេញព័ត៌មានខាងក្រោម</p>
        
        {weddings.length > 0 && (
          <div className="mt-4 space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 ml-1">ជ្រើសរើសកម្មវិធី</label>
            <select 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm"
              value={selectedWedding?.id || ''}
              onChange={(e) => {
                const w = weddings.find(w => w.id === e.target.value);
                if (w) setSelectedWedding(w);
              }}
            >
              {weddings.map(w => (
                <option key={w.id} value={w.id}>{w.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {status === 'error' && (
          <div className="bg-red-50 text-red-700 p-4 rounded-2xl flex items-center gap-2 text-sm border border-red-100">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 ml-1">ឈ្មោះ (Guest Name) *</label>
          <input required type="text" name="name" value={formData.name} onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm" placeholder="ឧ. សុខ ជា" />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 ml-1">លេខទូរស័ព្ទ (Phone Number) *</label>
          <input required type="tel" name="phone" value={formData.phone} onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm" placeholder="012 345 678" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 ml-1">ចំនួនអ្នកមកជាមួយ</label>
            <input type="number" min="0" name="companions" value={formData.companions} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 ml-1">ចំនួនប្រាក់ចងដៃ (USD)</label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-slate-400 text-sm">$</span>
              <input type="number" step="0.01" min="0" name="amount" value={formData.amount} onChange={handleChange}
                className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm" placeholder="0.00" />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 ml-1">ប្រភេទទំនាក់ទំនង (Relation)</label>
          <select name="relation_type" value={formData.relation_type} onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm">
            <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ</option>
            <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ</option>
            <option value="មិត្តភក្តិ">មិត្តភក្តិ</option>
            <option value="ផ្សេងៗ">ផ្សេងៗ</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 ml-1">កំណត់សម្គាល់ (Notes)</label>
          <textarea name="note" value={formData.note} onChange={handleChange} rows={2}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-pink-400/20 text-sm" placeholder="ព័ត៌មានបន្ថែម..."></textarea>
        </div>

        {selectedWedding?.khqr_img_url && (
          <div className="mt-6 p-4 bg-pink-50 border border-pink-100 rounded-2xl flex flex-col items-center">
            <p className="text-[10px] uppercase font-bold text-pink-400 mb-2 tracking-widest">Scan to Pay KHQR</p>
            <div className="p-1 bg-white border border-slate-200 rounded-xl shadow-inner">
              <img src={selectedWedding.khqr_img_url} alt="KHQR Code" className="w-32 h-32 object-contain rounded-lg" />
            </div>
          </div>
        )}

        <button 
          type="submit" 
          disabled={status === 'submitting' || !selectedWedding}
          className="w-full py-4 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white font-bold rounded-2xl shadow-lg shadow-pink-200 transition-all mt-4"
        >
          {status === 'submitting' ? 'កំពុងបញ្ជូន...' : 'បញ្ជូនព័ត៌មាន (Register)'}
        </button>
      </form>
    </div>
  );
}
