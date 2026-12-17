import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaMapMarkerAlt, FaLocationArrow, FaClock, FaCalendarAlt, FaTimesCircle, FaPlus, FaCheckCircle, FaCarSide, FaTrash, FaMoneyBillWave, FaCreditCard, FaTimes, FaFlagCheckered } from "react-icons/fa";

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  
  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [paymentLoading, setPaymentLoading] = useState(false);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  useEffect(() => {
    if (!user || user.role !== "CUSTOMER") {
      navigate("/login");
      return;
    }
    fetchBookings();
  }, [user, navigate]);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/bookings/passenger/${user.id}`);
      const sortedBookings = response.data.sort((a, b) => b.id - a.id);
      setBookings(sortedBookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this ride?")) return;
    setProcessingId(bookingId);
    try {
      await axios.put(`http://localhost:8080/api/bookings/${bookingId}/status?status=CANCELLED`);
      setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: "CANCELLED" } : b));
    } catch (error) {
      alert("Failed to update booking status.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleSimulateCompletion = async (bookingId) => {
    setProcessingId(bookingId);
    try {
      await axios.put(`http://localhost:8080/api/bookings/${bookingId}/status?status=COMPLETED`);
      setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: "COMPLETED" } : b));
    } catch (error) {
      alert("Failed to simulate completion.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteRecord = async (bookingId) => {
    if (!window.confirm("Do you want to permanently delete this trip record from your history?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/bookings/${bookingId}`);
      setBookings(bookings.filter(b => b.id !== bookingId));
    } catch (error) {
      alert("Failed to delete booking record.");
    }
  };

  const openPaymentModal = (booking) => {
    setSelectedBooking(booking);
    setPaymentMethod("CASH");
    setIsPaymentModalOpen(true);
  };

  const handleProcessPayment = async () => {
    setPaymentLoading(true);
    const payload = {
      bookingId: selectedBooking.id,
      customerId: user.id,
      baseAmount: selectedBooking.estimatedFare, 
      paymentMethod: paymentMethod
    };

    try {
      await axios.post("http://localhost:8080/api/payments/record", payload);
      alert("Payment Successful! Invoice recorded.");
      setIsPaymentModalOpen(false);
      navigate("/payments/history"); 
    } catch (err) {
      alert("Failed to process payment.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "REQUESTED": return <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1"><FaClock /> Requested</span>;
      case "ACCEPTED": return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1"><FaCarSide /> Accepted</span>;
      case "COMPLETED": return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1"><FaCheckCircle /> Completed</span>;
      case "CANCELLED": return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1"><FaTimesCircle /> Cancelled</span>;
      default: return <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">{status}</span>;
    }
  };

  if (loading) return <div className="min-h-screen bg-[#fafafa] flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ccff00]"></div></div>;

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans pb-20 relative">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Rides</h1>
            <p className="text-gray-500 font-medium mt-1">View your past trips and active requests.</p>
          </div>
          <Link to="/bookings/request">
            <button className="bg-[#ccff00] hover:bg-[#bbf000] text-gray-900 font-bold py-3 px-6 rounded-xl shadow-sm transition flex items-center gap-2">
              <FaPlus /> Request a Ride
            </button>
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <p className="text-gray-500">No rides yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const isScheduled = !!booking.targetWindow;
              const displayDate = isScheduled ? booking.targetWindow : booking.orderTime;
              
              return (
                <div key={booking.id} className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col md:flex-row gap-6 hover:border-[#ccff00] transition-colors group relative">
                  
                  {(booking.status === "COMPLETED" || booking.status === "CANCELLED") && (
                    <button onClick={() => handleDeleteRecord(booking.id)} className="absolute top-6 right-6 text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition" title="Delete Record"><FaTrash /></button>
                  )}

                  <div className="flex-1 relative">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center shrink-0"><FaLocationArrow className="text-gray-500" size={12} /></div>
                      <div><p className="text-xs font-bold text-gray-400 uppercase">Pickup</p><h4 className="text-base font-bold text-gray-900">{booking.pickupLocation}</h4></div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-[#faffeb] text-[#ccff00] rounded-full flex items-center justify-center shrink-0"><FaMapMarkerAlt className="text-gray-900" size={12} /></div>
                      <div><p className="text-xs font-bold text-gray-400 uppercase">Dropoff</p><h4 className="text-base font-bold text-gray-900">{booking.dropoffLocation}</h4></div>
                    </div>
                  </div>

                  <div className="md:w-72 flex flex-col justify-between bg-gray-50 p-5 rounded-2xl border border-gray-100">
                    <div>
                      <div className="flex justify-between items-start mb-4 gap-2 pr-8">
                        {getStatusBadge(booking.status)}
                        <span className="block text-xl font-extrabold text-gray-900">Rs. {booking.estimatedFare?.toFixed(2)}</span>
                      </div>
                      
                      {/* NEW: Added Vehicle and Time display block */}
                      <div className="space-y-2 mb-6">
                        <p className="text-sm text-gray-600 flex items-center gap-2">
                          <FaCarSide className="text-gray-400" /> 
                          Vehicle: <span className="font-bold text-gray-900 uppercase">{booking.requestedVehicleType ? booking.requestedVehicleType.replace("_", " ") : "Standard"}</span>
                        </p>
                        <p className="text-sm text-gray-600 flex items-center gap-2">
                          {isScheduled ? <FaCalendarAlt className="text-gray-400" /> : <FaClock className="text-gray-400" />}
                          <span className="font-semibold text-gray-900">{new Date(displayDate).toLocaleString()}</span>
                        </p>
                      </div>
                    </div>

                    {/* --- ACTION BUTTONS --- */}
                    {(booking.status === "REQUESTED" || booking.status === "ACCEPTED") && (
                      <div className="flex flex-col gap-2 mt-auto">
                        <button 
                          onClick={() => handleSimulateCompletion(booking.id)} 
                          disabled={processingId === booking.id}
                          className="w-full bg-green-100 border border-green-200 hover:bg-green-200 text-green-700 text-sm font-bold py-2.5 rounded-xl transition flex justify-center items-center gap-2"
                        >
                          {processingId === booking.id ? "Updating..." : <><FaFlagCheckered /> Dropoff</>}
                        </button>
                        
                        <button 
                          onClick={() => handleCancelBooking(booking.id)} 
                          disabled={processingId === booking.id}
                          className="w-full bg-white border border-red-200 hover:bg-red-50 text-red-600 text-sm font-bold py-2.5 rounded-xl transition"
                        >
                          Cancel Ride
                        </button>
                      </div>
                    )}
                    
                    {/* PAY BUTTON FOR COMPLETED TRIPS */}
                    {booking.status === "COMPLETED" && (
                      <button onClick={() => openPaymentModal(booking)} className="w-full mt-auto bg-gray-900 hover:bg-gray-800 text-[#ccff00] text-sm font-bold py-3 rounded-xl transition shadow-md">
                        Pay Invoice Now
                      </button>
                    )}

                    {booking.status === "CANCELLED" && (
                       <div className="w-full mt-auto text-center text-xs font-bold text-gray-400 uppercase pt-3 border-t border-gray-200">Trip Cancelled</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* --- PAYMENT MODAL --- */}
      {isPaymentModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl relative animate-scale-up">
            <button onClick={() => setIsPaymentModalOpen(false)} className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 p-2"><FaTimes /></button>
            
            <h2 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">Checkout</h2>
            
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-6 space-y-3">
              <div className="flex justify-between text-sm text-gray-500 font-medium"><span>Trip Fare</span><span className="font-bold text-gray-900">Rs. {selectedBooking.estimatedFare.toFixed(2)}</span></div>
              {paymentMethod === "CARD" && (
                <div className="flex justify-between text-sm text-blue-600 bg-blue-50 p-2 rounded-lg font-medium"><span>Card Processing (2%)</span><span className="font-bold">Rs. {(selectedBooking.estimatedFare * 0.02).toFixed(2)}</span></div>
              )}
              <div className="border-t pt-3 flex justify-between items-center"><span className="font-bold text-gray-900">Total</span><span className="text-2xl font-extrabold text-gray-900">Rs. {(paymentMethod === "CARD" ? selectedBooking.estimatedFare * 1.02 : selectedBooking.estimatedFare).toFixed(2)}</span></div>
            </div>

            <div className="space-y-3 mb-8">
              <div onClick={() => setPaymentMethod("CASH")} className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-3 font-bold text-sm ${paymentMethod === "CASH" ? "border-[#ccff00] bg-[#faffeb] text-gray-900" : "border-gray-100 text-gray-500"}`}>
                <FaMoneyBillWave size={18} /> Pay with Cash
              </div>
              <div onClick={() => setPaymentMethod("CARD")} className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-3 font-bold text-sm ${paymentMethod === "CARD" ? "border-[#ccff00] bg-[#faffeb] text-gray-900" : "border-gray-100 text-gray-500"}`}>
                <FaCreditCard size={18} /> Pay with Card (2% Fee)
              </div>
            </div>

            <button onClick={handleProcessPayment} disabled={paymentLoading} className="w-full bg-[#ccff00] hover:bg-[#bbf000] text-gray-900 font-extrabold py-4 rounded-xl shadow-sm text-lg">
              {paymentLoading ? "Processing..." : "Confirm Payment"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingHistory;