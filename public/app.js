import { localDate, money, parseAmount, sampleData, shiftMonth, summarize } from './expenses.js'

const $ = selector => document.querySelector(selector)
const storageKey = 'expenso.v1'
const categories = {
  'Food & drinks': 'food',
  Shopping: 'shopping',
  Transport: 'transport',
  Bills: 'bills',
  Entertainment: 'entertainment',
  Other: 'other'
}
for (const name of Object.keys(categories)) {
  $('#category').add(new Option(name, name))
  $('#filter').add(new Option(name, name))
}

const currentMonth = () => localDate().slice(0, 7)
const allExpenses = () => location.hash === '#expenses'
const monthFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })
let month = currentMonth()
let data = sampleData()
let editing = null
let timer

function showNotice(message) {
  clearTimeout(timer)
  $('#notice').textContent = message
  timer = setTimeout(() => { $('#notice').textContent = '' }, 2500)
}

function storageWarning() {
  $('#status').textContent = 'Session only'
  $('#status').title = 'Browser storage is unavailable. Changes will be lost on reload.'
  showNotice($('#status').title)
}

function save(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data))
    showNotice(message)
  } catch {
    storageWarning()
  }
  render()
}

try {
  const stored = localStorage.getItem(storageKey)
  if (stored) data = JSON.parse(stored)
  else localStorage.setItem(storageKey, JSON.stringify(data))
} catch {
  storageWarning()
}

function drawSummary(total) {
  $('#spent').textContent = money(total)
  $('.wallet').hidden = total >= 1000000
  const last = summarize(data.expenses, shiftMonth(month, -1)).total
  $('#comparison').hidden = last === 0 || last === total
  if (last && last !== total) {
    $('#comparison b').textContent = (Math.abs(total - last) / last * 100).toFixed(1) + '%'
    $('#comparison').classList.toggle('higher', total > last)
    $('#comparison span').setAttribute('aria-label', $('#comparison b').textContent + (total > last ? ' higher' : ' lower'))
  }
  const left = data.budget - total
  $('#limit').textContent = money(data.budget)
  $('#meter').max = data.budget
  $('#meter').value = Math.min(data.budget, total)
  $('.budget').classList.toggle('over', left < 0)
  $('#remaining').textContent = money(Math.abs(left)) + (left < 0 ? ' over budget' : ' left')
  $('#used').textContent = Math.round(total / data.budget * 100) + '% used'
}

function drawChart({ rows, byCategory, total }) {
  $('#count').textContent = rows.length
  $('#unit').textContent = rows.length === 1 ? 'Expense' : 'Expenses'
  $('#legend').replaceChildren()
  if (!total) {
    $('#donut').style.background = ''
    $('#legend').textContent = 'Add an expense to see the breakdown.'
    return
  }
  const items = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
  const slices = []
  let start = 0
  for (const [name, amount] of items) {
    const color = 'var(--' + categories[name] + ')'
    const size = amount / total * 100
    const end = start + size
    const gap = items.length === 1 ? 0 : Math.min(0.38, size / 5)
    slices.push(`white ${start}% ${start + gap}%, ${color} ${start + gap}% ${end - gap}%, white ${end - gap}% ${end}%`)
    start = end

    const link = document.createElement('a')
    link.href = '#expenses'
    link.style.setProperty('--dot', color)
    link.textContent = name
    const sum = document.createElement('strong')
    sum.textContent = money(amount)
    link.append(sum)
    link.onclick = () => { $('#filter').value = name }
    $('#legend').append(link)
  }
  $('#donut').style.background = 'conic-gradient(' + slices.join(', ') + ')'
}

function expenseRow(item) {
  const row = $('#entry').content.firstElementChild.cloneNode(true)
  const icon = categories[item.category]
  row.className = icon
  row.querySelector('.tile use').setAttribute('href', './icons.svg#' + icon)
  row.querySelector('strong').textContent = item.name
  row.querySelector('.badge').textContent = item.category
  row.querySelector('time').dateTime = item.date
  row.querySelector('time').textContent = dateFormat.format(new Date(item.date + 'T12:00'))
  row.querySelector('.amount').textContent = money(item.amount)
  const edit = row.querySelector('.edit')
  const remove = row.querySelector('.delete')
  edit.setAttribute('aria-label', 'Edit ' + item.name)
  remove.setAttribute('aria-label', 'Delete ' + item.name)
  edit.onclick = () => openExpense(item)
  remove.onclick = () => confirmAction('Delete expense?', item.name + ' for ' + money(item.amount) + ' will be removed.', 'Delete', () => {
    data.expenses = data.expenses.filter(expense => expense !== item)
    save('Expense deleted')
  })
  return row
}

function render() {
  const summary = summarize(data.expenses, month)
  const full = allExpenses()
  $('h1').textContent = full ? 'Expenses' : 'Monthly overview'
  $('#month span').textContent = monthFormat.format(new Date(month + '-01T12:00'))
  $('#prev').disabled = month === '1900-01'
  $('#next').disabled = month === '9999-12'
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === (full ? '#expenses' : '#overview')) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  $('.cards').hidden = full
  $('#filters').hidden = !full
  $('#view-all').hidden = full
  let rows = summary.rows
  if (full) {
    const search = $('#search').value.toLowerCase().trim()
    const filter = $('#filter').value
    rows = rows.filter(row => (!filter || row.category === filter) && row.name.toLowerCase().includes(search))
  } else {
    drawSummary(summary.total)
    drawChart(summary)
    rows = rows.slice(0, 5)
  }
  $('.list-heading h2').textContent = full ? (rows.length === 1 ? '1 expense' : rows.length + ' expenses') : 'Recent expenses'
  $('tbody').replaceChildren(...rows.map(expenseRow))
  $('table').hidden = !rows.length
  $('#empty').hidden = rows.length > 0
  $('#empty').textContent = summary.rows.length ? 'No expenses match your filters.' : 'No expenses this month. Use Add expense to record one.'
}

function clearFilters() {
  $('#filter').value = ''
  $('#search').value = ''
}

function openExpense(item = null) {
  editing = item
  $('#form-title').textContent = item ? 'Edit expense' : 'Add expense'
  $('#save').textContent = item ? 'Save changes' : 'Add expense'
  $('#name').value = item?.name ?? ''
  $('#amount').value = item ? (item.amount / 100).toFixed(2) : ''
  $('#amount').setCustomValidity('')
  $('#category').value = item?.category ?? 'Food & drinks'
  $('#date').value = item?.date ?? (month === currentMonth() ? localDate() : month + '-01')
  $('#expense-dialog').showModal()
}

function readAmount(input) {
  const amount = parseAmount(input.value)
  if (amount === null) {
    input.setCustomValidity('Enter RM 0.01 to RM 999,999.99 with up to two decimal places and no commas.')
    input.reportValidity()
  }
  return amount
}

$('#expense-form').onsubmit = event => {
  event.preventDefault()
  const amount = readAmount($('#amount'))
  if (!amount) return
  const expense = { name: $('#name').value.trim(), category: $('#category').value, date: $('#date').value, amount }
  if (editing) Object.assign(editing, expense)
  else data.expenses.unshift(expense)
  month = expense.date.slice(0, 7)
  clearFilters()
  $('#expense-dialog').close()
  save(editing ? 'Expense updated' : 'Expense added')
}

function openSettings() {
  $('#budget').value = (data.budget / 100).toFixed(2)
  $('#budget').setCustomValidity('')
  $('#preferences').showModal()
}

$('#budget-form').onsubmit = event => {
  event.preventDefault()
  const budget = readAmount($('#budget'))
  if (!budget) return
  data.budget = budget
  $('#preferences').close()
  save('Budget updated')
}

function confirmAction(title, message, action, onConfirm) {
  const dialog = $('#confirm')
  $('#confirm-title').textContent = title
  $('#confirm-message').textContent = message
  $('#confirm-action').textContent = action
  dialog.returnValue = 'cancel'
  dialog.onclose = () => {
    if (dialog.returnValue === 'ok') onConfirm()
  }
  dialog.showModal()
}

$('#reset').onclick = () => confirmAction('Reset sample data?', 'This replaces all your expenses and budget in this browser with the original examples.', 'Reset', () => {
  data = sampleData()
  month = currentMonth()
  clearFilters()
  $('#preferences').close()
  save('Sample data restored')
})

const picker = $('#month-picker')
const options = $('#period-options')

function selectMonth(value) {
  month = value
  if (picker.matches(':popover-open')) picker.hidePopover()
  render()
}

// Browsing years is temporary. Only a month selection changes the dashboard.
function showPeriods(year, choosingYear = false) {
  const firstYear = year - (year - 1900) % 12
  const step = choosingYear ? 12 : 1
  const heading = $('#picker-year')
  heading.querySelector('span').textContent = choosingYear ? firstYear + ' – ' + (firstYear + 11) : year
  heading.title = choosingYear ? 'Show months' : 'Choose year'
  heading.setAttribute('aria-expanded', choosingYear)
  heading.onclick = () => showPeriods(year, !choosingYear)

  for (const [id, direction, label] of [['prev-year', -1, 'Previous'], ['next-year', 1, 'Next']]) {
    const button = $('#' + id)
    const target = year + direction * step
    button.disabled = target < 1900 || target > 9999
    button.setAttribute('aria-label', label + (choosingYear ? ' 12 years' : ' year'))
    button.onclick = () => showPeriods(target, choosingYear)
  }

  options.replaceChildren()
  for (let i = 0; i < 12; i++) {
    const button = document.createElement('button')
    if (choosingYear) {
      const value = firstYear + i
      button.textContent = value
      button.setAttribute('aria-pressed', value === year)
      button.onclick = () => {
        showPeriods(value)
        options.children[Number(month.slice(5)) - 1].focus()
      }
    } else {
      const value = year + '-' + String(i + 1).padStart(2, '0')
      const label = monthFormat.format(new Date(year, i, 1))
      button.textContent = label.slice(0, 3)
      button.setAttribute('aria-label', label)
      button.setAttribute('aria-pressed', value === month)
      button.autofocus = value === month
      button.onclick = () => selectMonth(value)
    }
    options.append(button)
  }
}

picker.addEventListener('beforetoggle', event => {
  if (event.newState === 'open') showPeriods(Number(month.slice(0, 4)))
})
options.onkeydown = event => {
  const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[event.key]
  if (!offset) return
  event.preventDefault()
  const index = Array.from(options.children).indexOf(event.target)
  options.children[index + offset]?.focus()
}
$('#this-month').onclick = () => selectMonth(currentMonth())
$('#prev').onclick = () => selectMonth(shiftMonth(month, -1))
$('#next').onclick = () => selectMonth(shiftMonth(month, 1))
$('#search').oninput = render
$('#filter').onchange = render
$('#add').onclick = () => openExpense()
$('#settings').onclick = openSettings
$('#budget-edit').onclick = openSettings
for (const button of document.querySelectorAll('.close')) {
  button.onclick = () => button.closest('dialog').close()
}
for (const input of [$('#amount'), $('#budget')]) {
  input.oninput = () => input.setCustomValidity('')
}
window.onhashchange = () => {
  if (!allExpenses()) clearFilters()
  render()
  window.scrollTo(0, 0)
}
render()
