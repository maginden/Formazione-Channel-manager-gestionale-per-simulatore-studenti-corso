'use client';

import React, { useState } from 'react';
import { 
  Hotel, 
  Calendar, 
  Users, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  RefreshCcw, 
  XCircle,
  LayoutDashboard,
  BookOpen,
  Settings,
  Bell,
  Search,
  ChevronRight,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import ExcelGuide from './ExcelGuide';

// --- Types ---

type ScenarioStatus = 'idle' | 'in-progress' | 'completed';

interface Scenario {
  id: string;
  title: string;
  source: 'Booking.com' | 'Expedia' | 'Direct' | 'System Conflict';
  situation: string;
  guestName: string;
  bookingDetails: {
    dates: string;
    roomType: string;
    totalPrice: string;
    status: string;
  };
  task: string;
  correctProcedure: string[];
  explanation: string;
  problemType: 'check-in' | 'modification' | 'cancellation' | 'overbooking' | 'creation';
}

// --- Data ---

const PROCEDURES_DETAILS: Record<string, string[]> = {
  'Check-in': [
    'Richiedere un documento d\'identità valido (Carta d\'identità o Passaporto).',
    'Verificare la prenotazione nel PMS (Property Management System).',
    'Effettuare la pre-autorizzazione sulla carta di credito per l\'importo del soggiorno più extra.',
    'Far firmare la scheda di notifica (Privacy e termini dell\'hotel).',
    'Consegnare le chiavi e fornire informazioni su colazione, Wi-Fi e servizi.'
  ],
  'Check-out': [
    'Chiedere gentilmente come è andato il soggiorno.',
    'Verificare eventuali consumi extra (minibar, bar, ristorante) non ancora registrati.',
    'Procedere al saldo del conto e alla chiusura della pre-autorizzazione.',
    'Emettere la fattura o ricevuta fiscale corretta.',
    'Augurare un buon viaggio e invitare a lasciare una recensione.'
  ],
  'Gestione Cassa': [
    'Controllare il fondo cassa all\'inizio del turno per verificare la correttezza.',
    'Registrare ogni entrata (contanti, POS) e uscita di contante nel registro di cassa.',
    'Eseguire la chiusura del POS a fine turno.',
    'Verificare la corrispondenza tra l\'incassato fisico e i report generati dal PMS.'
  ],
  'Overbooking': [
    'Mantenere la calma e scusarsi sinceramente con l\'ospite per l\'errore di sistema.',
    'Trovare immediatamente una sistemazione alternativa in un hotel partner di pari livello o superiore.',
    'Organizzare e pagare il trasferimento gratuito (taxi) verso la nuova struttura.',
    'Offrire un benefit (cena gratuita, upgrade al prossimo soggiorno) come gesto di buona volontà.'
  ],
  'Cancellazioni': [
    'Verificare i termini della policy applicata (Rimborsabile vs Non Rimborsabile).',
    'Calcolare eventuali penali di cancellazione secondo i tempi di preavviso.',
    'Aggiornare lo stato della prenotazione nel PMS e liberare la camera.',
    'Se la prenotazione proviene da un\'OTA, verificare la sincronizzazione corretta sull\'extranet.'
  ],
  'Modifiche': [
    'Controllare la disponibilità nel PMS per le nuove date richieste.',
    'Verificare eventuali differenze tariffarie dovute alla stagionalità o al tipo di camera.',
    'Aggiornare i dettagli della prenotazione nel sistema e salvare le modifiche.',
    'Inviare una nuova conferma di prenotazione aggiornata all\'ospite.'
  ]
};

const SCENARIOS: Scenario[] = [
  {
    id: '1',
    title: 'Check-in Standard',
    source: 'Booking.com',
    guestName: 'Sarah Jenkins',
    situation: 'Sarah Jenkins arriva al banco. Ha una prenotazione da Booking.com. Il sistema mostra lo stato come "Confermato" ma il pagamento è "Paga in Hotel".',
    bookingDetails: {
      dates: '10 Marzo - 12 Marzo (2 notti)',
      roomType: 'Camera Doppia Deluxe',
      totalPrice: '€240.00',
      status: 'Confermato'
    },
    task: 'Elabora il check-in e assicurati che il pagamento sia garantito.',
    correctProcedure: [
      'Verifica l\'identità dell\'ospite confrontando il documento con il nome della prenotazione.',
      'Conferma i dettagli del soggiorno (date e tipologia camera) con l\'ospite.',
      'Striscia o inserisci la carta di credito dell\'ospite per una "Pre-autorizzazione" dell\'importo totale più un deposito cauzionale.',
      'Consegna la chiave della camera e spiega gli orari/luogo della colazione.'
    ],
    explanation: 'Per le prenotazioni "Paga in Hotel" dalle OTA (Online Travel Agencies), l\'hotel è responsabile della riscossione del pagamento. Una pre-autorizzazione garantisce che la carta sia valida e abbia fondi sufficienti.',
    problemType: 'check-in'
  },
  {
    id: '2',
    title: 'Modifica Last-Minute',
    source: 'Expedia',
    guestName: 'Michael Chen',
    situation: 'Michael Chen chiama l\'hotel. Ha prenotato tramite Expedia e vuole prolungare il soggiorno di una notte. Dice di aver provato a cambiarlo su Expedia ma era "troppo tardi".',
    bookingDetails: {
      dates: '15 Marzo - 17 Marzo (2 notti)',
      roomType: 'Executive Suite',
      totalPrice: '€450.00',
      status: 'Confermato'
    },
    task: 'Gestisci correttamente la richiesta di modifica.',
    correctProcedure: [
      "Controlla la disponibilità della camera per la notte extra nel PMS.",
      "Informa l'ospite che, poiché la prenotazione è stata effettuata tramite Expedia, dovrebbe idealmente modificarla tramite loro per mantenere i record sincronizzati.",
      "Se l'ospite insiste o Expedia è chiusa, spiega che puoi aggiungere una prenotazione 'separata' per la notte extra alla tariffa giornaliera corrente.",
      "Aggiorna le note nel PMS per collegare le due prenotazioni in modo che l'ospite non debba cambiare camera."
    ],
    explanation: "Le modifiche per le prenotazioni OTA dovrebbero idealmente avvenire prima sulla piattaforma OTA. Ciò garantisce che le commissioni e i record di pagamento rimangano accurati tra l'hotel e l'agenzia.",
    problemType: 'modification'
  },
  {
    id: '3',
    title: 'Disputa sulla Cancellazione',
    source: 'Booking.com',
    guestName: 'Elena Rodriguez',
    situation: 'Elena Rodriguez invia un\'e-mail chiedendo di cancellare la sua prenotazione "Non Rimborsabile" per domani perché il suo volo è stato cancellato. Chiede un rimborso completo.',
    bookingDetails: {
      dates: '6 Marzo - 8 Marzo (2 notti)',
      roomType: 'Singola Standard',
      totalPrice: '€180.00',
      status: 'Confermato (Non Rimborsabile)',
    },
    task: 'Rispondi alla richiesta di cancellazione secondo la policy.',
    correctProcedure: [
      'Esamina la specifica politica di cancellazione per questa prenotazione (Non Rimborsabile).',
      'Informa gentilmente l\'ospite che la prenotazione non è rimborsabile come da termini accettati al momento della prenotazione.',
      'Suggerisci di contattare la sua assicurazione di viaggio per un reclamo relativo alla cancellazione del volo.',
      'Se la direzione consente un\'eccezione, elabora la cancellazione nel PMS e attiva manualmente l\'opzione "Rimborsa" o "Annulla Penale" nell\'Extranet di Booking.com.'
    ],
    explanation: 'Le tariffe non rimborsabili sono più basse perché l\'ospite accetta il rischio. Come receptionist, devi far rispettare la policy a meno che un manager non autorizzi un\'eccezione. Documenta sempre il motivo di eventuali penali annullate.',
    problemType: 'cancellation'
  },
  {
    id: '4',
    title: 'Crisi di Overbooking',
    source: 'System Conflict',
    guestName: 'David Miller',
    situation: 'Sono le 20:00. David Miller arriva con una prenotazione confermata da Expedia. Tuttavia, il PMS mostra 0 camere disponibili perché un ospite "walk-in" è stato registrato in precedenza senza aggiornare la disponibilità OTA.',
    bookingDetails: {
      dates: '5 Marzo - 6 Marzo (1 notte)',
      roomType: 'Standard Queen',
      totalPrice: '€120.00',
      status: 'Confermato'
    },
    task: 'Risolvi la situazione di overbooking (Procedura di "Rilocazione").',
    correctProcedure: [
      'Scusati sinceramente con l\'ospite per l\'inconveniente.',
      'Contatta immediatamente un hotel partner vicino per assicurarti una camera di qualità uguale o superiore.',
      'Organizza e paga il trasporto dell\'ospite verso il nuovo hotel.',
      'L\'hotel deve coprire la differenza di costo (se presente) e la prenotazione originale deve essere contrassegnata come "Rilocata" nel sistema.'
    ],
    explanation: 'L\'overbooking accade quando il PMS e le OTA non sono sincronizzati perfettamente. "Rilocare" un ospite è una procedura standard ma costosa per mantenere la reputazione dell\'hotel e adempiere al contratto legale di una prenotazione confermata.',
    problemType: 'overbooking'
  },
  {
    id: '5',
    title: 'Inserimento Nuova Prenotazione',
    source: 'Booking.com',
    guestName: 'Alice Wonderland',
    situation: 'Alice Wonderland desidera prenotare una camera per 2 notti. L\'hotel utilizza un PMS interfacciato con Booking.com. È necessario inserire la prenotazione manualmente assicurandosi che la disponibilità venga aggiornata correttamente sui portali online.',
    bookingDetails: {
      dates: '26 Ottobre - 28 Ottobre (2 notti)',
      roomType: 'Camera King (Non fumatori)',
      totalPrice: '€320.00',
      status: 'In attesa di inserimento'
    },
    task: 'Crea la nuova prenotazione nel sistema e verifica la sincronizzazione con il Channel Manager.',
    correctProcedure: [
      'Accedere al Tableau del PMS e verificare la disponibilità per le date dal 26 al 28 Ottobre.',
      'Selezionare una Camera King disponibile e cliccare su "Nuova Prenotazione".',
      'Inserire i dati dell\'ospite: Alice Wonderland, specificando la preferenza "Non fumatori".',
      'Salvare la prenotazione e controllare nel log del Channel Manager che la disponibilità su Booking.com sia stata ridotta di una unità.'
    ],
    explanation: 'L\'inserimento accurato nel PMS è vitale. Essendo il sistema interfacciato con Booking.com, ogni prenotazione inserita localmente deve scalare immediatamente la disponibilità online per evitare l\'overbooking (doppia vendita della stessa camera).',
    problemType: 'creation'
  }
];

// --- Components ---

export default function PMSDashboard() {
  const [activeTab, setActiveTab] = useState<'training' | 'procedures' | 'excel' | 'settings'>('training');
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [completedScenarios, setCompletedScenarios] = useState<string[]>([]);
  const [isDetailsExpanded, setIsDetailsExpanded] = useState(false);
  const [selectedProcedure, setSelectedProcedure] = useState<string | null>(null);

  const handleStartScenario = (scenario: Scenario) => {
    setActiveScenario(scenario);
    setShowSolution(false);
    setIsDetailsExpanded(false);
  };

  const handleComplete = () => {
    if (activeScenario) {
      setCompletedScenarios([...completedScenarios, activeScenario.id]);
      setShowSolution(true);
    }
  };

  const handleReset = () => {
    setActiveScenario(null);
    setShowSolution(false);
  };

  const renderContent = () => {
    if (activeTab === 'procedures') {
      if (selectedProcedure) {
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <button 
              onClick={() => setSelectedProcedure(null)}
              className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 font-bold transition-colors mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              Torna alle Procedure
            </button>
            
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-emerald-600 p-8 text-white">
                <BookOpen className="w-12 h-12 mb-4 opacity-80" />
                <h2 className="text-3xl font-bold">{selectedProcedure}</h2>
                <p className="text-emerald-100 mt-2">Guida passo-passo alla procedura operativa standard.</p>
              </div>
              <div className="p-8">
                <ul className="space-y-6">
                  {PROCEDURES_DETAILS[selectedProcedure].map((step, idx) => (
                    <li key={idx} className="flex gap-4 items-start">
                      <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <p className="text-slate-700 text-lg leading-relaxed pt-0.5">{step}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        );
      }

      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Procedure Operative Standard (SOP)</h2>
            <p className="text-slate-500">Consulta le guide ufficiali per la gestione del front desk.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.keys(PROCEDURES_DETAILS).map((item) => (
              <button 
                key={item} 
                onClick={() => setSelectedProcedure(item)}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 transition-all cursor-pointer group text-left hover:shadow-md"
              >
                <BookOpen className="w-8 h-8 text-emerald-500 mb-4" />
                <h3 className="font-bold text-slate-900 group-hover:text-emerald-600">{item}</h3>
                <p className="text-sm text-slate-500 mt-2">Guida completa alla procedura di {item.toLowerCase()}.</p>
              </button>
            ))}
          </div>
        </motion.div>
      );
    }

    if (activeTab === 'settings') {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Impostazioni Sistema</h2>
            <p className="text-slate-500">Configura le preferenze del simulatore e del profilo.</p>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-900">Lingua Interfaccia</p>
                  <p className="text-sm text-slate-500">Italiano (Predefinito)</p>
                </div>
                <Settings className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-900">Difficoltà Simulazione</p>
                  <p className="text-sm text-slate-500">Principiante</p>
                </div>
                <div className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">ATTIVO</div>
              </div>
              <div className="pt-6 border-t border-slate-100">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Crediti</p>
                <p className="text-sm text-slate-600 font-medium italic">
                  Progetto realizzato da <span className="text-emerald-600 font-bold">Veravox Ai (Indennitate Maria Grazia)</span>
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      );
    }

    if (activeTab === 'excel') {
      return <ExcelGuide />;
    }

    return (
      <AnimatePresence mode="wait">
        {!activeScenario ? (
          <motion.div 
            key="selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Benvenuto alla Formazione</h2>
              <p className="text-slate-500">Seleziona uno scenario qui sotto per iniziare la simulazione. Ogni caso rappresenta una situazione reale che affronterai al ricevimento.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleStartScenario(s)}
                  className={cn(
                    "group relative bg-white p-6 rounded-2xl border border-slate-200 text-left transition-all hover:shadow-xl hover:border-emerald-500/50",
                    completedScenarios.includes(s.id) && "border-emerald-500 bg-emerald-50/30"
                  )}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      s.source === 'Booking.com' ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                    )}>
                      {s.source}
                    </div>
                    {completedScenarios.includes(s.id) && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors">{s.title}</h3>
                  <p className="text-slate-500 text-sm line-clamp-2 mb-6">{s.situation}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{s.problemType}</span>
                    <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                      Inizia Simulazione <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="active"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Scenario Details & Task */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Situazione Attuale</h3>
                    <h2 className="text-2xl font-bold text-slate-900">{activeScenario.title}</h2>
                  </div>
                  <button 
                    onClick={handleReset}
                    className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                  >
                    <RefreshCcw className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                
                <div className="p-8 space-y-8">
                  <div className="bg-emerald-50 border-l-4 border-emerald-500 p-6 rounded-r-xl">
                    <div className="flex gap-4">
                      <Info className="w-6 h-6 text-emerald-600 shrink-0" />
                      <p className="text-emerald-900 leading-relaxed font-medium">
                        {activeScenario.situation}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <button 
                      onClick={() => setIsDetailsExpanded(!isDetailsExpanded)}
                      className="w-full flex items-center justify-between group p-2 hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      <h4 className="font-bold text-slate-900 flex items-center gap-2">
                        <Users className="w-5 h-5 text-slate-400" />
                        Dettagli Prenotazione
                      </h4>
                      <div className="flex items-center gap-2 text-slate-400 group-hover:text-emerald-600 transition-colors">
                        <span className="text-xs font-semibold uppercase tracking-wider">
                          {isDetailsExpanded ? 'Mostra meno' : 'Mostra tutti i dettagli'}
                        </span>
                        {isDetailsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </button>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Informazioni di Base - Sempre Visibili */}
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-xs text-slate-400 font-bold uppercase mb-1">Nome Ospite</p>
                        <p className="font-semibold text-slate-900">{activeScenario.guestName}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-xs text-slate-400 font-bold uppercase mb-1">Date</p>
                        <p className="font-semibold text-slate-900">{activeScenario.bookingDetails.dates}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-xs text-slate-400 font-bold uppercase mb-1">Tipologia Camera</p>
                        <p className="font-semibold text-slate-900">{activeScenario.bookingDetails.roomType}</p>
                      </div>

                      {/* Dettagli Espandibili */}
                      <AnimatePresence>
                        {isDetailsExpanded && (
                          <>
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="p-4 bg-slate-50 rounded-2xl border border-slate-100"
                            >
                              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Canale</p>
                              <p className="font-semibold text-slate-900">{activeScenario.source}</p>
                            </motion.div>
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="p-4 bg-slate-50 rounded-2xl border border-slate-100"
                            >
                              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Stato</p>
                              <p className="font-semibold text-slate-900">{activeScenario.bookingDetails.status}</p>
                            </motion.div>
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="p-4 bg-slate-50 rounded-2xl border border-slate-100"
                            >
                              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Prezzo Totale</p>
                              <p className="font-semibold text-slate-900">{activeScenario.bookingDetails.totalPrice}</p>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-900 rounded-2xl text-white">
                    <h4 className="text-emerald-400 font-bold uppercase text-xs tracking-widest mb-3">Il Tuo Compito</h4>
                    <p className="text-lg font-medium leading-snug">{activeScenario.task}</p>
                  </div>
                </div>

                {!showSolution && (
                  <div className="p-8 bg-slate-50 border-t border-slate-200 flex justify-end">
                    <button 
                      onClick={handleComplete}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
                    >
                      Come completare il compito <CheckCircle2 className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {showSolution && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white rounded-3xl border border-emerald-200 overflow-hidden shadow-xl shadow-emerald-500/5">
                    <div className="bg-emerald-600 px-8 py-4 text-white flex items-center justify-between">
                      <h3 className="font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        Procedura Corretta
                      </h3>
                    </div>
                    <div className="p-8">
                      <ul className="space-y-4">
                        {activeScenario.correctProcedure.map((step, idx) => (
                          <li key={idx} className="flex gap-4 items-start">
                            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <p className="text-slate-700 leading-relaxed">{step}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
                    <h3 className="text-emerald-400 font-bold uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Perché è importante
                    </h3>
                    <p className="text-slate-300 leading-relaxed italic">
                      &quot;{activeScenario.explanation}&quot;
                    </p>
                    <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center">
                      <button 
                        onClick={handleReset}
                        className="text-slate-400 hover:text-white font-bold text-sm flex items-center gap-2 transition-colors"
                      >
                        <XCircle className="w-5 h-5" />
                        Chiudi Simulazione
                      </button>
                      <button 
                        onClick={handleReset}
                        className="bg-white text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-emerald-400 transition-colors"
                      >
                        Prossimo Scenario
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* PMS Mock Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  Stato PMS
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-sm text-slate-500">Stato Prenotazione</span>
                    <span className={cn(
                      "px-2 py-1 rounded-md text-[10px] font-bold uppercase",
                      activeScenario.bookingDetails.status.includes('Confermato') ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                    )}>
                      {activeScenario.bookingDetails.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-sm text-slate-500">Totale Dovuto</span>
                    <span className="text-sm font-bold text-slate-900">{activeScenario.bookingDetails.totalPrice}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-sm text-slate-500">Metodo di Pagamento</span>
                    <span className="text-sm font-bold text-slate-900">Carta di Credito</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  Avvisi di Sistema
                </h4>
                <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                  <p className="text-xs text-red-800 font-medium leading-relaxed">
                    {activeScenario.problemType === 'overbooking' 
                      ? "CRITICO: Rilevato disallineamento disponibilità tra PMS ed Expedia."
                      : "Nessun avviso attivo per questa prenotazione."}
                  </p>
                </div>
              </div>

              {activeScenario.problemType === 'check-in' && (
                <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-600/20">
                  <h4 className="font-bold mb-2">Consiglio Formativo</h4>
                  <p className="text-sm text-emerald-100 leading-relaxed">
                    Anche per le prenotazioni online, è obbligatorio richiedere un <strong>documento d&apos;identità fisico</strong> all&apos;arrivo. Questo serve per la registrazione legale alle autorità (Schedine Alloggiati) e per prevenire frodi, verificando che chi si presenta sia effettivamente il titolare della prenotazione.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-slate-900 text-white p-6 flex flex-col border-r border-slate-800">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-emerald-500 p-2 rounded-lg">
            <Hotel className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">FrontDesk<span className="text-emerald-400">Master</span></h1>
        </div>

        <nav className="space-y-2 flex-1">
          <button 
            onClick={() => { setActiveTab('training'); setActiveScenario(null); }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors",
              activeTab === 'training' ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            Centro Formazione
          </button>
          <button 
            onClick={() => { setActiveTab('procedures'); setActiveScenario(null); setSelectedProcedure(null); }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors",
              activeTab === 'procedures' ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <BookOpen className="w-5 h-5" />
            Procedure
          </button>
          <button 
            onClick={() => { setActiveTab('excel'); setActiveScenario(null); }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors",
              activeTab === 'excel' ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <FileSpreadsheet className="w-5 h-5" />
            Guida Excel
          </button>
          <button 
            onClick={() => { setActiveTab('settings'); setActiveScenario(null); }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors",
              activeTab === 'settings' ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Settings className="w-5 h-5" />
            Impostazioni
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
              ST
            </div>
            <div>
              <p className="text-sm font-medium">Studente in Formazione</p>
              <p className="text-xs text-slate-500">Livello 1: Principiante</p>
            </div>
          </div>
          <div className="bg-white/5 p-3 rounded-xl">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Creato da</p>
            <p className="text-[11px] text-emerald-400 font-medium leading-tight">
              Veravox Ai<br/>
              <span className="text-slate-400 font-normal">(Indennitate Maria Grazia)</span>
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-[#f8fafc]">
        {/* Header */}
        <header className="h-16 bg-white border-bottom border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4 text-slate-500">
            <span className="text-sm font-medium">Ambiente di Simulazione PMS</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-sm text-slate-900 font-semibold">
              {activeTab === 'training' ? (activeScenario ? activeScenario.title : 'Selezione Scenario') : activeTab === 'procedures' ? 'Procedure' : activeTab === 'excel' ? 'Guida Excel' : 'Impostazioni'}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cerca prenotazioni..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-emerald-500 outline-none w-64"
              />
            </div>
            <Bell className="w-5 h-5 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
        </header>

        <div className="p-8 max-w-6xl mx-auto w-full">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
