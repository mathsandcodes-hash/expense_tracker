import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({});
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "",
    date: ""
  });

  // --- BACKEND API CALLS (Using Axios now!) ---
  const fetchExpenses = async () => {
    try {
      const res = await axios.get("http://localhost:8081/api/expenses");
      setExpenses(res.data);
    } catch (err) {
      console.error("Backend connection failed", err);
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await axios.get("http://localhost:8081/api/expenses/summary");
      setSummary(res.data);
    } catch (err) {
      console.error("Summary fetch failed", err);
    }
  };

  useEffect(() => {
    fetchExpenses();
    fetchSummary();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8081/api/expenses", form);
      setForm({ title: "", amount: "", category: "", date: "" }); // Reset form
      fetchExpenses();
      fetchSummary();
    } catch (err) {
      console.error("Failed to add expense", err);
    }
  };

  const deleteExpense = async (id) => {
    try {
      await axios.delete(`http://localhost:8081/api/expenses/${id}`);
      fetchExpenses();
      fetchSummary();
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  // --- CHART DATA PROCESSING ---
  const categoryMap = {};
  expenses.forEach((e) => {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + Number(e.amount);
  });

  const chartData = {
    labels: Object.keys(categoryMap),
    datasets: [{
      data: Object.values(categoryMap),
      backgroundColor: ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  // --- MODERN TAILWIND UI ---
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-6 md:p-10">
      
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
          <span className="text-4xl">💰</span> ExpenseFlow
        </h1>
        <p className="text-slate-500 mt-2">Manage your finances like a pro.</p>
      </header>

      {/* Main Grid Dashboard */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN (Form & Insights) */}
        <div className="col-span-1 lg:col-span-4 space-y-8">
          
          {/* AI Insights Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span>🤖</span> AI Insights
            </h3>
            <div className="space-y-4">
              <div className="bg-indigo-50 p-4 rounded-xl">
                <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wider">Total Spent</p>
                <p className="text-3xl font-black text-indigo-900 mt-1">₹{summary.total || 0}</p>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-500 font-medium">Top Category</span>
                <span className="bg-white px-3 py-1 rounded-lg text-sm font-bold text-slate-700 shadow-sm border border-slate-100">
                  {summary.topCategory || "N/A"}
                </span>
              </div>
            </div>
          </div>

          {/* Add Expense Form Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">➕ New Transaction</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" placeholder="What did you buy?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                <input required type="date" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              
              <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" placeholder="Category (e.g., Food, Travel)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors shadow-md hover:shadow-lg">
                Save Expense
              </button>
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN (Chart & List) */}
        <div className="col-span-1 lg:col-span-8 space-y-8">
          
          {/* Analytics Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="w-full md:w-1/2">
              <h3 className="text-xl font-bold text-slate-800 mb-2">Spending Analytics</h3>
              <p className="text-slate-500 text-sm mb-6">A visual breakdown of where your money is going this month.</p>
              {expenses.length === 0 && <p className="text-amber-500 bg-amber-50 p-3 rounded-lg text-sm font-medium">Add some expenses to see your chart!</p>}
            </div>
            <div className="w-full md:w-1/2 max-w-[250px]">
              {expenses.length > 0 && <Pie data={chartData} />}
            </div>
          </div>

          {/* Recent Expenses List */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Recent Transactions</h3>
            
            {expenses.length === 0 ? (
              <div className="text-center py-10 text-slate-400">No transactions found.</div>
            ) : (
              <div className="space-y-3">
                {expenses.map((e) => (
                  <div key={e.id} className="flex justify-between items-center p-4 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100 group">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 text-lg">{e.title}</span>
                      <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md w-max mt-1">{e.category} • {e.date}</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className="font-black text-slate-700 text-lg">₹{e.amount}</span>
                      <button onClick={() => deleteExpense(e.id)} className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100" title="Delete">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;