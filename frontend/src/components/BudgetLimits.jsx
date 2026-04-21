import { useState } from 'react'
import './BudgetLimits.css'

function BudgetLimits({ transactions, categories }) {
  const [limits, setLimits] = useState(() => {
    try { return JSON.parse(localStorage.getItem('budgetLimits') || '{}') } catch { return {} }
  })
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({})

  const now = new Date()
  const thisMonth = transactions.filter(t => {
    const d = new Date(t.date)
    return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })

  const spendingByCategory = {}
  thisMonth.forEach(t => {
    spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount
  })

  const expenseCategories = categories.expense || []

  const startEditing = () => {
    setDraft({ ...limits })
    setEditing(true)
  }

  const saveEditing = () => {
    const cleaned = {}
    Object.entries(draft).forEach(([k, v]) => { if (v) cleaned[k] = parseFloat(v) })
    setLimits(cleaned)
    localStorage.setItem('budgetLimits', JSON.stringify(cleaned))
    setEditing(false)
  }

  const hasLimits = Object.keys(limits).length > 0

  if (expenseCategories.length === 0) return null

  return (
    <div className="budget-limits card">
      <div className="budget-header">
        <h3>Monthly Budget</h3>
        {!editing
          ? <button className="btn-secondary btn-sm" onClick={startEditing}>Set Limits</button>
          : <button className="btn-primary btn-sm" onClick={saveEditing}>Save</button>
        }
      </div>

      {editing ? (
        <div className="budget-edit">
          {expenseCategories.map(cat => (
            <div key={cat} className="budget-edit-row">
              <label>{cat}</label>
              <input
                type="number"
                placeholder="No limit"
                value={draft[cat] || ''}
                onChange={e => setDraft(prev => ({ ...prev, [cat]: e.target.value }))}
                min="0"
                step="0.01"
              />
            </div>
          ))}
        </div>
      ) : hasLimits ? (
        <div className="budget-bars">
          {expenseCategories.filter(cat => limits[cat]).map(cat => {
            const spent = spendingByCategory[cat] || 0
            const limit = limits[cat]
            const pct = Math.min((spent / limit) * 100, 100)
            const over = spent > limit
            return (
              <div key={cat} className="budget-bar-row">
                <div className="budget-bar-label">
                  <span>{cat}</span>
                  <span className={over ? 'over-budget' : ''}>₹{spent.toFixed(2)} / ₹{limit.toFixed(2)}</span>
                </div>
                <div className="budget-bar-track">
                  <div
                    className={`budget-bar-fill ${over ? 'over' : pct > 80 ? 'warning' : 'ok'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {over && <span className="budget-alert">⚠ Over budget by ₹{(spent - limit).toFixed(2)}</span>}
              </div>
            )
          })}
        </div>
      ) : (
        <p className="budget-hint">Click "Set Limits" to set monthly spending limits per category.</p>
      )}
    </div>
  )
}

export default BudgetLimits
