import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const expenseCategories = ['Oziq-ovqat', 'Transport', 'Kommunal', 'Kiyim-kechak', 'Aloqa/Internet', 'Ko\'ngilochar', 'Boshqa'];
const incomeCategories = ['Oylik (1-qism)', 'Oylik (2-qism)', 'Mukofot puli', 'Boshqa'];

export default function TransactionModal({ isOpen, onClose, type, onSave }) {
  const [amount, setAmount] = useState('');
  const [displayAmount, setDisplayAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategoryActive, setIsCustomCategoryActive] = useState(false);
  const [description, setDescription] = useState('');

  const categories = type === 'income' ? incomeCategories : expenseCategories;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'; // Lock scroll
      setAmount('');
      setDisplayAmount('');
      setCategory(categories[0]);
      setCustomCategory('');
      setIsCustomCategoryActive(false);
      setDescription('');
    } else {
      document.body.style.overflow = 'unset'; // Unlock scroll
    }
    
    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, type, categories]);

  if (!isOpen) return null;

  const handleAmountChange = (e) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    if (!rawValue) {
      setAmount('');
      setDisplayAmount('');
      return;
    }
    const num = parseInt(rawValue, 10);
    setAmount(num);
    setDisplayAmount(num.toLocaleString('ru-RU')); // e.g. "1 000 000"
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount)) return;
    
    const finalCategory = isCustomCategoryActive && customCategory.trim() !== '' ? customCategory.trim() : category;

    onSave({
      type,
      amount: parseFloat(amount),
      category: finalCategory,
      description
    });
  };

  return (
    <div className={`modal-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">
            {type === 'income' ? 'Daromad qo\'shish' : 'Xarajat qo\'shish'}
          </h2>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full text-secondary hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Miqdor (so'm)</label>
            <input 
              type="text" 
              inputMode="numeric"
              className="input-field"
              placeholder="0"
              value={displayAmount}
              onChange={handleAmountChange}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Kategoriya</label>
            {isCustomCategoryActive ? (
              <div className="flex gap-2">
                <input 
                  type="text" 
                  className="input-field flex-1"
                  placeholder="Kategoriya nomini yozing..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  autoFocus
                  required
                />
                <button 
                  type="button" 
                  onClick={() => {
                    setIsCustomCategoryActive(false);
                    setCategory(categories[0]);
                    setCustomCategory('');
                  }} 
                  className="p-3 bg-white-5 rounded-xl border border-white-5 text-secondary hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            ) : (
              <select 
                className="input-field"
                value={category}
                onChange={(e) => {
                  if (e.target.value === 'Boshqa') {
                    setIsCustomCategoryActive(true);
                  } else {
                    setCategory(e.target.value);
                  }
                }}
              >
                {categories.map(c => (
                  <option key={c} value={c} className="bg-[#0B0F19]">{c}</option>
                ))}
              </select>
            )}
          </div>

          <div className="input-group mb-8">
            <label className="input-label">Izoh (ixtiyoriy)</label>
            <input 
              type="text" 
              className="input-field"
              placeholder="Nima uchun..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            className={`btn w-full ${type === 'income' ? 'btn-success' : 'btn-primary'}`}
          >
            Saqlash
          </button>
        </form>
      </div>
    </div>
  );
}
