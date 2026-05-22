import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaUndo } from "react-icons/fa";

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetchAllPayments();
  }, []);

  const fetchAllPayments = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/payments/admin/all");
      setPayments(response.data.sort((a, b) => b.id - a.id));
    } catch (error) {
      console.error("Error fetching system ledgers", error);
    }
  };

  const handleRefund = async (paymentId) => {
    if (!window.confirm("Issue a full refund for this transaction?")) return;
    try {
      await axios.put(`http://localhost:8080/api/payments/admin/${paymentId}/refund`);
      setPayments(payments.map(p => p.id === paymentId ? { ...p, status: "REFUNDED" } : p));
    } catch (error) {
      alert("Refund processing failed.");
    }
  };

  return (
    <div className="p-8">
      <h2 className="text-3xl font-extrabold text-gray-900 mb-6">System Revenue Ledgers</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="p-4 font-bold">Transaction ID</th>
              <th className="p-4 font-bold">Method</th>
              <th className="p-4 font-bold">Amount</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(payment => (
              <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">#{payment.id} (Booking {payment.bookingId})</td>
                <td className="p-4 font-bold text-xs">{payment.paymentMethod}</td>
                <td className="p-4 font-extrabold text-gray-900">Rs. {payment.baseAmount.toFixed(2)}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${payment.status === "REFUNDED" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                    {payment.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  {payment.status === "PAID" && (
                    <button onClick={() => handleRefund(payment.id)} className="bg-gray-900 hover:bg-gray-800 text-[#ccff00] px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ml-auto">
                      <FaUndo /> Process Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPayments;