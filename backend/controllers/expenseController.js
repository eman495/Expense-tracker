import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dataFilter.js";
import XLSX from 'xlsx';

// ADD EXPENSE 
export async function addExpense(req, res) {
    const userId = req.user._id;
    const { description, amount, category, date } = req.body;
    try {
        if (!description || !amount || !category || !date) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        const newExpense = new expenseModel({   // ✅ added 'new'
            userId,
            description,
            amount,
            category,
            date: new Date(date)
        });

        await newExpense.save();
        res.json({
            success: true,
            message: "Expense added successfully!."
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({                  // ✅ fixed 'Response' → 'res'
            success: false,
            message: "Server Error"
        });
    }
}

// TO GET ALL EXPENSE 
export async function getAllExpense(req, res) {
    const userId = req.user._id;
    try {
        const expense = await expenseModel.find({ userId }).sort({ date: -1 });
        res.json(expense);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({                  // ✅ fixed 'Response' → 'res'
            success: false,
            message: "Server Error"
        });
    }
}

// TO UPDATE EXPENSE 
export async function updateExpense(req, res) {
    const { id } = req.params;
    const userId = req.user._id;
    const { description, amount } = req.body;
    try {
        const updatedExpense = await expenseModel.findOneAndUpdate(
            { _id: id, userId },
            { description, amount },
            { new: true }
        );
        if (!updatedExpense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }
        res.json({
            success: true,
            message: "Expense updated successfully",
            data: updatedExpense                // ✅ fixed typo 'date' → 'data'
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({                  // ✅ fixed 'Response' → 'res'
            success: false,
            message: "Server Error"
        });
    }
}

// TO DELETE EXPENSE 
export async function deleteExpense(req, res) {
    const userId = req.user._id;
    try {
        const expense = await expenseModel.findOneAndDelete({ _id: req.params.id, userId });
        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }
        return res.json({
            success: true,
            message: "Expense deleted successfully!"
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({                  // ✅ fixed 'Response' → 'res'
            success: false,
            message: "Server Error"
        });
    }
}

// TO DOWNLOAD EXCEL FOR EXPENSE
export async function downloadExpenseExcel(req, res) {
    const userId = req.user._id;
    try {
        const expense = await expenseModel.find({ userId }).sort({ date: -1 });
        const plainData = expense.map((exp) => ({
            Description: exp.description,
            Amount: exp.amount,
            Category: exp.category,
            Date: new Date(exp.date).toLocaleDateString(),
        }));
        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "expenseModel");
        const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=expense_details.xlsx"
        );
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.send(buffer);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({                  // ✅ fixed 'Response' → 'res'
            success: false,
            message: "Server Error"
        });
    }
}

// TO GET EXPENSE OVERVIEW
export async function getExpenseOverview(req, res) {
    try {
        const userId = req.user._id;
        const { range = "monthly" } = req.query;
        const { start, end } = getDateRange(range);

        const expense = await expenseModel.find({
            userId,
            date: { $gte: start, $lte: end },
        }).sort({ date: -1 });

        const totalExpense = expense.reduce((acc, cur) => acc + cur.amount, 0);
        const averageExpense = expense.length > 0 ? totalExpense / expense.length : 0;
        const numberOfTransactions = expense.length;
        const recentTransactions = expense.slice(0, 5);

        res.json({
            success: true,
            data: {                             // ✅ fixed typo 'date' → 'data'
                totalExpense,
                averageExpense,
                numberOfTransactions,
                recentTransactions,
                range
            }
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({                  // ✅ fixed 'Response' → 'res'
            success: false,
            message: "Server Error"
        });
    }
}