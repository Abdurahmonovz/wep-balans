import { useState, useEffect, useRef } from 'react';
import { User, Lock, ArrowRight, Check, Sparkles } from 'lucide-react';

const STAGES = ['welcome', 'name', 'pin', 'pin-confirm', 'done'];

export default function Onboarding({ onComplete }) {
  const [stage, setStage] = useState('welcome');
  const [name, setName] = useState('');
  const [pin, setPin] = useState(['', '', '', '']);
  const [confirmPin, setConfirmPin] = useState(['', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [fadeClass, setFadeClass] = useState('onboarding-enter');
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSHelp, setShowIOSHelp] = useState(false);
  const pinRefs = [useRef(), useRef(), useRef(), useRef()];
  const confirmPinRefs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(isIosDevice);

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else if (isIOS) {
      setShowIOSHelp(true);
    }
  };

  const transition = (nextStage) => {
    setFadeClass('onboarding-exit');
    setTimeout(() => {
      setStage(nextStage);
      setFadeClass('onboarding-enter');
    }, 400);
  };

  const handleNameSubmit = () => {
    if (name.trim().length < 2) return;
    transition('pin');
  };

  const handlePinInput = (index, value, isPinConfirm = false) => {
    if (!/^\d*$/.test(value)) return;
    const digit = value.slice(-1);
    
    if (isPinConfirm) {
      const newPin = [...confirmPin];
      newPin[index] = digit;
      setConfirmPin(newPin);
      setPinError('');
      if (digit && index < 3) confirmPinRefs[index + 1].current?.focus();
      if (index === 3 && digit) {
        const fullPin = newPin.join('');
        const originalPin = pin.join('');
        if (fullPin === originalPin) {
          setTimeout(() => handleComplete(fullPin), 300);
        } else {
          setPinError('PIN-kodlar mos kelmadi!');
          setTimeout(() => {
            setConfirmPin(['', '', '', '']);
            confirmPinRefs[0].current?.focus();
          }, 800);
        }
      }
    } else {
      const newPin = [...pin];
      newPin[index] = digit;
      setPin(newPin);
      if (digit && index < 3) pinRefs[index + 1].current?.focus();
      if (index === 3 && digit) {
        setTimeout(() => transition('pin-confirm'), 300);
      }
    }
  };

  const handlePinKeyDown = (index, e, isPinConfirm = false) => {
    if (e.key === 'Backspace') {
      const currentArr = isPinConfirm ? confirmPin : pin;
      const refs = isPinConfirm ? confirmPinRefs : pinRefs;
      if (!currentArr[index] && index > 0) {
        refs[index - 1].current?.focus();
      }
    }
  };

  const handleComplete = (finalPin) => {
    const userData = {
      name: name.trim(),
      pin: finalPin,
      avatar: null,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('xarajatlar_user', JSON.stringify(userData));
    transition('done');
    setTimeout(() => onComplete(userData), 1500);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: '#0B0F19',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      overflow: 'hidden'
    }}>
      {/* Background glow effects */}
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)',
        top: '-50px',
        right: '-80px',
        animation: 'float 6s ease-in-out infinite'
      }}></div>
      <div style={{
        position: 'absolute',
        width: '250px',
        height: '250px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
        bottom: '-30px',
        left: '-60px',
        animation: 'float 8s ease-in-out infinite reverse'
      }}></div>

      <div className={fadeClass} style={{ 
        width: '100%', 
        maxWidth: '360px', 
        padding: '24px',
        textAlign: 'center'
      }}>

        {/* WELCOME */}
        {stage === 'welcome' && (
          <div>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '24px',
              background: 'linear-gradient(135deg, #3B82F6, #10B981)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              animation: 'pulse-glow 2s ease-in-out infinite',
              boxShadow: '0 0 40px rgba(59,130,246,0.3)'
            }}>
              <Sparkles size={36} color="white" />
            </div>
            <h1 style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              marginBottom: '12px',
              background: 'linear-gradient(135deg, #3B82F6, #10B981)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1.3
            }}>
              Xush kelibsiz!
            </h1>
            <p style={{ color: '#94A3B8', fontSize: '1rem', lineHeight: 1.6, marginBottom: '32px' }}>
              Web-Balans ilovasiga
            </p>

            {!isStandalone && (deferredPrompt || isIOS) && !showIOSHelp && (
              <button
                onClick={handleInstallClick}
                style={{
                  width: '100%', padding: '14px', borderRadius: '14px',
                  backgroundColor: '#10B981', color: 'white', border: 'none',
                  fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  marginBottom: '12px', boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
                  transition: 'transform 0.2s'
                }}
              >
                📲 Telefon ekraniga o'rnatish
              </button>
            )}

            {showIOSHelp && (
              <div style={{
                backgroundColor: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
                borderRadius: '12px', padding: '16px', marginBottom: '16px', textAlign: 'left',
                fontSize: '0.9rem', color: '#E2E8F0'
              }}>
                <strong>IPhone'ga o'rnatish uchun:</strong><br/><br/>
                1. Brauzer pastidagi <strong>Ulashish (Share)</strong> tugmasini bosing.<br/>
                2. Ro'yxatdan <strong>Ekranga qo'shish (Add to Home Screen)</strong> tugmasini tanlang.
              </div>
            )}

            <button
              onClick={() => transition('name')}
              style={{
                width: '100%', padding: '14px', borderRadius: '14px',
                backgroundColor: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)',
                fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              Davom etish <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* NAME INPUT */}
        {stage === 'name' && (
          <div>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <User size={28} color="#3B82F6" />
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '8px' }}>
              Keling tanishaylik!
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '28px' }}>
              Ismingizni kiriting
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
              placeholder="Ismingiz..."
              autoFocus
              style={{
                width: '100%',
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '14px',
                padding: '14px 18px',
                color: 'white',
                fontSize: '1.1rem',
                fontFamily: 'inherit',
                outline: 'none',
                textAlign: 'center',
                transition: 'all 0.3s ease',
                marginBottom: '20px'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3B82F6';
                e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button
              onClick={handleNameSubmit}
              disabled={name.trim().length < 2}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '14px',
                border: 'none',
                fontFamily: 'inherit',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: name.trim().length >= 2 ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                backgroundColor: name.trim().length >= 2 ? '#3B82F6' : 'rgba(59,130,246,0.2)',
                color: name.trim().length >= 2 ? 'white' : 'rgba(255,255,255,0.4)',
                transition: 'all 0.3s ease',
                boxShadow: name.trim().length >= 2 ? '0 4px 20px rgba(59,130,246,0.4)' : 'none'
              }}
            >
              Davom etish <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* PIN CREATION */}
        {stage === 'pin' && (
          <div>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(16,185,129,0.1)',
              border: '1px solid rgba(16,185,129,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <Lock size={28} color="#10B981" />
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '8px' }}>
              PIN-kod yarating
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '28px' }}>
              Xavfsizligingiz uchun 4 xonali PIN kiriting
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '12px' }}>
              {pin.map((digit, i) => (
                <input
                  key={i}
                  ref={pinRefs[i]}
                  type="tel"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinInput(i, e.target.value)}
                  onKeyDown={(e) => handlePinKeyDown(i, e)}
                  autoFocus={i === 0}
                  style={{
                    width: '56px',
                    height: '64px',
                    textAlign: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    fontFamily: 'inherit',
                    backgroundColor: digit ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.05)',
                    border: `2px solid ${digit ? '#10B981' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: '14px',
                    color: 'white',
                    outline: 'none',
                    transition: 'all 0.2s ease'
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* PIN CONFIRM */}
        {stage === 'pin-confirm' && (
          <div>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(139,92,246,0.1)',
              border: '1px solid rgba(139,92,246,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <Check size={28} color="#8B5CF6" />
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '8px' }}>
              PIN-kodni tasdiqlang
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '28px' }}>
              Yaratgan PIN-kodingizni qayta kiriting
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '12px' }}>
              {confirmPin.map((digit, i) => (
                <input
                  key={i}
                  ref={confirmPinRefs[i]}
                  type="tel"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinInput(i, e.target.value, true)}
                  onKeyDown={(e) => handlePinKeyDown(i, e, true)}
                  autoFocus={i === 0}
                  style={{
                    width: '56px',
                    height: '64px',
                    textAlign: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    fontFamily: 'inherit',
                    backgroundColor: digit ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.05)',
                    border: `2px solid ${pinError ? '#EF4444' : digit ? '#8B5CF6' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: '14px',
                    color: 'white',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    animation: pinError ? 'shake 0.4s ease' : 'none'
                  }}
                />
              ))}
            </div>
            {pinError && (
              <p style={{ color: '#EF4444', fontSize: '0.85rem', marginTop: '8px' }}>{pinError}</p>
            )}
          </div>
        )}

        {/* DONE */}
        {stage === 'done' && (
          <div>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #10B981, #3B82F6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              boxShadow: '0 0 40px rgba(16,185,129,0.3)',
              animation: 'pulse-glow 1.5s ease-in-out infinite'
            }}>
              <Check size={40} color="white" />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>
              Ajoyib, {name.trim()}! 🎉
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '0.95rem' }}>
              Hammasi tayyor. Keling boshlaymiz!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
