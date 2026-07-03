import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  TrendingUp,
  Hash,
  BarChart2,
  Download,
  Wallet,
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
import { incomeStyles as s, dashboardStyles } from "../assets/dummyStyles";
import AddTransactionModal from "../components/AddTransactionModal";
import TransactionItem from "../components/TransactionItem";
import api from "../utils/api";

const CATEGORIES = ["Salary", "Freelance", "Investment", "Gift", "Other"];
const RANGES = ["daily", "weekly", "monthly", "yearly"];

const Income = () => {
  const [incomes, setIncomes] = useState([]);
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
        api.get("/income/get"),
        api.get(`/income/overview?range=${range}`),
      ]);
      setIncomes(listRes.data);
      setOverview(overviewRes.data.date); // backend typo: 'date' holds overview data
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load income data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const handleAdd = async (form) => {
    await api.post("/income/add", form);
    fetchAll();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this income entry?")) return;
    await api.delete(`/income/delete/${id}`);
    setIncomes((prev) => prev.filter((i) => i._id !== id));
  };

  const handleUpdate = async (id, updates) => {
    await api.put(`/income/update/${id}`, updates);
    setIncomes((prev) =>
      prev.map((i) => (i._id === id ? { ...i, ...updates } : i))
    );
  };

  const handleExport = async () => {
    const res = await api.get("/income/downloadexcel", { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "income_details.xlsx");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const filteredIncomes = useMemo(() => {
    if (filterCategory === "All") return incomes;
    return incomes.filter((i) => i.category === filterCategory);
  }, [incomes, filterCategory]);

  const chartData = useMemo(() => {
    const byCategory = {};
    incomes.forEach((i) => {
      byCategory[i.category] = (byCategory[i.category] || 0) + Number(i.amount);
    });
    return Object.entries(byCategory).map(([category, amount]) => ({
      category,
      amount,
    }));
  }, [incomes]);

  return (
    <div className={s.wrapper}>
      <div className={s.headerContainer}>
        <div className={s.header}>
          <div>
            <h1 className={s.headerTitle}>Income</h1>
            <p className={s.headerSubtitle}>Track and manage your income sources</p>
          </div>
          <button onClick={() => setShowModal(true)} className={s.addButton}>
            <Plus className="w-4 h-4" />
            Add Income
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <div className={s.timeFrameContainer}>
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

        <div className={s.summaryGrid}>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-600">Total Income</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  ${(overview?.totalIncome || 0).toFixed(2)}
                </p>
              </div>
              <div className={s.iconGreen}>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-600">Average Income</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  ${(overview?.averageIncome || 0).toFixed(2)}
                </p>
              </div>
              <div className={s.iconBlue}>
                <BarChart2 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-600">Transactions</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {overview?.numberOfTransactions || 0}
                </p>
              </div>
              <div className={s.iconPurple}>
                <Hash className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {chartData.length > 0 && (
        <div className={s.chartContainer}>
          <div className={s.chartHeaderContainer}>
            <h2 className={s.chartTitle}>
              <Wallet className="w-5 h-5 text-green-600" />
              Income by Category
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
                <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className={s.listContainer}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5">
          <h2 className={s.sectionTitle}>All Income</h2>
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
        ) : filteredIncomes.length === 0 ? (
          <div className={s.emptyStateContainer}>
            <div className={s.emptyStateIcon}>
              <Wallet className="w-6 h-6 md:w-8 md:h-8 text-green-500" />
            </div>
            <p className={s.emptyStateText}>No income records found.</p>
            <p className={s.emptyStateSubtext}>
              Add your first income entry to get started.
            </p>
            <button onClick={() => setShowModal(true)} className={s.emptyStateButton}>
              <Plus className="w-4 h-4" />
              Add Income
            </button>
          </div>
        ) : (
          <div className={s.transactionList}>
            {filteredIncomes.map((income) => (
              <TransactionItem
                key={income._id}
                transaction={income}
                type="income"
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <AddTransactionModal
          type="income"
          categories={CATEGORIES}
          onClose={() => setShowModal(false)}
          onSubmit={handleAdd}
        />
      )}
    </div>
  );
};

export default Income;
