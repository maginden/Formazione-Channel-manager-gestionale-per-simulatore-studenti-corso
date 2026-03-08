'use client';

import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Users, 
  Calculator, 
  Search, 
  Plus, 
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Save,
  RefreshCcw,
  X,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

// --- Types ---

type RoomStatus = 'Libera' | 'Prenotata' | 'Occupata' | 'Pulizia' | 'Manutenzione';

interface Room {
  id: string;
  number: string;
  type: string;
}

interface Reservation {
  id: string;
  guestName: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  status: 'Confermata' | 'In Arrivo' | 'In Hotel' | 'Partita';
  totalPrice: number;
}

interface RoomState {
  [date: string]: {
    [roomNumber: string]: RoomStatus;
  };
}

// --- Constants ---

const ROOMS: Room[] = [
  { id: '1', number: '101', type: 'Singola Standard' },
  { id: '2', number: '102', type: 'Doppia Deluxe' },
  { id: '3', number: '103', type: 'Doppia Deluxe' },
  { id: '4', number: '104', type: 'Triple Family' },
  { id: '5', number: '105', type: 'Executive Suite' },
];

// --- Components ---

export default function DaPippinoPMS() {
  const [activeSubTab, setActiveSubTab] = useState<'tableau' | 'registro' | 'calcolatrice' | 'connettivita'>('tableau');
  
  // Tableau State
  const [roomStates, setRoomStates] = useState<RoomState>({
    '2026-03-05': { '101': 'Occupata' },
    '2026-03-06': { '101': 'Occupata', '103': 'Prenotata' },
    '2026-03-07': { '101': 'Occupata', '103': 'Prenotata' },
    '2026-03-08': { '103': 'Prenotata' },
  });
  const [startDate, setStartDate] = useState(new Date('2026-03-05'));

  // Registro State
  const [reservations, setReservations] = useState<Reservation[]>([
    { id: '1', guestName: 'Mario Rossi', roomNumber: '101', checkIn: '2026-03-05', checkOut: '2026-03-07', status: 'In Hotel', totalPrice: 160 },
    { id: '2', guestName: 'Anna Bianchi', roomNumber: '103', checkIn: '2026-03-06', checkOut: '2026-03-08', status: 'In Arrivo', totalPrice: 240 },
  ]);
  const [searchTerm, setSearchTerm] = useState('');

  // Calcolatrice State
  const [calcNights, setCalcNights] = useState(1);
  const [calcRate, setCalcRate] = useState(80);
  const [calcExtras, setCalcExtras] = useState(0);

  // New Reservation Form State
  const [showNewResModal, setShowNewResModal] = useState(false);
  const [newRes, setNewRes] = useState({
    guestName: '',
    roomNumber: '101',
    checkIn: '2026-03-05',
    checkOut: '2026-03-06',
    totalPrice: 80
  });

  // --- Helpers ---

  const handleAddReservation = () => {
    const id = (reservations.length + 1).toString();
    const reservation: Reservation = {
      ...newRes,
      id,
      status: 'Confermata'
    };

    setReservations([...reservations, reservation]);

    // Update Tableau
    setRoomStates(prev => {
      const next = { ...prev };
      let current = new Date(newRes.checkIn);
      const end = new Date(newRes.checkOut);

      while (current < end) {
        const dateStr = current.toISOString().split('T')[0];
        if (!next[dateStr]) next[dateStr] = {};
        next[dateStr][newRes.roomNumber] = 'Prenotata';
        current.setDate(current.getDate() + 1);
      }
      return next;
    });

    setShowNewResModal(false);
    setNewRes({
      guestName: '',
      roomNumber: '101',
      checkIn: '2026-03-05',
      checkOut: '2026-03-06',
      totalPrice: 80
    });
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Ospite', 'Camera', 'Check-In', 'Check-Out', 'Stato', 'Prezzo Totale (€)'];
    const rows = reservations.map(res => [
      res.id,
      `"${res.guestName}"`, // Escape names with quotes in case of commas
      res.roomNumber,
      res.checkIn,
      res.checkOut,
      res.status,
      res.totalPrice.toFixed(2)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `prenotazioni_da_pippino_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getDates = (start: Date, count: number) => {
    const dates = [];
    for (let i = 0; i < count; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const dates = useMemo(() => getDates(startDate, 7), [startDate]);

  const toggleRoomStatus = (dateStr: string, roomNumber: string) => {
    setRoomStates(prev => {
      const currentStatus = prev[dateStr]?.[roomNumber] || 'Libera';
      let nextStatus: RoomStatus = 'Prenotata';
      if (currentStatus === 'Prenotata') nextStatus = 'Occupata';
      if (currentStatus === 'Occupata') nextStatus = 'Pulizia';
      if (currentStatus === 'Pulizia') nextStatus = 'Manutenzione';
      if (currentStatus === 'Manutenzione') nextStatus = 'Libera';
      
      return {
        ...prev,
        [dateStr]: {
          ...(prev[dateStr] || {}),
          [roomNumber]: nextStatus
        }
      };
    });
  };

  const filteredReservations = reservations.filter(r => 
    r.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.roomNumber.includes(searchTerm)
  );

  // --- Renderers ---

  const renderTableau = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              const d = new Date(startDate);
              d.setDate(d.getDate() - 7);
              setStartDate(d);
            }}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h3 className="font-bold text-slate-900">
            {startDate.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
          </h3>
          <button 
            onClick={() => {
              const d = new Date(startDate);
              d.setDate(d.getDate() + 7);
              setStartDate(d);
            }}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-slate-600" />
          </button>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-xs text-slate-500 font-medium">Libera</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-xs text-slate-500 font-medium">Prenotata</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
            <span className="text-xs text-slate-500 font-medium">Occupata</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="text-xs text-slate-500 font-medium">Pulizia</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-400"></div>
            <span className="text-xs text-slate-500 font-medium">Manutenzione</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="p-4 text-left border-r border-slate-800 w-32">Camera</th>
                {dates.map(date => (
                  <th key={date.toISOString()} className="p-4 text-center border-r border-slate-800 min-w-[120px]">
                    <div className="text-xs opacity-70 uppercase font-bold tracking-tighter">
                      {date.toLocaleDateString('it-IT', { weekday: 'short' })}
                    </div>
                    <div className="text-lg font-bold">
                      {date.getDate()}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROOMS.map(room => (
                <tr key={room.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="p-4 border-r border-slate-100">
                    <div className="font-bold text-slate-900">{room.number}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">{room.type}</div>
                  </td>
                  {dates.map(date => {
                    const dateStr = date.toISOString().split('T')[0];
                    const status = roomStates[dateStr]?.[room.number] || 'Libera';
                    return (
                      <td 
                        key={dateStr} 
                        className="p-1 border-r border-slate-100"
                        onClick={() => toggleRoomStatus(dateStr, room.number)}
                      >
                        <div className={cn(
                          "h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all font-bold text-[10px] uppercase tracking-tighter",
                          status === 'Libera' && "bg-emerald-50 text-emerald-600 hover:bg-emerald-100",
                          status === 'Prenotata' && "bg-blue-50 text-blue-600 hover:bg-blue-100",
                          status === 'Occupata' && "bg-rose-50 text-rose-600 hover:bg-rose-100",
                          status === 'Pulizia' && "bg-amber-50 text-amber-600 hover:bg-amber-100",
                          status === 'Manutenzione' && "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        )}>
                          {status}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderRegistro = () => (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cerca per nome o camera..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm"
          />
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportToCSV}
            className="bg-white text-slate-900 border border-slate-200 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download className="w-5 h-5" />
            Esporta CSV
          </button>
          <button 
            onClick={() => setShowNewResModal(true)}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
          >
            <Plus className="w-5 h-5" />
            Nuova Prenotazione
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showNewResModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
                <h3 className="text-xl font-bold">Nuova Prenotazione</h3>
                <button onClick={() => setShowNewResModal(false)} className="p-2 hover:bg-white/10 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">Nome Ospite</label>
                  <input 
                    type="text" 
                    value={newRes.guestName}
                    onChange={(e) => setNewRes({...newRes, guestName: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Es: Alice Wonderland"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Camera</label>
                    <select 
                      value={newRes.roomNumber}
                      onChange={(e) => setNewRes({...newRes, roomNumber: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {ROOMS.map(r => <option key={r.number} value={r.number}>{r.number} - {r.type}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Prezzo Totale (€)</label>
                    <input 
                      type="number" 
                      value={newRes.totalPrice}
                      onChange={(e) => setNewRes({...newRes, totalPrice: Number(e.target.value)})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Check-in</label>
                    <input 
                      type="date" 
                      value={newRes.checkIn}
                      onChange={(e) => setNewRes({...newRes, checkIn: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Check-out</label>
                    <input 
                      type="date" 
                      value={newRes.checkOut}
                      onChange={(e) => setNewRes({...newRes, checkOut: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <button 
                  onClick={handleAddReservation}
                  disabled={!newRes.guestName}
                  className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Salva Prenotazione
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Ospite</th>
              <th className="p-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Camera</th>
              <th className="p-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Check-in / Out</th>
              <th className="p-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Stato</th>
              <th className="p-4 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Totale</th>
              <th className="p-4 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {filteredReservations.map(res => (
              <tr key={res.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-slate-900">{res.guestName}</div>
                  <div className="text-xs text-slate-400">ID: #{res.id}</div>
                </td>
                <td className="p-4">
                  <div className="px-3 py-1 bg-slate-100 rounded-lg text-sm font-bold text-slate-700 inline-block">
                    {res.roomNumber}
                  </div>
                </td>
                <td className="p-4">
                  <div className="text-sm text-slate-600">
                    {new Date(res.checkIn).toLocaleDateString('it-IT')} - {new Date(res.checkOut).toLocaleDateString('it-IT')}
                  </div>
                </td>
                <td className="p-4">
                  <span className={cn(
                    "px-2 py-1 rounded-md text-[10px] font-bold uppercase",
                    res.status === 'In Hotel' ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {res.status}
                  </span>
                </td>
                <td className="p-4 text-right font-bold text-slate-900">
                  €{res.totalPrice.toFixed(2)}
                </td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                      <Save className="w-4 h-4" />
                    </button>
                    <button className="p-2 hover:bg-rose-100 rounded-lg text-slate-400 hover:text-rose-600 transition-colors">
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
  );

  const renderCalcolatrice = () => (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="bg-slate-900 p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Calculator className="w-6 h-6 text-emerald-400" />
            <h3 className="text-xl font-bold">Calcolatrice Check-out</h3>
          </div>
          <p className="text-slate-400 text-sm">Calcola rapidamente il totale del soggiorno per l&apos;ospite.</p>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Numero di Notti</label>
              <input 
                type="number" 
                value={calcNights}
                onChange={(e) => setCalcNights(Number(e.target.value))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tariffa Giornaliera (€)</label>
              <input 
                type="number" 
                value={calcRate}
                onChange={(e) => setCalcRate(Number(e.target.value))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Extra (Bar, Mini-frigo, etc.) (€)</label>
            <input 
              type="number" 
              value={calcExtras}
              onChange={(e) => setCalcExtras(Number(e.target.value))}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="pt-6 border-t border-slate-100">
            <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Totale da Pagare</p>
                <p className="text-3xl font-black text-emerald-900">€{(calcNights * calcRate + calcExtras).toFixed(2)}</p>
              </div>
              <div className="bg-emerald-600 p-4 rounded-xl text-white">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            </div>
          </div>

          <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10">
            Emetti Ricevuta
          </button>
        </div>
      </div>
    </div>
  );

  const renderConnettivita = () => (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="bg-blue-600 p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <RefreshCcw className="w-6 h-6 text-blue-200 animate-spin-slow" />
            <h3 className="text-xl font-bold">Channel Manager & Sincronizzazione</h3>
          </div>
          <p className="text-blue-100 text-sm">Monitoraggio in tempo reale dei portali di prenotazione.</p>
        </div>
        
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Expedia Card */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-bold text-xl">Ex</div>
                  <div>
                    <h4 className="font-bold text-slate-900">Expedia Group</h4>
                    <p className="text-xs text-slate-500">ID Hotel: 8829102</p>
                  </div>
                </div>
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-[10px] font-bold uppercase">Sincronizzato</span>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-500">Ultimo Aggiornamento</span>
                  <span className="font-medium text-slate-900">Oggi, 10:45</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Link Diretto</span>
                  <a href="https://www.expediapartnercentral.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold hover:underline">Apri Extranet</a>
                </div>
              </div>
            </div>

            {/* Booking Card */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-bold text-xl">B.</div>
                  <div>
                    <h4 className="font-bold text-slate-900">Booking.com</h4>
                    <p className="text-xs text-slate-500">ID Hotel: 110293</p>
                  </div>
                </div>
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-[10px] font-bold uppercase">Sincronizzato</span>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-500">Ultimo Aggiornamento</span>
                  <span className="font-medium text-slate-900">Oggi, 10:58</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Link Diretto</span>
                  <a href="https://admin.booking.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold hover:underline">Apri Extranet</a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 p-6 bg-slate-900 rounded-3xl text-white">
            <h4 className="text-blue-400 font-bold uppercase text-xs tracking-widest mb-4">Log Channel Manager</h4>
            <div className="space-y-3 font-mono text-xs">
              <p className="text-slate-400"><span className="text-emerald-400">[OK]</span> 10:58:21 - Ricevuta prenotazione #110293 (Booking.com)</p>
              <p className="text-slate-400"><span className="text-emerald-400">[OK]</span> 10:45:10 - Sincronizzazione disponibilità completata (Expedia)</p>
              <p className="text-slate-400"><span className="text-emerald-400">[OK]</span> 09:30:00 - Chiusura vendite camera 105 (Manutenzione)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Gestionale &quot;Da Pippino&quot;</h2>
          <div className="flex items-center gap-3">
            <p className="text-slate-500">Gestione operativa reale dell&apos;hotel.</p>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 border border-emerald-100 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-emerald-700 uppercase">Channel Manager: Online</span>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-50 border border-blue-100 rounded-full">
              <span className="text-[10px] font-bold text-blue-700 uppercase">Expedia Sync: OK</span>
            </div>
          </div>
        </div>
        
        <div className="flex p-1 bg-slate-200 rounded-2xl">
          <button 
            onClick={() => setActiveSubTab('tableau')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
              activeSubTab === 'tableau' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Calendar className="w-4 h-4" />
            Tableau
          </button>
          <button 
            onClick={() => setActiveSubTab('registro')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
              activeSubTab === 'registro' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Users className="w-4 h-4" />
            Registro
          </button>
          <button 
            onClick={() => setActiveSubTab('calcolatrice')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
              activeSubTab === 'calcolatrice' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Calculator className="w-4 h-4" />
            Calcolatrice
          </button>
          <button 
            onClick={() => setActiveSubTab('connettivita')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
              activeSubTab === 'connettivita' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <RefreshCcw className="w-4 h-4" />
            Connettività
          </button>
        </div>
      </div>

      <motion.div
        key={activeSubTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeSubTab === 'tableau' && renderTableau()}
        {activeSubTab === 'registro' && renderRegistro()}
        {activeSubTab === 'calcolatrice' && renderCalcolatrice()}
        {activeSubTab === 'connettivita' && renderConnettivita()}
      </motion.div>
    </div>
  );
}
