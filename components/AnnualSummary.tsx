
import React, { useState, useRef } from 'react';
import { MonthData } from '../types';
import { formatCurrency } from '../constants';

interface AnnualSummaryProps {
  months: MonthData[];
  onSelectMonth: (month: MonthData) => void;
  filterYear: number | null;
  onClearFilter: () => void;
  onImportData: (data: MonthData[]) => void;
}

const AnnualSummary: React.FC<AnnualSummaryProps> = ({ months, onSelectMonth, filterYear, onClearFilter, onImportData }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportCSV = (type: 'controle' | 'resumo_mensal' | 'resumo_anual') => {
    let csv = '';
    let fileName = '';
    if (type === 'controle') {
      csv = 'DATA;VALOR GANHO;VALOR GASTO;TIPO;DESCRIÇÃO\n';
      months.forEach(m => m.transactions.forEach(t => {
        csv += `${t.date};${t.type === 'income' ? t.amount : 0};${t.type === 'expense' ? t.amount : 0};${t.category.toUpperCase()};${t.description}\n`;
      }));
      fileName = 'controle_geral.csv';
    } else if (type === 'resumo_mensal') {
      csv = 'MÊS / ANO;VALOR GANHO;VALOR GASTO;SALDO MENSAL;MÊS (NOME)\n';
      months.forEach(m => { csv += `${m.id.split('-')[1]}/${m.year};${m.income};${m.expenses};${m.income - m.expenses};${m.monthName}\n`; });
      fileName = 'resumo_mensal.csv';
    } else {
      csv = 'ANO;GANHOS TOTAIS;GASTOS TOTAIS;SALDO ANUAL\n';
      const years: Record<number, any> = {};
      months.forEach(m => {
        if (!years[m.year]) years[m.year] = { inc: 0, exp: 0 };
        years[m.year].inc += m.income;
        years[m.year].exp += m.expenses;
      });
      Object.entries(years).forEach(([yr, d]) => { csv += `${yr};${d.inc};${d.exp};${d.inc - d.exp}\n`; });
      fileName = 'resumo_anual.csv';
    }
    const dataUri = 'data:text/csv;charset=utf-8,'+ encodeURIComponent(csv);
    const link = document.createElement('a');
    link.href = dataUri; link.download = fileName; link.click();
    setIsMenuOpen(false);
  };

  return (
    <div className="flex flex-col animate-[fade-enter_0.3s_ease-out] bg-background min-h-screen pb-24">
      <header className="px-6 pt-12 pb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Resumo Mensal</h1>
          <p className="text-text-secondary text-sm mt-1">Evolução financeira mensal</p>
        </div>
        <div className="relative">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="w-12 h-12 rounded-2xl bg-surface border border-white/5 flex items-center justify-center text-white active:scale-90 transition-transform">
            <span className="material-symbols-outlined">calendar_month</span>
          </button>
          {isMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsMenuOpen(false)}></div>
              <div className="absolute right-0 mt-3 w-56 bg-surface border border-white/10 rounded-3xl shadow-2xl z-50 overflow-hidden">
                <button onClick={() => exportCSV('controle')} className="w-full text-left px-5 py-4 text-xs font-bold uppercase tracking-widest hover:bg-white/5 border-b border-white/5">CSV - Controle</button>
                <button onClick={() => exportCSV('resumo_mensal')} className="w-full text-left px-5 py-4 text-xs font-bold uppercase tracking-widest hover:bg-white/5 border-b border-white/5">CSV - Resumo Mensal</button>
                <button onClick={() => exportCSV('resumo_anual')} className="w-full text-left px-5 py-4 text-xs font-bold uppercase tracking-widest hover:bg-white/5">CSV - Resumo Anual</button>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="px-5 space-y-4">
        {months.map((month, idx) => {
          const balance = month.income - month.expenses;
          const isCurrent = idx === 0;
          return (
            <div 
              key={month.id} 
              onClick={() => onSelectMonth(month)}
              className={`bg-surface rounded-[2.5rem] p-6 border border-white/5 transition-all active:scale-[0.98] cursor-pointer ${isCurrent ? 'ring-1 ring-primary/20' : ''}`}
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-surface-highlight flex items-center justify-center font-bold text-xs text-text-secondary border border-white/5">
                    {month.monthName.slice(0,3).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{month.monthName} {month.year}</h3>
                    <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest">
                      {isCurrent ? 'Mês Atual' : 'Fechado'}
                    </p>
                  </div>
                </div>
                {/* Badge "Em Aberto" removido conforme solicitação */}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="text-center">
                  <span className="block text-[8px] font-black text-text-secondary uppercase mb-1 tracking-widest">Entrada</span>
                  <span className="text-xs font-bold text-success">{formatCurrency(month.income).replace('R$','')}</span>
                </div>
                <div className="text-center border-x border-white/5">
                  <span className="block text-[8px] font-black text-text-secondary uppercase mb-1 tracking-widest">Saída</span>
                  <span className="text-xs font-bold text-danger">{formatCurrency(month.expenses).replace('R$','')}</span>
                </div>
                <div className="text-center">
                  <span className="block text-[8px] font-black text-text-secondary uppercase mb-1 tracking-widest">Saldo</span>
                  <span className={`text-xs font-bold ${balance >= 0 ? 'text-blue-400' : 'text-danger'}`}>{formatCurrency(balance).replace('R$','')}</span>
                </div>
              </div>
            </div>
          );
        })}
        {months.length === 0 && (
          <div className="py-20 text-center opacity-30">
            <span className="material-symbols-outlined text-5xl block mb-2">calendar_today</span>
            <p className="text-sm font-bold uppercase tracking-[0.2em]">Nenhum mês criado</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default AnnualSummary;
