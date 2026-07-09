import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react';

export default function Dashboard({ transactions, deleteTransaction, setSelectedTransaction, setActiveTab }) {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const income = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const expense = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const balance = income - expense;

  const recentTransactions = transactions.slice(0, 5); // top 5

  return (
    <div className="animate-fade-in pb-20">
      {/* Header / Balance Card */}
      <div className="glass glass-card mt-4 mb-6 relative overflow-hidden animate-fade-in stagger-1">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-accent rounded-full blur-3xl opacity-20"></div>
        
        <p className="text-sm text-secondary mb-1 flex items-center gap-2">
          <Wallet size={16} /> Umumiy Balans
        </p>
        <h1 className="text-3xl font-bold mb-6">{balance.toLocaleString()} <span className="text-lg text-secondary font-normal">UZS</span></h1>
        
        <div className="flex justify-between gap-4">
          <div className="flex-1 bg-black-20 rounded-xl p-3 border border-white-5">
            <div className="flex items-center gap-1 text-xs text-secondary mb-1">
              <ArrowDownRight size={14} className="text-success" /> Daromad
            </div>
            <p className="font-semibold text-success">{income.toLocaleString()}</p>
          </div>
          <div className="flex-1 bg-black-20 rounded-xl p-3 border border-white-5">
            <div className="flex items-center gap-1 text-xs text-secondary mb-1">
              <ArrowUpRight size={14} className="text-danger" /> Xarajat
            </div>
            <p className="font-semibold text-primary">{expense.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="animate-fade-in stagger-2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">So'nggi amaliyotlar</h2>
          {transactions.length > 5 && (
            <button 
              onClick={() => setActiveTab('history')} 
              style={{
                backgroundColor: 'rgba(59,130,246,0.15)',
                color: '#3B82F6',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Barchasi
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <div className="glass glass-card text-center py-8">
            <p className="text-secondary text-sm">Hali hech qanday ma'lumot yo'q. Pastdagi tugmalar orqali qo'shing.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {recentTransactions.map((t) => (
              <div key={t.id} onClick={() => setSelectedTransaction(t)} className="glass glass-card flex justify-between items-center p-4 cursor-pointer hover:bg-white-5 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                    t.type === 'income' 
                      ? 'bg-success-light text-success border-success-light' 
                      : 'bg-danger-light text-danger border-danger-light'
                  }`}>
                    {t.type === 'income' ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                  </div>
                  <div>
                    <p className="font-medium text-base">{t.category}</p>
                    <p className="text-xs text-secondary">
                      {new Date(t.date).toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <p className={`font-bold ${t.type === 'income' ? 'text-success' : 'text-primary'}`}>
                    {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()} 
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
