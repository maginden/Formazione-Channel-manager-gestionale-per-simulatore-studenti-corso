'use client';

import React from 'react';
import { FileSpreadsheet, Calculator, Info, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function ExcelGuide() {
  const formulas = [
    {
      title: 'Calcolo Totale Soggiorno',
      formula: '= (Notti * Tariffa) + Extra',
      description: 'Calcola il totale lordo del soggiorno includendo eventuali servizi aggiuntivi.',
      example: '=(B2 * C2) + D2'
    },
    {
      title: 'Calcolo IVA (10%)',
      formula: '= Totale / 1.10',
      description: 'Scorporo dell\'IVA per ottenere l\'imponibile (utile per la fatturazione).',
      example: '=E2 / 1.10'
    },
    {
      title: 'Tassa di Soggiorno',
      formula: '= Notti * NumeroOspiti * QuotaTassa',
      description: 'Calcolo della tassa di soggiorno comunale (es: €2.00 a persona a notte).',
      example: '=B2 * F2 * 2'
    },
    {
      title: 'Occupazione Media',
      formula: '= CamereVendute / CamereTotali',
      description: 'Percentuale di occupazione dell\'hotel per un determinato periodo.',
      example: '=G2 / 5'
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-emerald-600 rounded-3xl p-8 text-white shadow-lg shadow-emerald-600/20">
        <div className="flex items-center gap-4 mb-4">
          <FileSpreadsheet className="w-10 h-10 text-emerald-200" />
          <h2 className="text-3xl font-bold">Guida Excel per il Gestionale</h2>
        </div>
        <p className="text-emerald-100 text-lg">
          Utilizza queste formule per automatizzare i tuoi report e la contabilità dell&apos;hotel.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {formulas.map((f, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-50 rounded-lg">
                <Calculator className="w-5 h-5 text-emerald-600" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg">{f.title}</h3>
            </div>
            <div className="bg-slate-900 p-4 rounded-xl mb-4 font-mono text-emerald-400 text-sm">
              {f.formula}
            </div>
            <p className="text-slate-500 text-sm mb-4">{f.description}</p>
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Esempio Excel</span>
              <code className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{f.example}</code>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Info className="w-6 h-6 text-blue-500" />
          Istruzioni per la Creazione del Foglio di Calcolo
        </h3>
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold shrink-0">1</div>
            <div>
              <p className="font-bold text-slate-900">Imposta le Colonne</p>
              <p className="text-slate-500 text-sm">Crea un foglio con le seguenti intestazioni: Data, Ospite, Camera, Notti, Tariffa, Extra, Totale, IVA, Tassa.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold shrink-0">2</div>
            <div>
              <p className="font-bold text-slate-900">Formatta come Tabella</p>
              <p className="text-slate-500 text-sm">Seleziona i dati e premi <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded text-xs">Ctrl + T</kbd>. Questo permetterà alle formule di espandersi automaticamente.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold shrink-0">3</div>
            <div>
              <p className="font-bold text-slate-900">Usa la Formattazione Condizionale</p>
              <p className="text-slate-500 text-sm">Evidenzia in rosso le celle dove il Totale è superiore a €500 per monitorare i pagamenti importanti.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-3xl p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          <h3 className="text-xl font-bold">Consiglio Pro</h3>
        </div>
        <p className="text-slate-400 leading-relaxed">
          Esporta i dati dal PMS &quot;Da Pippino&quot; in formato CSV e importali in Excel usando la funzione &quot;Dati &gt; Da Testo/CSV&quot; per mantenere la formattazione corretta delle date e dei numeri.
        </p>
      </div>
    </div>
  );
}
