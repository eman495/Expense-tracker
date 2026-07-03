import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  TrendingDown,
  Hash,
  BarChart2,
  Download,
  ShoppingBag,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { expensePageStyles as s, dashboardStyles } from "../assets/dummyStyles";
import AddTransactionModal from "../components/AddTransactionModal";
import TransactionItem from "../components/TransactionItem";
import api from "../utils/api";

const CATEGORIES = [
  "Food",
  "Housing",
  "Transport",
  "Shopping",
  "Entertainment",
  "Utilities",
  "Healthcare",
  "Other",
];
const RANGES = ["daily", "weekly", "monthly", "yearly"];

const Expense = () => {
  const [expenses, setExpenses] = useState([]);
  const [overview, setOverview] = useState(null);
  const [range, setRange] = useState("monthly");
  const [filterCategory, setFilterCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [listRes, overviewRes] = await Promise.all([
        api.get("/expense/get"),
        api.get(`/expense/overview?range=${range}`),
      ]);
      setExpenses(listRes.data);
      setOverview(overviewRes.data.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load expense data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const handleAdd = async (form) => {
    await api.post("/expense/add", form);
    fetchAll();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense entry?")) return;
    await api.delete(`/expense/delete/${id}`);
    setExpenses((prev) => prev.filter((e) => e._id !== id));
  };

  const handleUpdate = async (id, updates) => {
    await api.put(`/expense/update/${id}`, updates);
    setExpenses((prev) =>
      prev.map((e) => (e._id === id ? { ...e, ...updates } : e))
    );
  };

  const handleExport = async () => {
    const res = await api.get("/expense/downloadexcel", { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "expense_details.xlsx");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const filteredExpenses = useMemo(() => {
    if (filterCategory === "All") return expenses;
    return expenses.filter((e) => e.category === filterCategory);
  }, [expenses, filterCategory]);

  const chartData = useMemo(() => {
    const byCategory = {};
    expenses.forEach((e) => {
      byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
    });
    return Object.entries(byCategory).map(([category, amount]) => ({
      category,
      amount,
    }));
  }, [expenses]);

  return (
    <div className={s.container}>
      <div className={s.headerCard}>
        <div className={s.headerContainer}>
          <div>
            <h1 className={s.headerTitle}>Expenses</h1>
            <p className={s.headerSubtitle}>Track and manage your spending</p>
          </div>
          <button onClick={() => setShowModal(true)} className={s.addButton}>
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <div className={s.timeframePositioning}>
          <div className="flex gap-0 bg-white p-1 rounded-xl border border-gray-200">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={dashboardStyles.timeFrameButton(range === r)}
              >
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className={s.cardsGrid}>
          <div className={`bg-white p-5 rounded-2xl shadow-sm border border-gray-100 ${s.borderOrange}`}>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-600">Total Expense</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  ${(overview?.totalExpense || 0).toFixed(2)}
                </p>
              </div>
              <div className={s.iconOrange}>
                <TrendingDown className={`w-5 h-5 ${s.textOrange}`} />
              </div>
            </div>
          </div>

          <div className={`bg-white p-5 rounded-2xl shadow-sm border border-gray-100 ${s.borderAmber}`}>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-600">Average Expense</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  ${(overview?.averageExpense || 0).toFixed(2)}
                </p>
              </div>
              <div className={s.iconAmber}>
                <BarChart2 className={`w-5 h-5 ${s.textAmber}`} />
              </div>
            </div>
          </div>

          <div className={`bg-white p-5 rounded-2xl shadow-sm border border-gray-100 ${s.borderYellow}`}>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-600">Transactions</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {overview?.numberOfTransactions || 0}
                </p>
              </div>
              <div className={s.iconYellow}>
                <Hash className={`w-5 h-5 ${s.textYellow}`} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {chartData.length > 0 && (
        <div className={s.chartContainer}>
          <div className={s.chartHeader}>
            <h2 className={s.chartTitle}>
              <ShoppingBag className="w-5 h-5 text-orange-600" />
              Expense by Category
            </h2>
          </div>
          <div className={s.chartHeight}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => `$${Number(value).toFixed(2)}`}
                  contentStyle={s.tooltipContent}
                />
                <Bar dataKey="amount" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className={s.transactionsContainer}>
        <div className={s.transactionsHeader}>
          <h2 className={s.transactionsTitle}>All Expenses</h2>
          <div className={s.filterContainer}>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={s.filterSelect}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button onClick={handleExport} className={s.exportButton}>
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-6">Loading...</p>
        ) : filteredExpenses.length === 0 ? (
          <div className={s.emptyState}>
            <div className={s.emptyStateIcon}>
              <ShoppingBag className="w-6 h-6 md:w-8 md:h-8 text-orange-500" />
            </div>
            <p className={s.emptyStateText}>No expense records found.</p>
            <p className={s.emptyStateSubtext}>
              Add your first expense to get started.
            </p>
          </div>
        ) : (
          <div className={s.transactionsList}>
            {filteredExpenses.map((expense) => (
              <TransactionItem
                key={expense._id}
                transaction={expense}
                type="expense"
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <AddTransactionModal
          type="expense"
          categories={CATEGORIES}
          onClose={() => setShowModal(false)}
          onSubmit={handleAdd}
        />
      )}
    </div>
  );
};

export default Expense;
