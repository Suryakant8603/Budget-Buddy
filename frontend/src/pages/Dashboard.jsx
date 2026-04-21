import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { transactionAPI, categoryAPI } from '../api'
import Summary from '../components/Summary'
import Charts from '../components/Charts'
import './Dashboard.css'

function Dashboard({ user }) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([transactionAPI.getAll(), categoryAPI.getAll()])
      .then(([tRes]) => setTransactions(tRes.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Loading...</div>

  const recent = transactions.slice(0, 5)

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <div className="container">
      <div className="dashboard-welcome">
        <div>
          <h2>Welcome back, {user.name} 👋</h2>
          <p>Here's your financial overview</p>
        </div>
        <Link to="/transactions" className="btn-primary btn-link">+ Add Transaction</Link>
      </div>

      <Summary transactions={transactions} />
      <Charts transactions={transactions} />

      <div className="card recent-section">
        <div className="recent-header">
          <h3>Recent Transactions</h3>
          <Link to="/transactions" className="view-all">View All →</Link>
        </div>
        {recent.length === 0 ? (
          <p className="no-transactions">No transactions yet. <Link to="/transactions">Add one!</Link></p>
        ) : (
          <div className="recent-list">
            {recent.map(t => (
              <div key={t._id} className="recent-item">
                <div className="recent-info">
                  <span className="description">{t.description}</span>
                  <span className={`category ${t.type}`}>{t.category}</span>
                </div>
                <div className="recent-right">
                  <span className={`amount ${t.type}`}>
                    {t.type === 'income' ? '+' : '-'}₹{t.amount.toFixed(2)}
                  </span>
                  <span className="date">{formatDate(t.date)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
