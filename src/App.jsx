import { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Stats from './components/Stats';
import TransactionModal from './components/TransactionModal';
import TransactionDetailsModal from './components/TransactionDetailsModal';
import BottomNav from './components/BottomNav';
import Onboarding from './components/Onboarding';
import LockScreen from './components/LockScreen';
import ProfileModal from './components/ProfileModal';

function App() {
  const [user, setUser] = useState(null);
  const [isLocked, setIsLocked] = useState(true);
  const [appReady, setAppReady] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('xarajatlar_data');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('expense');
  const [activeTab, setActiveTab] = useState('home');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  // Check if user exists on mount and handle online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const savedUser = localStorage.getItem('xarajatlar_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsLocked(true);
      setShowOnboarding(false);
    } else {
      setShowOnboarding(true);
      setIsLocked(false);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('xarajatlar_data', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
    setIsModalOpen(false);
  };

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const openModal = (type) => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleOnboardingComplete = (userData) => {
    setUser(userData);
    setShowOnboarding(false);
    setIsLocked(false);
    setAppReady(true);
  };

  const handleUnlock = () => {
    setIsLocked(false);
    setAppReady(true);
  };

  const handleLogout = () => {
    setShowProfile(false);
    setIsLocked(true);
  };

  const handleClearData = () => {
    setTransactions([]);
    setUser(null);
    setShowProfile(false);
    setShowOnboarding(true);
    setIsLocked(false);
    setAppReady(false);
  };

  // Show onboarding for new users
  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // Show lock screen for returning users
  if (user && isLocked) {
    return <LockScreen user={user} onUnlock={handleUnlock} />;
  }

  // Not ready yet
  if (!user) return null;

  return (
    <>
      {!isOnline && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(11, 15, 25, 0.95)', backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)', zIndex: 99999, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center'
        }}>
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(239,68,68,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px',
            boxShadow: '0 0 30px rgba(239,68,68,0.2)', animation: 'pulse-glow 2s infinite'
          }}>
            <WifiOff size={40} color="#EF4444" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginBottom: '12px' }}>
            Internet aloqasi yo'q!
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '1rem', lineHeight: 1.5, maxWidth: '300px' }}>
            Iltimos, ilovadan foydalanishni davom ettirish uchun internetni yoqing. Aloqa tiklanishi bilan oyna avtomat yopiladi.
          </p>
        </div>
      )}

      <div className={`container ${appReady ? 'app-enter' : ''}`}>
        {/* Header with Profile */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        backgroundColor: 'rgba(11, 15, 25, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 16px 12px 16px',
        margin: '0 -16px 8px -16px'
      }}>
        <div>
          <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Salom,</p>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{user.name} 👋</h2>
        </div>
        <button
          onClick={() => setShowProfile(true)}
          style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: user.avatar ? `url(${user.avatar}) center/cover no-repeat` : 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
            border: '2px solid rgba(255,255,255,0.1)',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.9rem', fontWeight: 700, color: 'white',
            boxShadow: '0 0 20px rgba(59,130,246,0.15)'
          }}
        >
          {!user.avatar && user.name.charAt(0).toUpperCase()}
        </button>
      </div>

      {activeTab === 'home' && (
        <Dashboard transactions={transactions} deleteTransaction={deleteTransaction} setSelectedTransaction={setSelectedTransaction} setActiveTab={setActiveTab} />
      )}
      
      {activeTab === 'history' && (
        <div className="animate-fade-in pb-24">
          <div style={{
            position: 'sticky',
            top: '75px',
            zIndex: 30,
            backgroundColor: 'rgba(11, 15, 25, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            padding: '8px 16px 16px 16px',
            margin: '0 -16px 16px -16px'
          }}>
            <h2 className="text-xl font-bold">Barcha Tarix</h2>
          </div>
          {transactions.length === 0 ? (
            <p className="text-secondary text-center py-10">Hozircha ma'lumot yo'q</p>
          ) : (
            <div className="flex flex-col gap-3">
              {transactions.map(t => (
                <div key={t.id} onClick={() => setSelectedTransaction(t)} className="glass glass-card flex justify-between items-center p-4 cursor-pointer hover:bg-white-5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-success-light text-success' : 'bg-danger-light text-danger'}`}>
                      {t.type === 'income' ? '+' : '-'}
                    </div>
                    <div>
                      <p className="font-medium text-base">{t.category}</p>
                      <p className="text-xs text-secondary">{new Date(t.date).toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <p className={`font-bold ${t.type === 'income' ? 'text-success' : 'text-primary'}`}>
                      {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()} so'm
                    </p>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteTransaction(t.id); }}
                      style={{
                        marginTop: '6px',
                        backgroundColor: 'rgba(244,63,94,0.1)',
                        color: '#F43F5E',
                        padding: '4px 10px',
                        borderRadius: '8px',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        border: '1px solid rgba(244,63,94,0.2)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      O'chirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'stats' && (
        <Stats transactions={transactions} />
      )}

      </div>

      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        type={modalType}
        onSave={addTransaction}
      />

      <TransactionDetailsModal 
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />

      {showProfile && (
        <ProfileModal 
          user={user} 
          onClose={() => setShowProfile(false)}
          onUpdate={(updated) => setUser(updated)}
          onLogout={handleLogout}
          onClearData={handleClearData}
        />
      )}

      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onAddIncome={() => openModal('income')}
        onAddExpense={() => openModal('expense')}
      />
    </>
  );
}

export default App;
