import { useState, useRef } from 'react';
import { Lock, Sparkles } from 'lucide-react';

export default function LockScreen({ user, onUnlock }) {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const refs = [useRef(), useRef(), useRef(), useRef()];

  const handleInput = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const digit = value.slice(-1);
    const newPin = [...pin];
    newPin[index] = digit;
    setPin(newPin);
    setError('');

    if (digit && index < 3) {
      refs[index + 1].current?.focus();
    }

    if (index === 3 && digit) {
      const fullPin = newPin.join('');
      if (fullPin === user.pin) {
        setTimeout(() => onUnlock(), 200);
      } else {
        setError('PIN-kod noto\'g\'ri!');
        setTimeout(() => {
          setPin(['', '', '', '']);
          refs[0].current?.focus();
        }, 600);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      refs[index - 1].current?.focus();
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: '#0B0F19',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      {/* Background */}
      <div style={{
        position: 'absolute',
        width: '250px', height: '250px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
        top: '10%', right: '-20%'
      }}></div>

      <div className="onboarding-enter" style={{ textAlign: 'center', padding: '24px', maxWidth: '360px', width: '100%' }}>
        {/* Avatar */}
        <div style={{
          width: '72px', height: '72px', borderRadius: '50%',
          background: user.avatar ? `url(${user.avatar}) center/cover no-repeat` : 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
          boxShadow: '0 0 30px rgba(59,130,246,0.2)',
          border: '2px solid rgba(255,255,255,0.1)'
        }}>
          {!user.avatar && <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{user.name.charAt(0).toUpperCase()}</span>}
        </div>

        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '4px' }}>
          Salom, {user.name}!
        </h2>
        <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '32px' }}>
          PIN-kodingizni kiriting
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
          {pin.map((digit, i) => (
            <input
              key={i}
              ref={refs[i]}
              type="tel"
              inputMode="numeric"
              maxLength={1}
              value={digit ? '●' : ''}
              onChange={(e) => handleInput(i, e.target.value.replace('●', ''))}
              onKeyDown={(e) => handleKeyDown(i, e)}
              autoFocus={i === 0}
              style={{
                width: '52px', height: '60px',
                textAlign: 'center', fontSize: '1.5rem', fontWeight: 700,
                fontFamily: 'inherit',
                backgroundColor: digit ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.05)',
                border: `2px solid ${error ? '#EF4444' : digit ? '#3B82F6' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: '14px', color: 'white', outline: 'none',
                transition: 'all 0.2s ease',
                animation: error ? 'shake 0.4s ease' : 'none'
              }}
            />
          ))}
        </div>
        {error && (
          <p style={{ color: '#EF4444', fontSize: '0.85rem' }}>{error}</p>
        )}
      </div>
    </div>
  );
}
