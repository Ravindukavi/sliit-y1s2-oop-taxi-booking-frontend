import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaReceipt, FaTrash, FaCreditCard, FaMoneyBillWave } from "react-icons/fa";

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/payments/history/${user.id}`);
      setPayments(response.data.sort((a, b) => b.id - a.id));
    } catch (error) {
      console.error("Error fetching payments", error);
    }
  };

  const handleVoidTransaction = async (paymentId) => {
    if (!window.confirm("Delete this invoice record from your history?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/payments/admin/${paymentId}/void`);
      setPayments(payments.filter(p => p.id !== paymentId));
    } catch (error) {
      alert("Failed to void transaction.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans pb-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Billing History</h1>
        
        <div className="space-y-4">
          {payments.map((payment) => (
            <div key={payment.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${payment.status === "REFUNDED" ? "bg-red-50 text-red-500" : "bg-[#faffeb] text-[#ccff00]"}`}>
                  {payment.paymentMethod === "CARD" ? <FaCreditCard className="text-gray-900" /> : <FaMoneyBillWave className="text-gray-900" />}
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Booking ID #{payment.bookingId}</p>
                  <h4 className="text-lg font-bold text-gray-900">Rs. {payment.baseAmount.toFixed(2)}</h4>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-md mt-1 inline-block ${payment.status === "REFUNDED" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                    {payment.status}
                  </span>
                </div>
              </div>
              <button onClick={() => handleVoidTransaction(payment.id)} className="text-gray-300 hover:text-red-500 transition p-2">
                <FaTrash />
              </button>
            </div>
          ))}
          {payments.length === 0 && <p className="text-gray-500 text-center py-10">No billing records found.</p>}
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;