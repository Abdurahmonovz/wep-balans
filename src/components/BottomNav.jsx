import { useState, useRef } from 'react';
import { Home, List, PieChart, Plus, Minus, X, Code } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab, onAddIncome, onAddExpense }) {
  const [statsClickCount, setStatsClickCount] = useState(0);
  const [showSecret, setShowSecret] = useState(false);
  const clickTimeoutRef = useRef(null);

  const handleStatsClick = () => {
    setActiveTab('stats');
    
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    
    setStatsClickCount(prev => {
      const nextCount = prev + 1;
      if (nextCount >= 5) {
        setShowSecret(true);
        return 0;
      }
      return nextCount;
    });

    clickTimeoutRef.current = setTimeout(() => {
      setStatsClickCount(0);
    }, 1000);
  };
  return (
    <div style={{
      position: 'fixed',
      bottom: '20px', 
      left: '0',
      right: '0',
      zIndex: 999,
      display: 'flex',
      justifyContent: 'center',
      padding: '0 20px',
      pointerEvents: 'none' 
    }}>
      <div style={{
        backgroundColor: 'rgba(15, 23, 41, 0.85)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRadius: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 10px',
        width: '100%',
        maxWidth: '420px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
        pointerEvents: 'auto'
      }}>
        
        <button 
          onClick={() => setActiveTab('home')}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
            padding: '10px 16px', borderRadius: '18px',
            backgroundColor: activeTab === 'home' ? 'rgba(59,130,246,0.15)' : 'transparent',
            color: activeTab === 'home' ? '#3B82F6' : '#94A3B8',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            border: 'none', cursor: 'pointer'
          }}
        >
          <Home size={22} style={{ filter: activeTab === 'home' ? 'drop-shadow(0 0 8px rgba(59,130,246,0.5))' : 'none', transition: 'all 0.3s' }} />
          <span style={{ fontSize: '11px', fontWeight: 600 }}>Asosiy</span>
        </button>

        <button 
          onClick={() => setActiveTab('history')}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
            padding: '10px 16px', borderRadius: '18px',
            backgroundColor: activeTab === 'history' ? 'rgba(59,130,246,0.15)' : 'transparent',
            color: activeTab === 'history' ? '#3B82F6' : '#94A3B8',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            border: 'none', cursor: 'pointer'
          }}
        >
          <List size={22} style={{ filter: activeTab === 'history' ? 'drop-shadow(0 0 8px rgba(59,130,246,0.5))' : 'none', transition: 'all 0.3s' }} />
          <span style={{ fontSize: '11px', fontWeight: 600 }}>Tarix</span>
        </button>

        {/* Center Actions (Combined Income/Expense) */}
        <div style={{ position: 'relative', display: 'flex', gap: '8px', margin: '0 4px' }}>
          <button 
            onClick={onAddIncome}
            style={{
              width: '48px', height: '48px', borderRadius: '18px',
              backgroundColor: '#10B981', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: 'none', cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(16,185,129,0.35)',
              transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.2)'
            }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.85)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <Plus size={26} />
          </button>
          
          <button 
            onClick={onAddExpense}
            style={{
              width: '48px', height: '48px', borderRadius: '18px',
              backgroundColor: '#F43F5E', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: 'none', cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(244,63,94,0.35)',
              transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.2)'
            }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.85)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <Minus size={26} />
          </button>
        </div>

        <button 
          onClick={handleStatsClick}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
            padding: '10px 16px', borderRadius: '18px',
            backgroundColor: activeTab === 'stats' ? 'rgba(59,130,246,0.15)' : 'transparent',
            color: activeTab === 'stats' ? '#3B82F6' : '#94A3B8',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            border: 'none', cursor: 'pointer'
          }}
        >
          <PieChart size={22} style={{ filter: activeTab === 'stats' ? 'drop-shadow(0 0 8px rgba(59,130,246,0.5))' : 'none', transition: 'all 0.3s' }} />
          <span style={{ fontSize: '11px', fontWeight: 600 }}>Stats</span>
        </button>
      </div>

      {showSecret && (
        <div className="modal-overlay open" onClick={() => setShowSecret(false)} style={{ zIndex: 9999 }}>
          <div 
            className="modal-content" 
            onClick={e => e.stopPropagation()} 
            style={{ 
              padding: '30px 24px', 
              textAlign: 'center',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              background: 'linear-gradient(180deg, rgba(15,23,41,1) 0%, rgba(9,14,23,1) 100%)',
              borderTop: '1px solid rgba(59, 130, 246, 0.3)',
              boxShadow: '0 -10px 50px rgba(59, 130, 246, 0.2)'
            }}
          >
            <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
              <button onClick={() => setShowSecret(false)} style={{
                background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '50%',
                padding: '6px', color: '#94A3B8', cursor: 'pointer'
              }}>
                <X size={18} />
              </button>
            </div>
            
            <div style={{
              width: '64px', height: '64px', borderRadius: '20px',
              background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: '0 0 30px rgba(59,130,246,0.4)',
              animation: 'pulse-glow 2s infinite'
            }}>
              <Code size={32} color="white" />
            </div>

            <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '8px' }}>
              Yaratuvchi
            </p>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '24px', color: 'white' }}>
              Dasturchi Abdurahmonov Zayniddin
            </h2>

            <a 
              href="https://t.me/LOGO_55" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '14px 28px', borderRadius: '16px',
                backgroundColor: '#0088cc', color: 'white',
                textDecoration: 'none', fontWeight: 700, fontSize: '1rem',
                boxShadow: '0 8px 24px rgba(0, 136, 204, 0.4)',
                transition: 'transform 0.2s'
              }}
            >
              Telegram @LOGO_55
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
