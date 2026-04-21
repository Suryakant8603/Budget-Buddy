import { useState, useEffect } from 'react'
import { transactionAPI } from '../api'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, AreaChart, Area
} from 'recharts'
import './Analytics.css'

const EXPENSE_COLORS = ['#f44336','#FF5722','#FF9800','#E91E63','#9C27B0','#FF7043','#FFA726','#EF5350','#AB47BC','#FF8A65']
const INCOME_COLORS  = ['#4CAF50','#2196F3','#00BCD4','#8BC34A','#009688','#43A047','#26C6DA','#66BB6A','#29B6F6','#26A69A']

function Analytics() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState('6')

  useEffect(() => {
    transactionAPI.getAll()
      .then(res => setTransactions(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Loading...</div>

  const months = parseInt(range)

  // Filter to selected range
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - months)
  const filtered = transactions.filter(t => new Date(t.date) >= cutoff)

  // Summary stats
  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const savings = totalIncome - totalExpense
  const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : 0

  // Expense by category pie
  const catMap = {}
  filtered.filter(t => t.type === 'expense').forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount
  })
  const categoryData = Object.entries(catMap)
    .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
    .sort((a, b) => b.value - a.value)

  // Income by category pie
  const incCatMap = {}
  filtered.filter(t => t.type === 'income').forEach(t => {
    incCatMap[t.category] = (incCatMap[t.category] || 0) + t.amount
  })
  const incomeCatData = Object.entries(incCatMap)
    .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))

  // Monthly trend
  const monthMap = {}
  filtered.forEach(t => {
    const d = new Date(t.date)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!monthMap[key]) monthMap[key] = { month: key, income: 0, expense: 0 }
    monthMap[key][t.type] += t.amount
  })
  const monthlyData = Object.values(monthMap)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(m => ({
      month: new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      Income: parseFloat(m.income.toFixed(2)),
      Expense: parseFloat(m.expense.toFixed(2)),
      Savings: parseFloat((m.income - m.expense).toFixed(2))
    }))

  // Top 5 expenses
  const topExpenses = [...filtered]
    .filter(t => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>Analytics</h2>
          <p className="page-subtitle">Insights into your finances</p>
        </div>
        <select className="range-select" value={range} onChange={e => setRange(e.target.value)}>
          <option value="1">Last 1 month</option>
          <option value="3">Last 3 months</option>
          <option value="6">Last 6 months</option>
          <option value="12">Last 12 months</option>
        </select>
      </div>

      {/* Stats row */}
      <div className="analytics-stats">
        <div className="stat-card">
          <span className="stat-label">Total Income</span>
          <span className="stat-value income">₹{totalIncome.toFixed(2)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Expenses</span>
          <span className="stat-value expense">₹{totalExpense.toFixed(2)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Net Savings</span>
          <span className={`stat-value ${savings >= 0 ? 'income' : 'expense'}`}>₹{savings.toFixed(2)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Savings Rate</span>
          <span className={`stat-value ${savingsRate >= 0 ? 'income' : 'expense'}`}>{savingsRate}%</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">No transactions in this period.</div>
      ) : (
        <>
          {/* Monthly trend */}
          <div className="card chart-section">
            <h3>Monthly Trend</h3>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4CAF50" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4CAF50" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f44336" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f44336" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={v => `₹${v.toFixed(2)}`} />
                <Legend />
                <Area type="monotone" dataKey="Income" stroke="#4CAF50" fill="url(#incomeGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="Expense" stroke="#f44336" fill="url(#expenseGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Savings line */}
          <div className="card chart-section">
            <h3>Savings Over Time</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={v => `₹${v.toFixed(2)}`} />
                <Line type="monotone" dataKey="Savings" stroke="#2196F3" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="analytics-two-col">
            {/* Expense by category */}
            {categoryData.length > 0 && (
              <div className="card chart-section">
                <h3>Expenses by Category</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {categoryData.map((_, i) => <Cell key={i} fill={EXPENSE_COLORS[i % EXPENSE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => `₹${v.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Income by category */}
            {incomeCatData.length > 0 && (
              <div className="card chart-section">
                <h3>Income by Category</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={incomeCatData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {incomeCatData.map((_, i) => <Cell key={i} fill={INCOME_COLORS[i % INCOME_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => `₹${v.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Category bar chart */}
          {categoryData.length > 0 && (
            <div className="card chart-section">
              <h3>Spending by Category (Bar)</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={categoryData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={v => `₹${v}`} />
                  <Tooltip formatter={v => `₹${v.toFixed(2)}`} />
                  <Bar dataKey="value" radius={[4,4,0,0]}>
                    {categoryData.map((_, i) => <Cell key={i} fill={EXPENSE_COLORS[i % EXPENSE_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Top expenses */}
          {topExpenses.length > 0 && (
            <div className="card chart-section">
              <h3>Top 5 Expenses</h3>
              <div className="top-expenses">
                {topExpenses.map((t, i) => (
                  <div key={t._id} className="top-expense-row">
                    <span className="top-rank">#{i + 1}</span>
                    <div className="top-info">
                      <span className="top-desc">{t.description}</span>
                      <span className="top-cat">{t.category}</span>
                    </div>
                    <span className="top-amount">₹{t.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Analytics
