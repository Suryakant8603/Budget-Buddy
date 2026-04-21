import { useState, useEffect } from 'react'
import { transactionAPI, categoryAPI } from '../api'
import './Budget.css'

function Budget() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState({ income: [], expense: [] })
  const [loading, setLoading] = useState(true)
  const [limits, setLimits] = useState(() => {
    try { return JSON.parse(localStorage.getItem('budgetLimits') || '{}') } catch { return {} }
  })
  const [draft, setDraft] = useState({})
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    Promise.all([transactionAPI.getAll(), categoryAPI.getAll()])
      .then(([tRes, cRes]) => {
        setTransactions(tRes.data)
        setCategories(cRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Loading...</div>

  const now = new Date()
  const thisMonth = transactions.filter(t => {
    const d = new Date(t.date)
    return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })

  const spendingByCategory = {}
  thisMonth.forEach(t => {
    spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount
  })

  const totalBudget = Object.values(limits).reduce((s, v) => s + parseFloat(v || 0), 0)
  const totalSpent = Object.keys(limits).reduce((s, k) => s + (spendingByCategory[k] || 0), 0)
  const totalRemaining = totalBudget - totalSpent

  const expenseCategories = categories.expense || []

  const startEditing = () => {
    setDraft({ ...limits })
    setEditing(true)
    setSaved(false)
  }

  const saveEditing = () => {
    const cleaned = {}
    Object.entries(draft).forEach(([k, v]) => { if (v && parseFloat(v) > 0) cleaned[k] = parseFloat(v) })
    setLimits(cleaned)
    localStorage.setItem('budgetLimits', JSON.stringify(cleaned))
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const clearAll = () => {
    setLimits({})
    localStorage.removeItem('budgetLimits')
    setEditing(false)
  }

  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>Budget Planner</h2>
          <p className="page-subtitle">{monthName}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {!editing
            ? <button className="btn-primary" onClick={startEditing}>✏️ Edit Limits</button>
            : <>
                <button className="btn-primary" onClick={saveEditing}>💾 Save</button>
                <button className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              </>
          }
          {!editing && Object.keys(limits).length > 0 && (
            <button className="btn-danger" onClick={clearAll}>Clear All</button>
          )}
        </div>
      </div>

      {saved && <div className="success-banner">✅ Budget limits saved!</div>}

      {/* Overview cards */}
      {Object.keys(limits).length > 0 && (
        <div className="budget-overview">
          <div className="budget-overview-card total">
            <span>Total Budget</span>
            <strong>₹{totalBudget.toFixed(2)}</strong>
          </div>
          <div className="budget-overview-card spent">
            <span>Total Spent</span>
            <strong>₹{totalSpent.toFixed(2)}</strong>
          </div>
          <div className={`budget-overview-card ${totalRemaining >= 0 ? 'remaining' : 'over'}`}>
            <span>{totalRemaining >= 0 ? 'Remaining' : 'Over Budget'}</span>
            <strong>₹{Math.abs(totalRemaining).toFixed(2)}</strong>
          </div>
          <div className="budget-overview-card rate">
            <span>Used</span>
            <strong>{totalBudget > 0 ? Math.min(((totalSpent / totalBudget) * 100), 100).toFixed(0) : 0}%</strong>
          </div>
        </div>
      )}

      {editing ? (
        <div className="card budget-edit-card">
          <h3>Set Monthly Limits</h3>
          <p className="edit-hint">Leave blank to skip a category.</p>
          <div className="budget-edit-grid">
            {expenseCategories.map(cat => (
              <div key={cat} className="budget-edit-item">
                <label>{cat}</label>
                <div className="budget-input-wrap">
                  <span className="currency-sign">$</span>
                  <input
                    type="number"
                    placeholder="No limit"
                    value={draft[cat] || ''}
                    onChange={e => setDraft(prev => ({ ...prev, [cat]: e.target.value }))}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="budget-categories">
          {expenseCategories.map(cat => {
            const spent = spendingByCategory[cat] || 0
            const limit = limits[cat]
            const hasLimit = !!limit
            const pct = hasLimit ? Math.min((spent / limit) * 100, 100) : 0
            const over = hasLimit && spent > limit
            const warn = hasLimit && pct > 80 && !over

            return (
              <div key={cat} className={`budget-cat-card card ${over ? 'over' : warn ? 'warn' : ''}`}>
                <div className="budget-cat-header">
                  <span className="budget-cat-name">{cat}</span>
                  {over && <span className="budget-badge over">Over Budget</span>}
                  {warn && <span className="budget-badge warn">Near Limit</span>}
                  {!hasLimit && <span className="budget-badge none">No Limit</span>}
                </div>

                <div className="budget-cat-amounts">
                  <span className="spent-amount">₹{spent.toFixed(2)} <small>spent</small></span>
                  {hasLimit && <span className="limit-amount">of ₹{limit.toFixed(2)}</span>}
                </div>

                {hasLimit && (
                  <>
                    <div className="budget-bar-track">
                      <div
                        className={`budget-bar-fill ${over ? 'over' : warn ? 'warning' : 'ok'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="budget-cat-footer">
                      <span>{pct.toFixed(0)}% used</span>
                      <span className={over ? 'text-red' : 'text-green'}>
                        {over ? `₹${(spent - limit).toFixed(2)} over` : `₹${(limit - spent).toFixed(2)} left`}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      )}

      {!editing && Object.keys(limits).length === 0 && (
        <div className="card empty-state">
          <p>No budget limits set yet.</p>
          <p>Click "Edit Limits" to set monthly spending limits per category.</p>
        </div>
      )}
    </div>
  )
}

export default Budget
