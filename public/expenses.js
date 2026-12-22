// Amounts are stored and added in whole sen. Only the display uses ringgit.
export function parseAmount(input) {
  const value = input.trim()
  if (!/^(?:\d{1,6}(?:\.\d{1,2})?|\.\d{1,2})$/.test(value)) return null
  const [ringgit, sen = ''] = value.split('.')
  const amount = Number(ringgit) * 100 + Number(sen.padEnd(2, '0'))
  return amount > 0 ? amount : null
}

const format = new Intl.NumberFormat('en-MY', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

export function money(sen) {
  return 'RM ' + format.format(sen / 100)
}

// Keep calendar dates in local time, including around midnight.
export function localDate(date = new Date()) {
  const pad = number => String(number).padStart(2, '0')
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}

export function shiftMonth(month, step) {
  const [year, number] = month.split('-').map(Number)
  return localDate(new Date(year, number - 1 + step, 1)).slice(0, 7)
}

export function summarize(expenses, month) {
  const rows = expenses.filter(row => row.date.startsWith(month + '-'))
  rows.sort((a, b) => b.date.localeCompare(a.date))
  const byCategory = {}
  let total = 0
  for (const row of rows) {
    total += row.amount
    byCategory[row.category] = (byCategory[row.category] || 0) + row.amount
  }
  return { rows, byCategory, total }
}

export function sampleData(today = localDate()) {
  const month = today.slice(0, 7)
  const previous = shiftMonth(month, -1)
  const day = Number(today.slice(-2))
  const purchases = [
    ['Nasi lemak', 'Food & drinks', 1250],
    ['Train pass', 'Transport', 5000],
    ['Running shoes', 'Shopping', 18900],
    ['Cinema tickets', 'Entertainment', 3600],
    ['Internet bill', 'Bills', 12900],
    ['Groceries', 'Food & drinks', 19800],
    ['Petrol', 'Transport', 9000],
    ['Desk lamp', 'Shopping', 13100],
    ['Dinner', 'Food & drinks', 8500],
    ['Music festival', 'Entertainment', 7900],
    ['Mobile plan', 'Bills', 3900],
    ['Weekly groceries', 'Food & drinks', 13000],
    ['Car service', 'Transport', 8000]
  ]
  const expenses = purchases.map(([name, category, amount], index) => ({
    name, category, amount,
    date: month + '-' + String(Math.max(1, day - index)).padStart(2, '0')
  }))
  expenses.push(
    { name: 'Monthly groceries', category: 'Food & drinks', amount: 54000, date: previous + '-25' },
    { name: 'Headphones', category: 'Shopping', amount: 39900, date: previous + '-20' },
    { name: 'Petrol', category: 'Transport', amount: 21000, date: previous + '-15' },
    { name: 'Utilities', category: 'Bills', amount: 16800, date: previous + '-10' },
    { name: 'Concert ticket', category: 'Entertainment', amount: 12950, date: previous + '-05' }
  )
  return { expenses, budget: 200000 }
}
