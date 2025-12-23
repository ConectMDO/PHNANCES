
import React, { useState, useMemo, useEffect } from 'react';
import AnnualSummary from './components/AnnualSummary';
import MonthlyDetail from './components/MonthlyDetail';
import YearlyOverview from './components/YearlyOverview';
import { MonthData, Transaction } from './types';
import { MOCK_MONTHS as INITIAL_MONTHS } from './constants';

type ViewMode = 'dashboard' | 'monthly' | 'yearly';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [selectedMonthId, setSelectedMonthId] = useState<string | null>(null);
  const [months, setMonths] = useState<MonthData[]>(() => {
    const saved = localStorage.getItem('finanflow_data');
    return saved ? JSON.parse(saved) : INITIAL_MONTHS;
  });
  const [filterYear, setFilterYear] = useState<number | null>(null);
  const [googleSheetUrl, setGoogleSheetUrl] = useState<string>(localStorage.getItem('gsheet_url') || '');
  
  const [isAddMonthModalOpen, setIsAddMonthModalOpen] = useState(false);
  const [newMonthName, setNewMonthName] = useState('');
  const [newMonthYear, setNewMonthYear] = useState(new Date().getFullYear());

  // Salvar no LocalStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem('finanflow_data', JSON.stringify(months));
  }, [months]);

  useEffect(() => {
    localStorage.setItem('gsheet_url', googleSheetUrl);
  }, [googleSheetUrl]);

  const selectedMonth = useMemo(() => 
    months.find(m => m.id === selectedMonthId) || null
  , [months, selectedMonthId]);

  const filteredMonths = useMemo(() => {
    if (!filterYear) return months;
    return months.filter(m => m.year === filterYear);
  }, [months, filterYear]);

  const syncToGoogleSheets = async (monthName: string, year: number, transaction: Omit<Transaction, 'id'>) => {
    if (!googleSheetUrl) return;
    try {
      await fetch(googleSheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthName,
          year,
          ...transaction
        })
      });
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
    }
  };

  const handleForceSync = async () => {
    if (!googleSheetUrl) {
      alert('Por favor, configure a URL do Google Sheets primeiro.');
      return;
    }

    if (!confirm('Isso enviará TODAS as transações atuais para a planilha. Pode gerar duplicatas se já foram enviadas antes. Deseja continuar?')) {
      return;
    }

    let count = 0;
    for (const month of months) {
      for (const t of month.transactions) {
        await syncToGoogleSheets(month.monthName, month.year, t);
        count++;
      }
    }
    alert(`${count} transações foram enviadas para o Google Sheets com sucesso!`);
  };

  const handleSelectMonth = (month: MonthData) => {
    setSelectedMonthId(month.id);
    setCurrentView('monthly');
  };

  const handleSelectYear = (year: number) => {
    setFilterYear(year);
    setCurrentView('dashboard');
  };

  const handleClearFilter = () => {
    setFilterYear(null);
  };

  const handleAddMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonthName) return;
    const id = `${newMonthYear}-${Date.now()}`;
    const newMonth: MonthData = {
      id, monthName: newMonthName, year: newMonthYear, income: 0, expenses: 0, status: 'open', transactions: []
    };
    setMonths(prev => [newMonth, ...prev]);
    setIsAddMonthModalOpen(false);
    setNewMonthName('');
    handleSelectMonth(newMonth);
  };

  const handleUpdateMonth = (monthId: string, updates: Partial<MonthData>) => {
    setMonths(prev => prev.map(m => m.id === monthId ? { ...m, ...updates } : m));
  };

  const handleDeleteMonth = (monthId: string) => {
    setSelectedMonthId(null);
    setCurrentView('dashboard');
    setMonths(prev => prev.filter(m => m.id !== monthId));
  };

  const handleImportData = (data: MonthData[]) => {
    setMonths(data);
  };

  const handleAddTransaction = (monthId: string, transaction: Omit<Transaction, 'id'>) => {
    const monthObj = months.find(m => m.id === monthId);
    if (monthObj) {
      syncToGoogleSheets(monthObj.monthName, monthObj.year, transaction);
    }

    setMonths(prevMonths => prevMonths.map(m => {
      if (m.id !== monthId) return m;
      const newTransaction = { ...transaction, id: crypto.randomUUID() };
      const updatedTransactions = [newTransaction, ...m.transactions];
      const newIncome = updatedTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const newExpenses = updatedTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      return { ...m, transactions: updatedTransactions, income: newIncome, expenses: newExpenses };
    }));
  };

  const handleDeleteTransaction = (monthId: string, transactionId: string) => {
    setMonths(prevMonths => prevMonths.map(m => {
      if (m.id !== monthId) return m;
      const updatedTransactions = m.transactions.filter(t => t.id !== transactionId);
      const newIncome = updatedTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const newExpenses = updatedTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      return { ...m, transactions: updatedTransactions, income: newIncome, expenses: newExpenses };
    }));
  };

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto relative flex flex-col shadow-2xl border-x border-white/5">
      <div className="flex-1 overflow-x-hidden">
        {currentView === 'dashboard' && (
          <AnnualSummary 
            months={filteredMonths} 
            onSelectMonth={handleSelectMonth}
            filterYear={filterYear}
            onClearFilter={handleClearFilter}
            onImportData={handleImportData}
          />
        )}
        {currentView === 'monthly' && selectedMonth && (
          <MonthlyDetail 
            month={selectedMonth} 
            onBack={() => setCurrentView('dashboard')}
            onAddTransaction={(t) => handleAddTransaction(selectedMonth.id, t)}
            onDeleteTransaction={(id) => handleDeleteTransaction(selectedMonth.id, id)}
            onUpdateMonth={(updates) => handleUpdateMonth(selectedMonth.id, updates)}
            onDeleteMonth={() => handleDeleteMonth(selectedMonth.id)}
          />
        )}
        {currentView === 'yearly' && (
          <YearlyOverview 
            months={months}
            onSelectYear={handleSelectYear}
            onImportData={handleImportData}
            googleSheetUrl={googleSheetUrl}
            onUpdateGSheetUrl={setGoogleSheetUrl}
            onForceSync={handleForceSync}
          />
        )}
      </div>

      <nav className="fixed bottom-0 w-full max-w-md bg-surface/80 backdrop-blur-2xl border-t border-white/5 pb-6 z-40">
        <div className="relative flex justify-between items-center h-16 px-8">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center justify-center transition-colors ${currentView === 'dashboard' ? 'text-amber-500' : 'text-text-secondary'}`}
          >
            <span className="material-symbols-outlined text-[24px]">description</span>
            <span className="text-[9px] mt-1 font-black uppercase tracking-widest">Resumo Mensal</span>
          </button>
          
          <div className="absolute left-1/2 -translate-x-1/2 -top-6">
            <button 
              onClick={() => setIsAddMonthModalOpen(true)}
              className="w-14 h-14 bg-primary text-white rounded-full shadow-glow flex items-center justify-center active:scale-95 transition-all border-4 border-background"
            >
              <span className="material-symbols-outlined text-[32px]">add</span>
            </button>
          </div>
          
          <button 
            onClick={() => setCurrentView('yearly')}
            className={`flex flex-col items-center justify-center transition-colors ${currentView === 'yearly' ? 'text-blue-500' : 'text-text-secondary'}`}
          >
            <span className="material-symbols-outlined text-[24px]">summarize</span>
            <span className="text-[9px] mt-1 font-black uppercase tracking-widest">Resumo Anual</span>
          </button>
        </div>
      </nav>

      {isAddMonthModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-background/90 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-sm rounded-3xl p-6 border border-white/10 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-6">Criar Novo Mês</h2>
            <form onSubmit={handleAddMonth} className="space-y-4">
              <select value={newMonthName} onChange={e => setNewMonthName(e.target.value)} className="w-full bg-background border border-white/10 rounded-xl p-3 text-white" required>
                <option value="" disabled>Selecione o mês</option>
                {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <input type="number" value={newMonthYear} onChange={e => setNewMonthYear(parseInt(e.target.value))} className="w-full bg-background border border-white/10 rounded-xl p-3 text-white" required />
              <button type="submit" className="w-full bg-primary py-4 rounded-xl font-bold text-white shadow-glow active:scale-95 transition-all mt-4">Criar Mês</button>
              <button type="button" onClick={() => setIsAddMonthModalOpen(false)} className="w-full py-2 text-xs text-text-secondary font-black uppercase mt-2">Fechar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
