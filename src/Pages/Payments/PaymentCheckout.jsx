import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaMoneyBillWave, FaCreditCard, FaReceipt, FaArrowRight } from "react-icons/fa";

const PaymentCheckout = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH"); // "CASH" or "CARD"
  
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  // Mocked base fare representation for checkout summary simulation
  const baseFare = 750.00; 
  const cardSurcharge = baseFare * 0.02;
  const finalTotal = paymentMethod === "CARD" ? baseFare + cardSurcharge : baseFare;

  const handleCheckout = async () => {
    setLoading(true);
    setError("");

    const payload = {
      bookingId: 1, // Linked dynamically or hardcoded safely for demo simulation
      customerId: user?.id || 1,
      baseAmount: baseFare, // We pass baseAmount, and backend computes the polymorphic final amount
      paymentMethod: paymentMethod
    };

    try {
      await axios.post("http://localhost:8080/api/payments/record", payload);
      alert("Payment Complete! Digital Invoice Dispatched.");
      navigate("/customer/dashboard");
    } catch (err) {
      setError("Failed to log transaction records securely.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans flex items-center justify-center">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
        
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-[#faffeb] text-[#ccff00] rounded-2xl flex items-center justify-center mx-auto mb-3 border border-gray-100">
            <FaReceipt className="text-gray-900" size={20} />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Trip Payment</h1>
          <p className="text-gray-500 font-medium mt-1">Review trip invoice and select payment mode.</p>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl mb-6 text-sm font-medium text-center">{error}</div>}

        {/* Invoice Summary Board */}
        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-3 mb-6">
          <div className="flex justify-between items-center text-sm font-medium text-gray-500">
            <span>Standard Trip Fare</span>
            <span className="font-bold text-gray-900">Rs. {baseFare.toFixed(2)}</span>
          </div>
          {paymentMethod === "CARD" && (
            <div className="flex justify-between items-center text-sm font-medium text-blue-600 bg-blue-50/50 p-2 rounded-xl border border-blue-100/50 animate-fade-in">
              <span>Card Processing Fee (2%)</span>
              <span className="font-bold">Rs. {cardSurcharge.toFixed(2)}</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
            <span className="text-sm font-bold text-gray-900">Total Payable</span>
            <span className="text-2xl font-extrabold text-gray-900">Rs. {finalTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Selection Toggles */}
        <div className="space-y-3 mb-8">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Payment Method</label>
          
          <div onClick={() => setPaymentMethod("CASH")} className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center justify-between transition-all ${paymentMethod === "CASH" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 hover:border-gray-300"}`}>
            <div className="flex items-center gap-3">
              <FaMoneyBillWave className={paymentMethod === "CASH" ? "text-gray-900" : "text-gray-400"} />
              <span className="text-sm font-bold text-gray-900">Pay with Cash</span>
            </div>
            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMethod === "CASH" ? "border-gray-900" : "border-gray-300"}`}>
              {paymentMethod === "CASH" && <div className="w-2 h-2 bg-gray-900 rounded-full"></div>}
            </div>
          </div>

          <div onClick={() => setPaymentMethod("CARD")} className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center justify-between transition-all ${paymentMethod === "CARD" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 hover:border-gray-300"}`}>
            <div className="flex items-center gap-3">
              <FaCreditCard className={paymentMethod === "CARD" ? "text-gray-900" : "text-gray-400"} />
              <span className="text-sm font-bold text-gray-900">Credit / Debit Card</span>
            </div>
            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMethod === "CARD" ? "border-gray-900" : "border-gray-300"}`}>
              {paymentMethod === "CARD" && <div className="w-2 h-2 bg-gray-900 rounded-full"></div>}
            </div>
          </div>
        </div>

        {/* Checkout Button */}
        <button onClick={handleCheckout} disabled={loading} className="w-full bg-gray-900 hover:bg-gray-800 text-[#ccff00] font-bold py-4 rounded-xl transition duration-200 shadow-sm text-base flex items-center justify-center gap-2">
          {loading ? "Processing Invoice..." : "Complete Settlement"} <FaArrowRight size={14} />
        </button>

      </div>
    </div>
  );
};

export default PaymentCheckout;