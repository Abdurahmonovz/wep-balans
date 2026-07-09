import { X, ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function TransactionDetailsModal({ transaction, onClose }) {
  if (!transaction) return null;

  return (
    <div className={`modal-overlay open`} onClick={onClose}>
      <div className="modal-content text-center" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Ma'lumot</h2>
          <button onClick={onClose} className="p-2 bg-white-5 rounded-full text-secondary hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col items-center mb-8">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center border mb-4 ${
            transaction.type === 'income' 
              ? 'bg-success-light text-success border-success-light' 
              : 'bg-danger-light text-danger border-danger-light'
          }`}>
            {transaction.type === 'income' ? <ArrowDownRight size={32} /> : <ArrowUpRight size={32} />}
          </div>
          
          <h3 className="text-2xl font-bold mb-1">
            {transaction.type === 'income' ? '+' : '-'}{transaction.amount.toLocaleString()} so'm
          </h3>
          <p className="text-secondary">{transaction.category}</p>
        </div>

        <div className="bg-black-20 rounded-xl p-4 text-left border border-white-5 mb-4">
          <p className="text-sm text-secondary mb-1">Sana va vaqt</p>
          <p className="font-medium">
            {new Date(transaction.date).toLocaleDateString('uz-UZ', { 
              year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit' 
            })}
          </p>
        </div>

        {transaction.description && (
          <div className="bg-black-20 rounded-xl p-4 text-left border border-white-5 mb-6">
            <p className="text-sm text-secondary mb-1">Izoh</p>
            <p className="font-medium">{transaction.description}</p>
          </div>
        )}

        <button 
          onClick={onClose}
          className="btn btn-outline w-full"
        >
          Yopish
        </button>
      </div>
    </div>
  );
}
