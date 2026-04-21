import { useState, useEffect } from 'react'
import { transactionAPI, categoryAPI } from '../api'
import TransactionForm from '../components/TransactionForm'
import TransactionList from '../components/TransactionList'
import Summary from '../components/Summary'
import './Dashboard.css'

function Dashboard() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState({ income: [], expense: [] })
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [transRes, catRes] = await Promise.all([
        transactionAPI.getAll(),
        categoryAPI.getAll()
      ])
      setTransactions(transRes.data)
      setCategories(catRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddTransaction = async (data) => {
    try {
      if (editingId) {
        const res = await transactionAPI.update(editingId, data)
        setTransactions(transactions.map(t => t._id === editingId ? res.data : t))
        setEditingId(null)
      } else {
        const res = await transactionAPI.create(data)
        setTransactions([res.data, ...transactions])
      }
    } catch (error) {
      console.error('Error saving transaction:', error)
    }
  }

  const handleDelete = async (id) => {
    try {
      await transactionAPI.delete(id)
      setTransactions(transactions.filter(t => t._id !== id))
    } catch (error) {
      console.error('Error deleting transaction:', error)
    }
  }

  const handleEdit = (transaction) => {
    setEditingId(transaction._id)
  }

  const handleCancel = () => {
    setEditingId(null)
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="container">
      <div className="dashboard">
        <Summary transactions={transactions} />
        <div className="dashboard-content">
          <TransactionForm
            categories={categories}
            onSubmit={handleAddTransaction}
            editingId={editingId}
            transactions={transactions}
            onCancel={handleCancel}
          />
          <TransactionList
            transactions={transactions}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
