import { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, TrendingDown, Calendar, Flame, Award } from 'lucide-react';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

const MONTH_NAMES = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const MONTH_SHORT = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

export default function Stats({ transactions }) {
  const [view, setView] = useState('daily');

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // === DATA PROCESSING ===

  const dailyData = useMemo(() => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const data = Array.from({ length: daysInMonth }, (_, i) => ({
      day: `${i + 1}`,
      daromad: 0,
      xarajat: 0
    }));
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        const idx = d.getDate() - 1;
        if (t.type === 'income') data[idx].daromad += t.amount;
        else data[idx].xarajat += t.amount;
      }
    });
    return data;
  }, [transactions, currentMonth, currentYear]);

  const monthlyData = useMemo(() => {
    const data = MONTH_SHORT.map(m => ({ month: m, daromad: 0, xarajat: 0 }));
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getFullYear() === currentYear) {
        if (t.type === 'income') data[d.getMonth()].daromad += t.amount;
        else data[d.getMonth()].xarajat += t.amount;
      }
    });
    return data;
  }, [transactions, currentYear]);

  const categoryData = useMemo(() => {
    const map = {};
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        map[t.category] = (map[t.category] || 0) + t.amount;
      }
    });
    const total = Object.values(map).reduce((a, b) => a + b, 0);
    return Object.entries(map)
      .map(([name, value]) => ({ name, value, percent: total > 0 ? Math.round((value / total) * 100) : 0 }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, currentMonth, currentYear]);

  // === INSIGHTS (Xulosalar) ===

  const insights = useMemo(() => {
    const monthTx = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const totalIncome = monthTx.filter(t => t.type === 'income').reduce((a, c) => a + c.amount, 0);
    const totalExpense = monthTx.filter(t => t.type === 'expense').reduce((a, c) => a + c.amount, 0);

    // Eng ko'p xarajat qilingan kun
    const dayExpenses = {};
    monthTx.filter(t => t.type === 'expense').forEach(t => {
      const day = new Date(t.date).getDate();
      dayExpenses[day] = (dayExpenses[day] || 0) + t.amount;
    });
    let maxExpenseDay = null;
    let maxExpenseDayAmount = 0;
    Object.entries(dayExpenses).forEach(([day, amount]) => {
      if (amount > maxExpenseDayAmount) {
        maxExpenseDayAmount = amount;
        maxExpenseDay = parseInt(day);
      }
    });

    // Eng katta bitta xarajat
    const biggestExpense = monthTx
      .filter(t => t.type === 'expense')
      .sort((a, b) => b.amount - a.amount)[0];

    // Eng ko'p xarajat ketgan kategoriya
    const topCategory = categoryData.length > 0 ? categoryData[0] : null;

    return { totalIncome, totalExpense, maxExpenseDay, maxExpenseDayAmount, biggestExpense, topCategory };
  }, [transactions, currentMonth, currentYear, categoryData]);

  // === CUSTOM TOOLTIP ===
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          backgroundColor: '#0f1729',
          border: '1px solid rgba(255,255,255,0.1)',
          padding: '10px 14px',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
        }}>
          <p style={{ fontWeight: 700, marginBottom: '6px', color: '#fff' }}>{label}</p>
          {payload.map((entry, i) => (
            <p key={i} style={{ color: entry.color, fontSize: '13px', marginBottom: '2px' }}>
              {entry.name === 'daromad' ? '↓ Daromad' : '↑ Xarajat'}: {entry.value.toLocaleString()} so'm
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          backgroundColor: '#0f1729',
          border: '1px solid rgba(255,255,255,0.1)',
          padding: '10px 14px',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
        }}>
          <p style={{ fontWeight: 600, color: '#fff', fontSize: '13px' }}>
            {payload[0].name}: {payload[0].value.toLocaleString()} so'm
          </p>
        </div>
      );
    }
    return null;
  };

  const totalCategoryExpense = categoryData.reduce((a, c) => a + c.value, 0);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '100px', marginTop: '8px' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px' }}>Statistika</h2>

      {/* === TAB SWITCHER === */}
      <div style={{
        display: 'flex',
        backgroundColor: 'rgba(0,0,0,0.2)',
        padding: '4px',
        borderRadius: '12px',
        marginBottom: '20px'
      }}>
        {[
          { key: 'daily', label: 'Kunlik' },
          { key: 'monthly', label: 'Oylik' },
          { key: 'category', label: 'Kategoriya' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setView(tab.key)}
            style={{
              flex: 1,
              padding: '10px 0',
              fontSize: '0.875rem',
              fontWeight: 600,
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
              backgroundColor: view === tab.key ? 'rgba(59,130,246,0.15)' : 'transparent',
              color: view === tab.key ? '#3B82F6' : '#94A3B8'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* === INSIGHTS CARDS === */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
        <div className="glass" style={{ borderRadius: '16px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <TrendingDown size={14} style={{ color: '#10B981' }} />
            <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Jami Daromad</span>
          </div>
          <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#10B981' }}>
            {insights.totalIncome.toLocaleString()}
          </p>
        </div>
        <div className="glass" style={{ borderRadius: '16px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <TrendingUp size={14} style={{ color: '#F43F5E' }} />
            <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Jami Xarajat</span>
          </div>
          <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#F43F5E' }}>
            {insights.totalExpense.toLocaleString()}
          </p>
        </div>
        {insights.maxExpenseDay && (
          <div className="glass" style={{ borderRadius: '16px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Flame size={14} style={{ color: '#F59E0B' }} />
              <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Eng qimmat kun</span>
            </div>
            <p style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              {insights.maxExpenseDay}-{MONTH_NAMES[currentMonth].toLowerCase()}
            </p>
            <p style={{ fontSize: '0.7rem', color: '#94A3B8' }}>{insights.maxExpenseDayAmount.toLocaleString()} so'm</p>
          </div>
        )}
        {insights.topCategory && (
          <div className="glass" style={{ borderRadius: '16px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Award size={14} style={{ color: '#8B5CF6' }} />
              <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Top kategoriya</span>
            </div>
            <p style={{ fontSize: '1rem', fontWeight: 700 }}>
              {insights.topCategory.name}
            </p>
            <p style={{ fontSize: '0.7rem', color: '#94A3B8' }}>{insights.topCategory.value.toLocaleString()} so'm ({insights.topCategory.percent}%)</p>
          </div>
        )}
      </div>

      {/* === CHARTS === */}
      <div className="glass" style={{ borderRadius: '20px', padding: '20px' }}>

        {/* DAILY */}
        {view === 'daily' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '0.9rem', color: '#94A3B8' }}>
                <Calendar size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                {MONTH_NAMES[currentMonth]} — kunlik
              </h3>
            </div>
            {/* Legend */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10B981' }}></div>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Daromad</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#F43F5E' }}></div>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Xarajat</span>
              </div>
            </div>
            <div style={{ width: '100%', height: '220px', marginLeft: '-10px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gDaromad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="gXarajat" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#F43F5E" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} interval={2} />
                  <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${Math.round(v/1000)}k` : v} width={35} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="daromad" stroke="#10B981" fill="url(#gDaromad)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, stroke: '#10B981', strokeWidth: 2, fill: '#0B0F19' }} />
                  <Area type="monotone" dataKey="xarajat" stroke="#F43F5E" fill="url(#gXarajat)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, stroke: '#F43F5E', strokeWidth: 2, fill: '#0B0F19' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* MONTHLY */}
        {view === 'monthly' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '0.9rem', color: '#94A3B8' }}>
                {currentYear}-yil — oylik taqqoslash
              </h3>
            </div>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '4px', backgroundColor: '#10B981' }}></div>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Daromad</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '4px', backgroundColor: '#F43F5E' }}></div>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Xarajat</span>
              </div>
            </div>
            <div style={{ width: '100%', height: '220px', marginLeft: '-10px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <XAxis dataKey="month" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${Math.round(v/1000)}k` : v} width={35} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }} />
                  <Bar dataKey="daromad" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="xarajat" fill="#F43F5E" radius={[6, 6, 0, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CATEGORY */}
        {view === 'category' && (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: '#94A3B8', marginBottom: '4px' }}>
              {MONTH_NAMES[currentMonth]} — xarajatlar taqsimoti
            </h3>
            {categoryData.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#94A3B8', fontSize: '0.875rem', padding: '40px 0' }}>
                Joriy oyda xarajatlar yo'q
              </p>
            ) : (
              <>
                <div style={{ width: '100%', height: '220px', position: 'relative' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="none"
                        animationBegin={0}
                        animationDuration={800}
                      >
                        {categoryData.map((_, i) => (
                          <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<PieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Donut Center Text */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    pointerEvents: 'none'
                  }}>
                    <p style={{ fontSize: '0.65rem', color: '#94A3B8', marginBottom: '2px' }}>Jami</p>
                    <p style={{ fontSize: '1rem', fontWeight: 700 }}>
                      {totalCategoryExpense >= 1000000 
                        ? `${(totalCategoryExpense / 1000000).toFixed(1)}M`
                        : totalCategoryExpense.toLocaleString()
                      }
                    </p>
                  </div>
                </div>

                {/* Category List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  {categoryData.map((entry, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      backgroundColor: 'rgba(0,0,0,0.2)',
                      borderRadius: '12px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                        <div style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '4px',
                          backgroundColor: COLORS[i % COLORS.length],
                          flexShrink: 0
                        }}></div>
                        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{entry.name}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>{entry.value.toLocaleString()}</span>
                        <span style={{ fontSize: '0.7rem', color: '#94A3B8', marginLeft: '6px' }}>{entry.percent}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* BIGGEST EXPENSE CARD */}
      {insights.biggestExpense && (
        <div className="glass" style={{
          borderRadius: '20px',
          padding: '16px 20px',
          marginTop: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px'
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            backgroundColor: 'rgba(239,68,68,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <TrendingUp size={22} style={{ color: '#F43F5E' }} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.7rem', color: '#94A3B8', marginBottom: '2px' }}>Eng katta bitta xarajat</p>
            <p style={{ fontWeight: 700, fontSize: '1rem' }}>
              {insights.biggestExpense.amount.toLocaleString()} so'm
            </p>
            <p style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
              {insights.biggestExpense.category}
              {insights.biggestExpense.description ? ` — ${insights.biggestExpense.description}` : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
