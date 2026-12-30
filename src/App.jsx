
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  ArrowLeftRight,
  PlusCircle,
  ChartNoAxesCombined,
  Wallet,
  TrendingUp,
  TrendingDown,
  Search,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import "./App.css";

function App() {
  // Transaction data
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("transactions");

      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 1,
              title: "Food & Dining",
              category: "Food",
              amount: 500,
              type: "expense",
            },
            {
              id: 2,
              title: "Salary",
              category: "Income",
              amount: 60000,
              type: "income",
            },
            {
              id: 3,
              title: "Shopping",
              category: "Shopping",
              amount: 1200,
              type: "expense",
            },
          ];
    } catch {
      return [];
    }
  });

  // Form states
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");

  // Navigation and filters
  const [activePage, setActivePage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [editingId, setEditingId] = useState(null);

  // Save transactions in browser storage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Calculate income
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Calculate expenses
  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = income - expenses;

  // Add a transaction
  function addTransaction(e) {
    e.preventDefault();

    if (!title.trim() || !amount || Number(amount) <= 0) {
      alert("Please enter a valid title and amount.");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      date: new Date().toISOString().split("T")[0],
    };

    setTransactions((previous) => [newTransaction, ...previous]);

    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setEditingId(null);

    setActivePage("transactions");
  }

  // Edit a transaction
  function editTransaction(item) {
    setEditingId(item.id);
    setTitle(item.title);
    setAmount(String(item.amount));
    setType(item.type);
    setCategory(item.category);
    setActivePage("add");
  }

  // Update a transaction
  function updateTransaction(e) {
    e.preventDefault();

    if (!title.trim() || !amount || Number(amount) <= 0) {
      alert("Please enter a valid title and amount.");
      return;
    }

    setTransactions((previous) =>
      previous.map((item) =>
        item.id === editingId
          ? {
              ...item,
              title: title.trim(),
              amount: Number(amount),
              type,
              category,
            }
          : item
      )
    );

    setEditingId(null);
    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setActivePage("transactions");
  }

  // Delete a transaction
  function deleteTransaction(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (confirmed) {
      setTransactions((previous) =>
        previous.filter((item) => item.id !== id)
      );
    }
  }

  // Search and filter transactions
  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      filter === "all" || item.type === filter;

    const matchesMonth =
      selectedMonth === "all" ||
      (item.date && item.date.startsWith(selectedMonth));

    return matchesSearch && matchesType && matchesMonth;
  });

  // Income and expense chart data
  const incomeExpenseData = [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
  ];

  // Calculate expenses by category
  const categoryTotals = transactions
    .filter((item) => item.type === "expense")
    .reduce((result, item) => {
      result[item.category] =
        (result[item.category] || 0) + Number(item.amount);

      return result;
    }, {});

  const categoryData = Object.entries(categoryTotals).map(
    ([name, amount]) => ({
      name,
      amount,
    })
  );

  const chartColors = [
    "#10b981",
    "#f59e0b",
    "#6366f1",
    "#ec4899",
    "#06b6d4",
    "#8b5cf6",
  ];

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">ExpenseFlow</h2>

        <nav className="navigation">
          <a
            href="#dashboard"
            className={activePage === "dashboard" ? "active" : ""}
            onClick={() => setActivePage("dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a
            href="#transactions"
            className={activePage === "transactions" ? "active" : ""}
            onClick={() => setActivePage("transactions")}
          >
            <ArrowLeftRight size={19} />
            Transactions
          </a>

          <a
            href="#add"
            className={activePage === "add" ? "active" : ""}
            onClick={() => {
              setEditingId(null);
              setTitle("");
              setAmount("");
              setType("expense");
              setCategory("Food");
              setActivePage("add");
            }}
          >
            <PlusCircle size={19} />
            Add Transaction
          </a>

          <a
            href="#reports"
            className={activePage === "reports" ? "active" : ""}
            onClick={() => setActivePage("reports")}
          >
            <ChartNoAxesCombined size={19} />
            Reports
          </a>
        </nav>

        <div className="profile">
          <div className="avatar">G</div>

          <div>
            <strong>My Account</strong>
            <p>Personal Finance</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* DASHBOARD PAGE */}
        {activePage === "dashboard" && (
          <>
            <header className="topbar">
              <h1>Dashboard</h1>
              <p>Welcome back! Here's your financial overview.</p>
            </header>

            <section className="summary-cards">
              <div className="summary-card">
                <Wallet />
                <p>Total Balance</p>
                <h2>₹{balance.toLocaleString("en-IN")}</h2>
              </div>

              <div className="summary-card">
                <TrendingUp />
                <p>Total Income</p>
                <h2>₹{income.toLocaleString("en-IN")}</h2>
              </div>

              <div className="summary-card">
                <TrendingDown />
                <p>Total Expenses</p>
                <h2>₹{expenses.toLocaleString("en-IN")}</h2>
              </div>
            </section>

            <section className="transaction-section">
              <h2>Recent Transactions</h2>

              {transactions.length === 0 ? (
                <p>No transactions available.</p>
              ) : (
                transactions.slice(0, 5).map((item) => (
                  <div className="transaction-item" key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.category}</p>
                    </div>

                    <strong className={item.type}>
                      {item.type === "income" ? "+" : "-"}₹
                      {Number(item.amount).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {/* ADD TRANSACTION PAGE */}
        {activePage === "add" && (
          <section className="transaction-section">
            <h1>
              {editingId !== null ? "Edit Transaction" : "Add Transaction"}
            </h1>

            <form
              className="transaction-form"
              onSubmit={
                editingId !== null ? updateTransaction : addTransaction
              }
            >
              <label>Transaction Title</label>

              <input
                type="text"
                placeholder="Example: Grocery shopping"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Amount (₹)</label>

              <input
                type="number"
                min="1"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />

              <label>Transaction Type</label>

              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <label>Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Food">Food</option>
                <option value="Travel">Travel</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Salary">Salary</option>
                <option value="Other">Other</option>
              </select>

              <button type="submit">
                {editingId !== null
                  ? "Update Transaction"
                  : "Add Transaction"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle("");
                    setAmount("");
                    setType("expense");
                    setCategory("Food");
                    setActivePage("transactions");
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </section>
        )}

        {/* TRANSACTIONS PAGE */}
        {activePage === "transactions" && (
          <>
            <header className="topbar">
              <h1>Transactions</h1>
              <p>View and manage all your transactions.</p>
            </header>

            <section className="transaction-section">
              {/* Search */}
              <div className="transaction-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* All filters in one toolbar */}
              <div className="filter-toolbar">
                <div className="transaction-filters">
                  <button
                    className={filter === "all" ? "selected" : ""}
                    onClick={() => setFilter("all")}
                  >
                    All
                  </button>

                  <button
                    className={filter === "income" ? "selected" : ""}
                    onClick={() => setFilter("income")}
                  >
                    Income
                  </button>

                  <button
                    className={filter === "expense" ? "selected" : ""}
                    onClick={() => setFilter("expense")}
                  >
                    Expenses
                  </button>
                </div>

                {/* Month filter beside the type filters */}
                <div className="month-filter">
                  <label htmlFor="monthFilter">Filter by month:</label>

                  <input
                    id="monthFilter"
                    type="month"
                    value={selectedMonth === "all" ? "" : selectedMonth}
                    onChange={(e) =>
                      setSelectedMonth(e.target.value || "all")
                    }
                  />

                  <button
                    type="button"
                    onClick={() => setSelectedMonth("all")}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <h2>All Transactions ({filteredTransactions.length})</h2>

              {filteredTransactions.length === 0 ? (
                <p>No transactions found.</p>
              ) : (
                filteredTransactions.map((item) => (
                  <div className="transaction-item" key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.category}</p>
                      <p className="transaction-date">
                        {item.date || "Date not available"}
                      </p>
                    </div>

                    <div className="transaction-actions">
                      <strong className={item.type}>
                        {item.type === "income" ? "+" : "-"}₹
                        {Number(item.amount).toLocaleString("en-IN")}
                      </strong>

                      <button
                        className="edit-btn"
                        onClick={() => editTransaction(item)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteTransaction(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {/* REPORTS PAGE */}
        {activePage === "reports" && (
          <>
            <header className="topbar">
              <h1>Financial Reports</h1>
              <p>Understand your income and spending habits.</p>
            </header>

            <section className="report-summary">
              <div className="report-card">
                <p>Total Income</p>
                <h2 className="income">
                  ₹{income.toLocaleString("en-IN")}
                </h2>
              </div>

              <div className="report-card">
                <p>Total Expenses</p>
                <h2 className="expense">
                  ₹{expenses.toLocaleString("en-IN")}
                </h2>
              </div>

              <div className="report-card">
                <p>Remaining Balance</p>
                <h2>₹{balance.toLocaleString("en-IN")}</h2>
              </div>
            </section>

            <section className="report-charts">
              {/* Bar Chart */}
              <div className="transaction-section chart-box">
                <h2>Income vs Expenses</h2>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={incomeExpenseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />

                    <Tooltip
                      formatter={(value) =>
                        `₹${Number(value).toLocaleString("en-IN")}`
                      }
                    />

                    <Bar
                      dataKey="amount"
                      fill="#10b981"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Pie Chart */}
              <div className="transaction-section chart-box">
                <h2>Expenses by Category</h2>

                {categoryData.length === 0 ? (
                  <p>No expense data available yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="amount"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={
                              chartColors[index % chartColors.length]
                            }
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) =>
                          `₹${Number(value).toLocaleString("en-IN")}`
                        }
                      />

                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
