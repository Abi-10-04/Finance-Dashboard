let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editId = null;

const list = document.getElementById("list");
const balance = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const accordion = document.getElementById("accordion");

let chart, categoryChart;

// ADD TRANSACTION
function addTransaction() {
  const text = document.getElementById("text").value;
  const amount = +document.getElementById("amount").value;
  const category = document.getElementById("category").value;

  if (!text || !amount) return alert("Fill all fields");

  transactions.push({ id: Date.now(), text, amount, category });
  saveAndUpdate("Added");
   // ✅ CLEAR INPUT FIELDS
  document.getElementById("text").value = "";
  document.getElementById("amount").value = "";
  document.getElementById("category").value = "All";
}
 

// DELETE
function removeTransaction(id) {
  if (!confirm("Delete?")) return;
  transactions = transactions.filter(t => t.id !== id);
  saveAndUpdate("Deleted");
}

// EDIT
function editTransaction(id) {
  const t = transactions.find(t => t.id === id);

  document.getElementById("editText").value = t.text;
  document.getElementById("editAmount").value = t.amount;
  document.getElementById("editCategory").value = t.category;

  editId = id;
  new bootstrap.Modal(document.getElementById("editModal")).show();
}


// SAVE EDIT
function saveEdit() {
  if (editId === null) {
    alert("No transaction selected");
    return;
  }

  const text = document.getElementById("editText").value.trim();
  const amount = +document.getElementById("editAmount").value;
  const category = document.getElementById("editCategory").value;

  if (!text || !amount) {
    alert("Fill all fields");
    return;
  }

  transactions = transactions.map(t =>
    t.id === editId ? { ...t, text, amount, category } : t
  );

  editId = null;

  // CLOSE MODAL PROPERLY
  const modalEl = document.getElementById("editModal");
  const modal = bootstrap.Modal.getInstance(modalEl);
  if (modal) modal.hide();

  saveAndUpdate();
}


// UPDATE UI
function updateUI() {
  list.innerHTML = "";

  const filter = document.getElementById("filter").value;

  const filteredTransactions =
    filter === "All"
      ? transactions
      : transactions.filter(t => t.category === filter);

  filteredTransactions.forEach(t => {
    const li = document.createElement("li");
    li.classList.add("list-group-item");
    li.classList.add(t.amount > 0 ? "plus" : "minus");

    li.innerHTML = `
  ${t.text} (${t.category}) 
  <span>₹${t.amount}</span>
  <button class="btn btn-sm btn-outline-warning" onclick="editTransaction(${t.id})">Edit</button>
  <button class="btn btn-sm btn-outline-danger" onclick="removeTransaction(${t.id})">Delete</button>
`;


    list.appendChild(li);
  });

  const amounts = transactions.map(t => t.amount);

  const total = amounts.reduce((a, b) => a + b, 0).toFixed(2);
  const income = amounts.filter(a => a > 0).reduce((a, b) => a + b, 0).toFixed(2);
  const expense = (
    amounts.filter(a => a < 0).reduce((a, b) => a + b, 0) * -1
  ).toFixed(2);

  balance.innerText = `₹${total}`;
  incomeEl.innerText = `₹${income}`;
  expenseEl.innerText = `₹${expense}`;

  updateChart(income, expense);
  updateCategoryChart();
}

// LOCAL STORAGE
function updateLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}
function saveAndUpdate(msg) {
  updateLocalStorage();
  updateUI();
}


// INCOME vs EXPENSE CHART
function updateChart(income, expense) {
  const ctx = document.getElementById("chart").getContext("2d");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Income", "Expense"],
      datasets: [{
        data: [income, expense],
        backgroundColor: ["green", "red"]
      }]
    }
  });
}

// CATEGORY CHART
function updateCategoryChart() {
  const ctx = document.getElementById("categoryChart").getContext("2d");

  const categories = {};

  transactions.forEach(t => {
    if (!categories[t.category]) {
      categories[t.category] = 0;
    }
    categories[t.category] += t.amount;
  });

  const labels = Object.keys(categories);
  const data = Object.values(categories).map(val => Math.abs(val));

  if (categoryChart) categoryChart.destroy();

  categoryChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Category Spending",
        data: data,
        backgroundColor: [
          "#4caf50", "#2196f3", "#ff9800", "#9c27b0",
          "#f44336", "#00bcd4", "#795548"
        ]
      }]
    }
  });
}

// INIT
updateUI();