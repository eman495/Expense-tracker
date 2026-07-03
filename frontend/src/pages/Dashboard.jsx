import { useEffect, useState } from "react";
import {
  Wallet,
  ArrowDownCircle,
  PiggyBank,
  RefreshCw,
  Receipt,
  PieChart as PieChartIcon,
  Tag,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { styles, dashboardStyles } from "../assets/dummyStyles";
import { CATEGORY_ICONS, COLORS } from "../assets/color";
import api from "../utils/api";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const { data: res } = await api.get("/dashboard");
      if (res.success) setData(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 text-teal-500 animate-spin" />
      </div>
    );
  }

  const monthlyIncome = data?.monthlyIncome || 0;
  const monthlyExpense = data?.monthlyExpense || 0;
  const savings = data?.savings || 0;
  const savingsRate = data?.savingsRate || 0;
  const recentTransactions = data?.recentTransactions || [];
  const expenseDistribution = data?.expenseDistribution || [];

  return (
    <div className={dashboardStyles.container}>
      {/* Header */}
      <div className={dashboardStyles.headerContainer}>
        <div className={dashboardStyles.headerContent}>
          <div>
            <h1 className={dashboardStyles.headerTitle}>Dashboard</h1>
            <p className={dashboardStyles.headerSubtitle}>
              Here's your financial overview for this month
            </p>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-2">
            {error}
          </p>
        )}

        {/* Summary Cards */}
        <div className={styles.statCards.grid}>
          <div className={styles.statCards.card}>
            <div className={styles.statCards.cardHeader}>
              <div>
                <p className={styles.statCards.cardTitle}>Monthly Income</p>
                <p className={styles.statCards.cardValue}>
                  ${monthlyIncome.toFixed(2)}
                </p>
              </div>
              <div className={dashboardStyles.walletIconContainer}>
                <Wallet className="w-5 h-5 text-teal-600" />
              </div>
            </div>
          </div>

          <div className={styles.statCards.card}>
            <div className={styles.statCards.cardHeader}>
              <div>
                <p className={styles.statCards.cardTitle}>Monthly Expense</p>
                <p className={styles.statCards.cardValue}>
                  ${monthlyExpense.toFixed(2)}
                </p>
              </div>
              <div className={dashboardStyles.arrowDownIconContainer}>
                <ArrowDownCircle className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>

          <div className={styles.statCards.card}>
            <div className={styles.statCards.cardHeader}>
              <div>
                <p className={styles.statCards.cardTitle}>Savings</p>
                <p className={styles.statCards.cardValue}>${savings.toFixed(2)}</p>
              </div>
              <div className={dashboardStyles.piggyBankIconContainer}>
                <PiggyBank className="w-5 h-5 text-cyan-600" />
              </div>
            </div>
            <p className={styles.statCards.cardFooter}>
              Savings rate: {savingsRate}%
            </p>
          </div>
        </div>
      </div>

      <div className={styles.grid.main}>
        {/* Left column: recent transactions */}
        <div className={styles.grid.leftColumn}>
          <div className={styles.cards.base}>
            <div className={styles.transactions.cardHeader}>
              <h2 className={styles.transactions.cardTitle}>
                <Receipt className="w-5 h-5 text-teal-600" />
                Recent Transactions
              </h2>
              <button
                onClick={fetchDashboard}
                className={styles.transactions.refreshButton}
              >
                <RefreshCw className={styles.transactions.refreshIcon(loading)} />
              </button>
            </div>

            {recentTransactions.length === 0 ? (
              <div className={styles.transactions.emptyState}>
                <div className={styles.transactions.emptyIconContainer}>
                  <Receipt className={styles.transactions.emptyIcon} />
                </div>
                <p className={styles.transactions.emptyText}>
                  No transactions yet this month.
                </p>
              </div>
            ) : (
              <div className={styles.transactions.listContainer}>
                {recentTransactions.map((t) => (
                  <div key={t._id} className={styles.transactions.transactionItem}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`${dashboardStyles.iconContainer(
                          styles.colors.transaction.bg(t.type)
                        )}`}
                      >
                        {CATEGORY_ICONS[t.category] || CATEGORY_ICONS.Other}
                      </div>
                      <div className={styles.transactions.details}>
                        <p className={styles.transactions.description}>
                          {t.description}
                        </p>
                        <p className={styles.transactions.meta}>
                          {t.category} •{" "}
                          {new Date(t.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <span className={styles.transactions.amount(t.type)}>
                      {t.type === "income" ? "+" : "-"}$
                      {Number(t.amount).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: spend by category */}
        <div className={styles.grid.rightColumn}>
          <div className={styles.cards.base}>
            <h2 className={styles.categories.title}>
              <PieChartIcon className={styles.categories.titleIcon} />
              Spending by Category
            </h2>

            {expenseDistribution.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm">
                  No expenses recorded this month.
                </p>
              </div>
            ) : (
              <>
                <div className="h-64 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseDistribution}
                        dataKey="amount"
                        nameKey="category"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={2}
                      >
                        {expenseDistribution.map((entry, index) => (
                          <Cell
                            key={entry.category}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => `$${Number(value).toFixed(2)}`}
                        contentStyle={dashboardStyles.tooltipContent}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className={styles.categories.list}>
                  {expenseDistribution.map((entry, index) => (
                    <div key={entry.category} className={styles.categories.categoryItem}>
                      <div className="flex items-center gap-2">
                        <div
                          className={styles.categories.categoryIconContainer}
                          style={{ color: COLORS[index % COLORS.length] }}
                        >
                          <Tag className="w-4 h-4" />
                        </div>
                        <span className={styles.categories.categoryName}>
                          {entry.category}
                        </span>
                      </div>
                      <span className={styles.categories.categoryAmount}>
                        ${Number(entry.amount).toFixed(2)} ({entry.percent}%)
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className={styles.categories.summaryContainer}>
              <div className={styles.categories.summaryGrid}>
                <div className={styles.categories.summaryIncomeCard}>
                  <p className={styles.categories.summaryTitle}>Income</p>
                  <p className={styles.categories.summaryValue}>
                    ${monthlyIncome.toFixed(2)}
                  </p>
                </div>
                <div className={styles.categories.summaryExpenseCard}>
                  <p className={styles.categories.summaryTitle}>Expense</p>
                  <p className={styles.categories.summaryValue}>
                    ${monthlyExpense.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
