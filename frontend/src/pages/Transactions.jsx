import { useState, useEffect } from 'react'
import { transactionAPI, categoryAPI } from '../api'
import TransactionForm from '../components/TransactionForm'
import TransactionList from '../components/TransactionList'
import './Transactions.css'

function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState({ income: [], expense: [] })
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [transRes, catRes] = await Promise.all([
        transactionAPI.getAll(),
        categoryAPI.getAll()
      ])
      setTransactions(transRes.data)
      setCategories(catRes.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (data) => {
    try {
      if (editingId) {
        const res = await transactionAPI.update(editingId, data)
        setTransactions(transactions.map(t => t._id === editingId ? res.data : t))
        setEditingId(null)
      } else {
        const res = await transactionAPI.create(data)
        setTransactions([res.data, ...transactions])
      }
      setShowForm(false)
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id) => {
    try {
      await transactionAPI.delete(id)
      setTransactions(transactions.filter(t => t._id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (transaction) => {
    setEditingId(transaction._id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancel = () => {
    setEditingId(null)
    setShowForm(false)
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>Transactions</h2>
          <p className="page-subtitle">{transactions.length} total transactions</p>
        </div>
        {!showForm && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>+ Add Transaction</button>
        )}
      </div>

      {showForm && (
        <div className="form-panel">
          <TransactionForm
            categories={categories}
            onSubmit={handleSubmit}
            editingId={editingId}
            transactions={transactions}
            onCancel={handleCancel}
          />
        </div>
      )}

      <TransactionList
        transactions={transactions}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
    </div>
  )
}

export default Transactions
