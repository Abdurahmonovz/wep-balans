import { useState, useRef } from 'react';
import { X, Camera, Lock, LogOut, Trash2 } from 'lucide-react';

export default function ProfileModal({ user, onClose, onUpdate, onLogout, onClearData }) {
  const [showPinChange, setShowPinChange] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState({ text: '', type: '' });
  const fileInputRef = useRef();

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const updated = { ...user, avatar: ev.target.result };
      localStorage.setItem('xarajatlar_user', JSON.stringify(updated));
      onUpdate(updated);
    };
    reader.readAsDataURL(file);
  };

  const handlePinChange = () => {
    if (oldPin !== user.pin) {
      setPinMsg({ text: 'Joriy PIN noto\'g\'ri!', type: 'error' });
      return;
    }
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setPinMsg({ text: 'PIN 4 xonali raqam bo\'lishi kerak!', type: 'error' });
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinMsg({ text: 'Yangi PIN-kodlar mos kelmadi!', type: 'error' });
      return;
    }
    const updated = { ...user, pin: newPin };
    localStorage.setItem('xarajatlar_user', JSON.stringify(updated));
    onUpdate(updated);
    setPinMsg({ text: 'PIN muvaffaqiyatli o\'zgartirildi!', type: 'success' });
    setOldPin('');
    setNewPin('');
    setConfirmNewPin('');
    setTimeout(() => {
      setShowPinChange(false);
      setPinMsg({ text: '', type: '' });
    }, 1500);
  };

  const handleClearData = () => {
    localStorage.removeItem('xarajatlar_user');
    localStorage.removeItem('xarajatlar_data');
    if (onClearData) onClearData();
  };

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ paddingBottom: '40px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Profil</h2>
          <button onClick={onClose} style={{
            padding: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '50%',
            border: 'none', color: '#94A3B8', cursor: 'pointer'
          }}>
            <X size={20} />
          </button>
        </div>

        {/* Avatar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px' }}>
          <div 
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: '88px', height: '88px', borderRadius: '50%',
              background: user.avatar ? `url(${user.avatar}) center/cover no-repeat` : 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', position: 'relative',
              border: '3px solid rgba(255,255,255,0.1)',
              boxShadow: '0 0 30px rgba(59,130,246,0.2)',
              marginBottom: '12px'
            }}
          >
            {!user.avatar && <span style={{ fontSize: '2rem', fontWeight: 700 }}>{user.name.charAt(0).toUpperCase()}</span>}
            <div style={{
              position: 'absolute', bottom: '-2px', right: '-2px',
              width: '28px', height: '28px', borderRadius: '50%',
              backgroundColor: '#3B82F6', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              border: '2px solid #0B0F19'
            }}>
              <Camera size={13} color="white" />
            </div>
          </div>
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleAvatarChange} 
            style={{ display: 'none' }} 
          />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '2px' }}>{user.name}</h3>
          <p style={{ color: '#94A3B8', fontSize: '0.8rem' }}>
            {new Date(user.createdAt).toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' })} dan beri
          </p>
        </div>

        {/* Menu Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* Change PIN */}
          <button
            onClick={() => setShowPinChange(!showPinChange)}
            style={{
              width: '100%', padding: '14px 16px', borderRadius: '14px',
              backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)',
              color: 'white', display: 'flex', alignItems: 'center', gap: '12px',
              cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem', fontWeight: 500,
              textAlign: 'left'
            }}
          >
            <Lock size={18} style={{ color: '#8B5CF6' }} />
            PIN-kodni o'zgartirish
          </button>

          {showPinChange && (
            <div style={{
              padding: '16px', borderRadius: '14px',
              backgroundColor: 'rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.05)'
            }}>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={4}
                placeholder="Joriy PIN"
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                style={{
                  width: '100%', padding: '12px', borderRadius: '10px',
                  backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                  color: 'white', fontSize: '1rem', fontFamily: 'inherit',
                  outline: 'none', marginBottom: '10px', textAlign: 'center',
                  letterSpacing: '8px'
                }}
              />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={4}
                placeholder="Yangi PIN"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                style={{
                  width: '100%', padding: '12px', borderRadius: '10px',
                  backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                  color: 'white', fontSize: '1rem', fontFamily: 'inherit',
                  outline: 'none', marginBottom: '10px', textAlign: 'center',
                  letterSpacing: '8px'
                }}
              />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={4}
                placeholder="Yangi PIN (qayta)"
                value={confirmNewPin}
                onChange={(e) => setConfirmNewPin(e.target.value.replace(/\D/g, ''))}
                style={{
                  width: '100%', padding: '12px', borderRadius: '10px',
                  backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                  color: 'white', fontSize: '1rem', fontFamily: 'inherit',
                  outline: 'none', marginBottom: '12px', textAlign: 'center',
                  letterSpacing: '8px'
                }}
              />
              {pinMsg.text && (
                <p style={{
                  color: pinMsg.type === 'error' ? '#EF4444' : '#10B981',
                  fontSize: '0.85rem', marginBottom: '10px', textAlign: 'center'
                }}>{pinMsg.text}</p>
              )}
              <button
                onClick={handlePinChange}
                style={{
                  width: '100%', padding: '12px', borderRadius: '10px',
                  backgroundColor: '#8B5CF6', color: 'white', border: 'none',
                  fontFamily: 'inherit', fontSize: '0.95rem', fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                O'zgartirish
              </button>
            </div>
          )}

          {/* Logout */}
          <button
            onClick={onLogout}
            style={{
              width: '100%', padding: '14px 16px', borderRadius: '14px',
              backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'white', display: 'flex', alignItems: 'center', gap: '12px',
              cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem', fontWeight: 500,
              textAlign: 'left', marginTop: '16px'
            }}
          >
            <LogOut size={18} />
            Chiqish (ma'lumotlar saqlanadi)
          </button>

          {/* Clear Data */}
          <button
            onClick={() => setShowClearConfirm(true)}
            style={{
              width: '100%', padding: '14px 16px', borderRadius: '14px',
              backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)',
              color: '#EF4444', display: 'flex', alignItems: 'center', gap: '12px',
              cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem', fontWeight: 500,
              textAlign: 'left', marginTop: '8px'
            }}
          >
            <Trash2 size={18} />
            Barcha ma'lumotlarni tozalash
          </button>

          {showClearConfirm && (
            <div style={{
              padding: '16px', borderRadius: '14px',
              backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              textAlign: 'center', marginTop: '8px'
            }}>
              <p style={{ color: 'white', marginBottom: '16px', fontSize: '0.9rem', fontWeight: 500 }}>
                Haqiqatan ham barcha ma'lumotlarni o'chirmoqchimisiz? Bu amalni orqaga qaytarib bo'lmaydi!
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '10px',
                    backgroundColor: 'rgba(255,255,255,0.1)', color: 'white',
                    border: 'none', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Yo'q
                </button>
                <button
                  onClick={handleClearData}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '10px',
                    backgroundColor: '#EF4444', color: 'white',
                    border: 'none', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Ha, O'chirish
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
