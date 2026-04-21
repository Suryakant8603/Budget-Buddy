import { useState } from 'react'
import './TransactionList.css'

function TransactionList({ transactions, onDelete, onEdit }) {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [sortBy, setSortBy] = useState('date-desc')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

  const allCategories = [...new Set(transactions.map(t => t.category))].filter(Boolean)

  const filtered = transactions
    .filter(t => {
      const matchSearch = t.description.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase())
      const matchType = filterType === 'all' || t.type === filterType
      const matchCat = filterCategory === 'all' || t.category === filterCategory
      return matchSearch && matchType && matchCat
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date)
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date)
      if (sortBy === 'amount-desc') return b.amount - a.amount
      if (sortBy === 'amount-asc') return a.amount - b.amount
      return 0
    })

  const handleDeleteClick = (id) => setConfirmDeleteId(id)
  const handleConfirmDelete = () => { onDelete(confirmDeleteId); setConfirmDeleteId(null) }
  const handleCancelDelete = () => setConfirmDeleteId(null)

  const exportCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Notes']
    const rows = filtered.map(t => [
      formatDate(t.date), t.description, t.category, t.type,
      t.type === 'income' ? `₹${t.amount.toFixed(2)}` : `-₹${t.amount.toFixed(2)}`,
      t.notes || ''
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'transactions.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="transaction-list card">
      <div className="list-header">
        <h3>Transactions</h3>
        <button className="btn-export" onClick={exportCSV} title="Export CSV">⬇ Export CSV</button>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="search-input"
        />
        <select value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="no-transactions">No transactions found.</p>
      ) : (
        <div className="transactions-table">
          {filtered.map(transaction => (
            <div key={transaction._id} className="transaction-item">
              <div className="transaction-info">
                <div className="transaction-header">
                  <span className="description">{transaction.description}</span>
                  <span className={`category ${transaction.type}`}>{transaction.category}</span>
                </div>
                <span className="date">{formatDate(transaction.date)}</span>
                {transaction.notes && <span className="notes">📝 {transaction.notes}</span>}
              </div>
              <div className="transaction-amount">
                <span className={`amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                </span>
                <div className="transaction-actions">
                  <button className="btn-edit" onClick={() => onEdit(transaction)} title="Edit">✎</button>
                  <button className="btn-delete" onClick={() => handleDeleteClick(transaction._id)} title="Delete">✕</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmDeleteId && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <p>Delete this transaction?</p>
            <div className="confirm-actions">
              <button className="btn-danger" onClick={handleConfirmDelete}>Delete</button>
              <button className="btn-secondary" onClick={handleCancelDelete}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TransactionList
