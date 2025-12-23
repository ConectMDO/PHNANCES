
import React, { useState } from 'react';
import { MonthData, Transaction, TransactionType } from '../types';
import { formatCurrency } from '../constants';

interface MonthlyDetailProps {
  month: MonthData;
  onBack: () => void;
  onAddTransaction: (t: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateMonth: (updates: Partial<MonthData>) => void;
  onDeleteMonth: () => void;
}

const MonthlyDetail: React.FC<MonthlyDetailProps> = ({ 
  month, onBack, onAddTransaction, onDeleteTransaction, onUpdateMonth, onDeleteMonth 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMonthModalOpen, setIsEditMonthModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // States for new transaction
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [day, setDay] = useState(new Date().getDate().toString().padStart(2, '0'));

  // States for editing month
  const [editMonthName, setEditMonthName] = useState(month.monthName);
  const [editMonthYear, setEditMonthYear] = useState(month.year);

  const balance = month.income - month.expenses;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const monthIndex = monthNames.indexOf(month.monthName);
    const monthNum = String(monthIndex + 1).padStart(2, '0');
    const formattedDate = `${day.padStart(2, '0')}/${monthNum}/${month.year}`;

    onAddTransaction({
      description,
      amount: parseFloat(amount),
      date: formattedDate,
      category: type === 'income' ? 'Reserva' : 'Investimento',
      type,
      icon: type === 'income' ? 'account_balance_wallet' : 'shopping_cart',
      iconColor: type === 'income' ? 'text-success' : 'text-danger'
    });
    setDescription(''); setAmount(''); setIsModalOpen(false);
  };

  const handleUpdateMonthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMonth({ monthName: editMonthName, year: editMonthYear });
    setIsEditMonthModalOpen(false);
    setIsMenuOpen(false);
  };

  const handleExportCSV = () => {
    let csv = 'DATA;VALOR GANHO;VALOR GASTO;TIPO;DESCRIÇÃO\n';
    month.transactions.forEach(t => {
      csv += `${t.date};${t.type === 'income' ? t.amount : 0};${t.type === 'expense' ? t.amount : 0};${t.category.toUpperCase()};${t.description}\n`;
    });
    const dataUri = 'data:text/csv;charset=utf-8,'+ encodeURIComponent(csv);
    const link = document.createElement('a');
    link.href = dataUri; 
    link.download = `controle_${month.monthName}_${month.year}.csv`;
    link.click();
    setIsMenuOpen(false);
  };

  return (
    <div className="flex flex-col animate-[fade-enter_0.3s_ease-out] bg-background min-h-screen pb-32">
      <header className="px-6 pt-12 pb-6 flex items-center justify-between relative z-50">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-white active:scale-90 transition-transform">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="text-center">
          <h1 className="text-lg font-bold text-white">Mês Atual</h1>
          <p className="text-[10px] text-primary font-black uppercase tracking-widest flex items-center justify-center gap-1">
            <span className="w-1 h-1 rounded-full bg-primary"></span>
            {month.monthName} {month.year}
          </p>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)} 
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${isMenuOpen ? 'bg-primary text-white' : 'bg-surface text-white'}`}
          >
            <span className="material-symbols-outlined">more_vert</span>
          </button>
          
          {isMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsMenuOpen(false)}></div>
              <div className="absolute right-0 mt-3 w-52 bg-surface border border-white/10 rounded-3xl shadow-2xl z-50 overflow-hidden animate-[fade-enter_0.15s_ease-out]">
                <button 
                  onClick={() => { setIsEditMonthModalOpen(true); setIsMenuOpen(false); }}
                  className="w-full text-left px-5 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 border-b border-white/5 flex items-center gap-3 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm text-primary">edit</span> Editar Mês
                </button>
                <button 
                  onClick={handleExportCSV}
                  className="w-full text-left px-5 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 border-b border-white/5 flex items-center gap-3 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">download</span> Exportar CSV
                </button>
                <button 
                  onClick={() => {
                    if(confirm('Deseja realmente excluir este mês e todas as transações?')) {
                      onDeleteMonth();
                    }
                  }}
                  className="w-full text-left px-5 py-4 text-[10px] font-black uppercase tracking-widest text-danger hover:bg-danger/10 flex items-center gap-3 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">delete</span> Excluir Mês
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="px-5 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface rounded-3xl p-6 border border-white/5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Ganhos</span>
              <span className="material-symbols-outlined text-success text-lg">trending_up</span>
            </div>
            <p className="text-xl font-black text-white">{formatCurrency(month.income)}</p>
          </div>
          <div className="bg-surface rounded-3xl p-6 border border-white/5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Gastos</span>
              <span className="material-symbols-outlined text-danger text-lg">trending_down</span>
            </div>
            <p className="text-xl font-black text-white">{formatCurrency(month.expenses)}</p>
          </div>
        </div>

        <div className="bg-surface rounded-[2.5rem] p-8 border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-1 block">Saldo Atual</span>
            <p className="text-3xl font-black text-white">{formatCurrency(balance)}</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-3xl">account_balance_wallet</span>
          </div>
        </div>

        {/* Linha de botões atualizada: Apenas Nova Transação ocupando destaque */}
        <div className="flex">
          <button 
            onClick={() => setIsModalOpen(true)} 
            className="w-full bg-primary h-16 rounded-3xl flex items-center justify-center gap-3 text-white font-bold shadow-glow active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-2xl">add</span> 
            <span className="uppercase tracking-widest text-sm">Nova Transação</span>
          </button>
        </div>

        <div className="pt-4">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white tracking-tight">Detalhamento</h3>
            <button className="text-primary text-[10px] font-black uppercase tracking-widest">Ver Relatório</button>
          </div>

          <div className="space-y-3">
            {month.transactions.map(t => (
              <div key={t.id} className="bg-surface rounded-[2rem] p-5 border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-background border border-white/5 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">{t.icon}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{t.description}</h4>
                    <div className="flex gap-2 mt-1">
                      <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded text-text-secondary font-black uppercase tracking-tighter">{t.category}</span>
                      <span className="text-[9px] text-text-secondary font-bold uppercase">{t.date.split('/')[0]} {month.monthName.slice(0,3)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                   <p className={`text-sm font-black ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                     {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                   </p>
                   <button 
                     onClick={() => onDeleteTransaction(t.id)} 
                     className="text-[9px] font-black text-text-secondary uppercase border border-white/10 px-3 py-1 rounded-lg mt-1 hover:bg-danger/10 hover:text-danger hover:border-danger/20 transition-all"
                   >
                     Excluir
                   </button>
                </div>
              </div>
            ))}
            {month.transactions.length === 0 && (
              <div className="py-16 text-center opacity-20">
                <span className="material-symbols-outlined text-4xl block mb-2">inbox_customize</span>
                <p className="text-xs font-bold uppercase tracking-widest">Nenhuma transação</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal de Nova Transação */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/95 backdrop-blur-md animate-[fade-enter_0.2s_ease-out]">
          <div className="bg-surface w-full max-w-sm rounded-[3rem] p-8 border border-white/10 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-6 text-center">Nova Transação</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-text-secondary uppercase px-1">Dia</label>
                  <input type="number" min="1" max="31" value={day} onChange={e => setDay(e.target.value)} className="w-full bg-background border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-primary" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-text-secondary uppercase px-1">Valor</label>
                  <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-background border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-primary" required />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-text-secondary uppercase px-1">Descrição</label>
                <input type="text" placeholder="Ex: Aluguel, Salário..." value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-background border border-white/5 rounded-2xl p-4 text-white outline-none focus:border-primary" required />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setType('expense')} className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${type === 'expense' ? 'bg-danger text-white' : 'bg-white/5 text-text-secondary'}`}>Gasto</button>
                <button type="button" onClick={() => setType('income')} className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${type === 'income' ? 'bg-success text-white' : 'bg-white/5 text-text-secondary'}`}>Ganho</button>
              </div>
              <button type="submit" className="w-full bg-primary py-5 rounded-3xl font-bold text-white mt-4 shadow-glow active:scale-95 transition-all uppercase tracking-[0.2em] text-[10px]">Confirmar</button>
              <button type="button" onClick={() => setIsModalOpen(false)} className="w-full py-2 text-[10px] text-text-secondary uppercase font-black mt-2 tracking-widest">Cancelar</button>
            </form>
          </div>
        </div>
      )}

      {/* NOVO: Modal para Editar Mês */}
      {isEditMonthModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/95 backdrop-blur-md animate-[fade-enter_0.2s_ease-out]">
          <div className="bg-surface w-full max-w-sm rounded-[3rem] p-8 border border-white/10 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-6 text-center">Editar Mês</h2>
            <form onSubmit={handleUpdateMonthSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-text-secondary uppercase px-1">Nome do Mês</label>
                <select value={editMonthName} onChange={e => setEditMonthName(e.target.value)} className="w-full bg-background border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-primary">
                  {['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-text-secondary uppercase px-1">Ano</label>
                <input type="number" value={editMonthYear} onChange={e => setEditMonthYear(parseInt(e.target.value))} className="w-full bg-background border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-primary" />
              </div>
              <button type="submit" className="w-full bg-primary py-5 rounded-3xl font-bold text-white mt-4 shadow-glow active:scale-95 transition-all uppercase tracking-[0.2em] text-[10px]">Salvar Alterações</button>
              <button type="button" onClick={() => setIsEditMonthModalOpen(false)} className="w-full py-2 text-[10px] text-text-secondary uppercase font-black mt-2 tracking-widest">Cancelar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyDetail;
