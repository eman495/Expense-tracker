import { useState } from "react";
import { X } from "lucide-react";
import { modalStyles as s } from "../assets/dummyStyles";

const AddTransactionModal = ({ type, categories, onClose, onSubmit }) => {
  const color = type === "income" ? "teal" : "orange";
  const colorSet = s.colorClasses[color];

  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: categories[0],
    date: new Date().toISOString().split("T")[0],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const errs = {};
    if (!form.description.trim()) errs.description = "Description is required.";
    if (!form.amount || Number(form.amount) <= 0) errs.amount = "Enter a valid amount.";
    if (!form.date) errs.date = "Date is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={s.overlay} onClick={onClose}>
      <div className={s.modalContainer} onClick={(e) => e.stopPropagation()}>
        <div className={s.modalHeader}>
          <h2 className={s.modalTitle}>
            Add {type === "income" ? "Income" : "Expense"}
          </h2>
          <button onClick={onClose} className={s.closeButton}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={s.form}>
          <div>
            <label className={s.label}>Description</label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="e.g. Grocery shopping"
              className={s.input(colorSet.ring)}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          <div>
            <label className={s.label}>Amount</label>
            <input
              type="number"
              step="0.01"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              className={s.input(colorSet.ring)}
            />
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
            )}
          </div>

          <div>
            <label className={s.label}>Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className={s.input(colorSet.ring)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={s.label}>Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className={s.input(colorSet.ring)}
            />
            {errors.date && (
              <p className="mt-1 text-sm text-red-600">{errors.date}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={s.submitButton(colorSet.button)}
          >
            {submitting ? "Saving..." : `Add ${type === "income" ? "Income" : "Expense"}`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddTransactionModal;
