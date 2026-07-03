import { useState } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { transactionItemStyles as s } from "../assets/dummyStyles";
import { colorClasses, CATEGORY_ICONS, CATEGORY_ICONS_Inc } from "../assets/color";

const TransactionItem = ({ transaction, type, onDelete, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [description, setDescription] = useState(transaction.description);
  const [amount, setAmount] = useState(transaction.amount);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const classes = colorClasses[type];
  const icons = type === "income" ? CATEGORY_ICONS_Inc : CATEGORY_ICONS;
  const icon = icons[transaction.category] || icons.Other;

  const formattedDate = new Date(transaction.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const validate = () => {
    const errs = {};
    if (!description.trim()) errs.description = "Required";
    if (!amount || Number(amount) <= 0) errs.amount = "Invalid amount";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onUpdate(transaction._id, {
        description: description.trim(),
        amount: Number(amount),
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDescription(transaction.description);
    setAmount(transaction.amount);
    setErrors({});
    setIsEditing(false);
  };

  return (
    <div className={s.container(isEditing, classes)}>
      <div className={s.mainContainer}>
        <div className={s.iconContainer("p-2 rounded-lg", classes)}>{icon}</div>
        <div className={s.contentContainer}>
          {isEditing ? (
            <>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={s.input(!!errors.description, classes)}
              />
              {errors.description && (
                <p className={s.errorText}>{errors.description}</p>
              )}
            </>
          ) : (
            <>
              <p className={s.description}>{transaction.description}</p>
              <p className={s.details}>
                {transaction.category} • {formattedDate}
              </p>
            </>
          )}
        </div>
      </div>

      <div className={s.actionsContainer}>
        <div className={s.amountContainer}>
          {isEditing ? (
            <>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={s.amountInput(!!errors.amount, classes)}
              />
            </>
          ) : (
            <span className={s.amountText("font-bold", classes)}>
              {type === "income" ? "+" : "-"}${Number(transaction.amount).toFixed(2)}
            </span>
          )}
        </div>

        <div className={s.buttonsContainer}>
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className={s.saveButton(classes)}
                title="Save"
              >
                <Check className="w-4 h-4" />
              </button>
              <button onClick={handleCancel} className={s.cancelButton} title="Cancel">
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className={s.editButton(classes)}
                title="Edit"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(transaction._id)}
                className={s.deleteButton(classes)}
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionItem;
