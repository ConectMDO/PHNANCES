
import React, { useMemo, useState } from 'react';
import { formatCurrency } from '../constants';
import { MonthData } from '../types';

interface YearlyOverviewProps {
  months: MonthData[];
  onSelectYear: (year: number) => void;
  onImportData: (data: MonthData[]) => void;
  googleSheetUrl: string;
  onUpdateGSheetUrl: (url: string) => void;
  onForceSync: () => Promise<void>;
}

const YearlyOverview: React.FC<YearlyOverviewProps> = ({ 
  months, onSelectYear, onImportData, googleSheetUrl, onUpdateGSheetUrl, onForceSync 
}) => {
  const [showSyncConfig, setShowSyncConfig] = useState(false);
  const [tempUrl, setTempUrl] = useState(googleSheetUrl);
  const [isSyncing, setIsSyncing] = useState(false);

  const { displayYears, accumulatedBalance } = useMemo(() => {
    if (months.length === 0) return { displayYears: [], accumulatedBalance: 0 };
    const yearsMap = new Map<number, { inc: number; exp: number }>();
    let total = 0;
    months.forEach(m => {
      const current = yearsMap.get(m.year) || { inc: 0, exp: 0 };
      yearsMap.set(m.year, { inc: current.inc + m.income, exp: current.exp + m.expenses });
      total += (m.income - m.expenses);
    });
    return {
      displayYears: Array.from(yearsMap.entries()).map(([year, data]) => ({ year, income: data.inc, expenses: data.exp, balance: data.inc - data.exp })).sort((a,b) => b.year - a.year),
      accumulatedBalance: total
    };
  }, [months]);

  const handleSaveUrl = () => {
    onUpdateGSheetUrl(tempUrl);
    setShowSyncConfig(false);
  };

  const handleForceSyncClick = async () => {
    setIsSyncing(true);
    try {
      await onForceSync();
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="flex flex-col animate-[fade-enter_0.3s_ease-out] bg-background min-h-screen pb-32">
      <header className="px-6 pt-12 pb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-surface border border-white/5 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">analytics</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Resumo Anual</h1>
            <p className="text-[10px] text-text-secondary font-black uppercase tracking-widest">Financeiro</p>
          </div>
        </div>
        <button 
          onClick={() => setShowSyncConfig(!showSyncConfig)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${googleSheetUrl ? 'bg-success/20 text-success' : 'bg-surface text-white'}`}
        >
          <span className="material-symbols-outlined">sync</span>
        </button>
      </header>

      <main className="px-5 space-y-6">
        {showSyncConfig && (
          <div className="bg-surface rounded-3xl p-6 border border-primary/30 animate-[fade-enter_0.2s_ease-out] space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">settings</span>
                Sincronização Google Sheets
              </h3>
              <p className="text-[10px] text-text-secondary mb-4 uppercase font-black">Insira a URL do Script para salvar automaticamente ou forçar uma atualização manual.</p>
              <input 
                type="text" 
                placeholder="https://script.google.com/macros/s/..." 
                value={tempUrl}
                onChange={(e) => setTempUrl(e.target.value)}
                className="w-full bg-background border border-white/10 rounded-xl p-3 text-xs text-white mb-3 outline-none focus:border-primary"
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleSaveUrl}
                  className="flex-1 bg-primary py-2 rounded-xl text-[10px] font-black uppercase text-white"
                >
                  Salvar URL
                </button>
                <button 
                  onClick={() => setShowSyncConfig(false)}
                  className="flex-1 bg-white/5 py-2 rounded-xl text-[10px] font-black uppercase text-text-secondary"
                >
                  Cancelar
                </button>
              </div>
            </div>

            {googleSheetUrl && (
              <div className="pt-4 border-t border-white/5">
                <button 
                  onClick={handleForceSyncClick}
                  disabled={isSyncing}
                  className="w-full bg-success/20 text-success border border-success/30 py-4 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
                >
                  <span className={`material-symbols-outlined text-sm ${isSyncing ? 'animate-spin' : ''}`}>
                    {isSyncing ? 'sync' : 'publish'}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.1em]">
                    {isSyncing ? 'Sincronizando...' : 'Sincronizar Tudo Agora (Forçar)'}
                  </span>
                </button>
                <p className="text-[8px] text-text-secondary text-center mt-2 uppercase font-black">Isso enviará todos os dados atuais para a planilha de uma vez.</p>
              </div>
            )}
          </div>
        )}

        <div className="bg-surface rounded-[2.5rem] p-8 border border-white/5 text-center relative overflow-hidden">
          <span className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-3 block relative z-10">Saldo Total Acumulado</span>
          <p className={`text-4xl font-black relative z-10 ${accumulatedBalance >= 0 ? 'text-white' : 'text-danger'}`}>
            {formatCurrency(accumulatedBalance)}
          </p>
          <div className="absolute right-6 top-6 opacity-10">
            <span className="material-symbols-outlined text-4xl">account_balance</span>
          </div>
        </div>

        <div className="bg-surface rounded-[2.5rem] p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6 px-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-sm">history</span>
              <h3 className="text-sm font-bold text-white">Histórico Anual</h3>
            </div>
            <span className="text-[9px] font-black text-text-secondary uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">Geral</span>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-4 px-2 text-[8px] font-black text-text-secondary uppercase tracking-widest">
              <span>Ano</span>
              <span className="text-center">Ganhos</span>
              <span className="text-center">Gastos</span>
              <span className="text-right">Saldo</span>
            </div>
            <div className="space-y-2">
              {displayYears.map(y => (
                <div key={y.year} onClick={() => onSelectYear(y.year)} className="grid grid-cols-4 px-2 py-4 bg-background/40 rounded-2xl border border-white/5 hover:bg-white/5 transition-colors cursor-pointer items-center">
                  <span className="text-xs font-black text-white">{y.year}</span>
                  <span className="text-[10px] font-bold text-success text-center">{formatCurrency(y.income).replace('R$','')}</span>
                  <span className="text-[10px] font-bold text-danger text-center">{formatCurrency(y.expenses).replace('R$','')}</span>
                  <span className={`text-[10px] font-black text-right ${y.balance >= 0 ? 'text-success' : 'text-danger'}`}>
                    {formatCurrency(y.balance).replace('R$','')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default YearlyOverview;
