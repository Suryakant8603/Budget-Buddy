import './Summary.css'

function Summary({ transactions }) {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = income - expense

  return (
    <div className="summary">
      <div className="summary-card income-card">
        <h3>Income</h3>
        <p className="amount">₹{income.toFixed(2)}</p>
      </div>
      <div className="summary-card expense-card">
        <h3>Expenses</h3>
        <p className="amount">₹{expense.toFixed(2)}</p>
      </div>
      <div className={`summary-card balance-card ${balance >= 0 ? 'positive' : 'negative'}`}>
        <h3>Balance</h3>
        <p className="amount">₹{balance.toFixed(2)}</p>
      </div>
    </div>
  )
}

export default Summary
