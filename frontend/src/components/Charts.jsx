import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'
import './Charts.css'

// Expense pie uses warm/red tones; income pie uses cool/green tones
const EXPENSE_COLORS = ['#f44336','#FF5722','#FF9800','#E91E63','#9C27B0','#FF7043','#FFA726','#EF5350','#AB47BC','#FF8A65']
const INCOME_COLORS  = ['#4CAF50','#2196F3','#00BCD4','#8BC34A','#009688','#43A047','#26C6DA','#66BB6A','#29B6F6','#26A69A']

function Charts({ transactions }) {
  // Spending by category (expenses only)
  const categoryMap = {}
  transactions.filter(t => t.type === 'expense').forEach(t => {
    categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount
  })
  const categoryData = Object.entries(categoryMap).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))

  // Monthly income vs expense (last 6 months)
  const monthMap = {}
  transactions.forEach(t => {
    const d = new Date(t.date)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!monthMap[key]) monthMap[key] = { month: key, income: 0, expense: 0 }
    monthMap[key][t.type] += t.amount
  })
  const monthlyData = Object.values(monthMap)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6)
    .map(m => ({
      month: new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      Income: parseFloat(m.income.toFixed(2)),
      Expense: parseFloat(m.expense.toFixed(2))
    }))

  if (transactions.length === 0) return null

  return (
    <div className="charts">
      {categoryData.length > 0 && (
        <div className="chart-card card">
          <h3>Spending by Category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {categoryData.map((_, i) => <Cell key={i} fill={EXPENSE_COLORS[i % EXPENSE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => `₹${v.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {monthlyData.length > 0 && (
        <div className="chart-card card">
          <h3>Monthly Overview</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={v => `₹${v}`} />
              <Tooltip formatter={v => `₹${v.toFixed(2)}`} />
              <Legend />
              <Bar dataKey="Expense" fill="#f44336" radius={[4,4,0,0]} minPointSize={2} />
              <Bar dataKey="Income" fill="#4CAF50" radius={[4,4,0,0]} minPointSize={2} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default Charts
