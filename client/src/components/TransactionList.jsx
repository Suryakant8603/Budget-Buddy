import './TransactionList.css'

function TransactionList({ transactions, onDelete, onEdit }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="transaction-list card">
      <h3>Recent Transactions</h3>
      {transactions.length === 0 ? (
        <p className="no-transactions">No transactions yet. Add one to get started!</p>
      ) : (
        <div className="transactions-table">
          {transactions.map(transaction => (
            <div key={transaction._id} className="transaction-item">
              <div className="transaction-info">
                <div className="transaction-header">
                  <span className="description">{transaction.description}</span>
                  <span className={`category ${transaction.type}`}>{transaction.category}</span>
                </div>
                <span className="date">{formatDate(transaction.date)}</span>
              </div>
              <div className="transaction-amount">
                <span className={`amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                </span>
                <div className="transaction-actions">
                  <button
                    className="btn-edit"
                    onClick={() => onEdit(transaction)}
                    title="Edit"
                  >
                    ✎
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => onDelete(transaction._id)}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TransactionList
