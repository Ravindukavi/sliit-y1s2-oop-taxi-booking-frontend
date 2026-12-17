import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { 
  FaArrowLeft, 
  FaMapMarkerAlt, 
  FaLocationArrow, 
  FaClock, 
  FaCalendarAlt, 
  FaCar, 
  FaMotorcycle, 
  FaShuttleVan, 
  FaCarSide, 
  FaTimes, 
  FaCheckCircle, 
  FaTags 
} from "react-icons/fa";
import { MdOutlineMoped } from "react-icons/md";

const RequestRide = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState("");
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [isPeak, setIsPeak] = useState(false); // Links to Ashini's polymorphic rate selection
  const [isModalOpen, setIsModalOpen] = useState(false); // Controls premium confirmation window
  
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  const [formData, setFormData] = useState({
    pickupLocation: "",
    dropoffLocation: "",
    distanceKm: "", 
    type: "INSTANT",
    bookingTime: "",
    vehicleType: "SEDAN" 
  });

  useEffect(() => {
    if (!user || user.role !== "CUSTOMER") {
      navigate("/login");
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setEstimatedFare(null); 
  };

  const handleVehicleSelect = (type) => {
    setFormData({ ...formData, vehicleType: type });
    setEstimatedFare(null); 
  };

  const calculateFare = async () => {
    if (!formData.distanceKm) {
      setError("Please enter an estimated distance to calculate fare.");
      return;
    }
    setCalculating(true);
    setError("");
    
    try {
      // FIXED: Maps query keys exactly to Ashini's backend endpoint parameter variables
      const response = await axios.get(
        `http://localhost:8080/api/pricing/estimate?vehicleType=${formData.vehicleType}&distance=${formData.distanceKm}&isPeak=${isPeak}`
      );
      setEstimatedFare(response.data);
      setIsModalOpen(true); // Automatically slide open the confirmation modal card on successful calculation
    } catch (err) {
      setError("Could not calculate fare from rate configurations. Please verify backend state.");
    } finally {
      setCalculating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // FIXED: Maps attributes cleanly to match your backend BookingDto fields exactly
    const payload = {
      passengerId: user.id, 
      pickupLocation: formData.pickupLocation,
      dropoffLocation: formData.dropoffLocation,
      estimatedFare: estimatedFare,
      type: formData.type,
      scheduledTimeISO: formData.type === "SCHEDULED" ? new Date(formData.bookingTime).toISOString() : null,
      requestedVehicleType: formData.vehicleType
    };

    try {
      await axios.post("http://localhost:8080/api/bookings/request", payload);
      setIsModalOpen(false); // Close modal cleanly
      alert("Ride Request Dispatched to System Pipeline!");
      navigate("/bookings"); 
    } catch (err) {
      setError(err.response?.data?.message || "Failed to finalize system ride allocation.");
      setIsModalOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans pb-20 relative">
      
      {/* Main Form Content Canvas */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link to="/customer/dashboard" className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-50 transition shadow-sm shrink-0">
            <FaArrowLeft />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Request a Ride</h1>
            <p className="text-gray-500 font-medium mt-1">Tell us where you want to go.</p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        {error && <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl mb-6 text-sm font-medium text-center">{error}</div>}

        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
          
          {/* Section 1: Locations & Distance */}
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <div className="relative space-y-4">
              <div className="absolute left-6 top-10 bottom-10 w-0.5 bg-gray-200"></div>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center shrink-0 z-10 border-4 border-white">
                  <FaLocationArrow className="text-gray-900" size={14} />
                </div>
                <input type="text" name="pickupLocation" placeholder="Pickup Location" required value={formData.pickupLocation} onChange={handleChange} className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-[#ccff00] outline-none font-bold" />
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#ccff00] rounded-full flex items-center justify-center shrink-0 z-10 border-4 border-white shadow-sm">
                  <FaMapMarkerAlt className="text-gray-900" size={14} />
                </div>
                <input type="text" name="dropoffLocation" placeholder="Dropoff Location" required value={formData.dropoffLocation} onChange={handleChange} className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-[#ccff00] outline-none font-bold" />
              </div>
            </div>

            <div className="mt-6 md:pl-16 grid grid-cols-1 md:grid-cols-2 gap-4">
               <input type="number" name="distanceKm" step="0.1" placeholder="Estimated Distance (km)" required value={formData.distanceKm} onChange={handleChange} className="w-full p-4 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#ccff00] outline-none font-medium" />
               
               {/* Ashini's Surcharge Toggle Checkbox */}
               <label className="flex items-center gap-3 px-4 bg-gray-50 border border-gray-100 rounded-xl cursor-pointer text-xs font-bold text-gray-700 select-none hover:border-gray-300 transition">
                  <input type="checkbox" className="rounded text-[#ccff00] focus:ring-[#ccff00] w-4 h-4" checked={isPeak} onChange={(e) => { setIsPeak(e.target.checked); setEstimatedFare(null); }} />
                  Apply Peak-Hour Surcharge (1.5x)
               </label>
            </div>
          </div>

          {/* Section 2: Vehicle Selection */}
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
             <label className="block text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 ml-1">Select Vehicle Class</label>
             <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
               
               <div onClick={() => handleVehicleSelect("BIKE")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.vehicleType === "BIKE" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 bg-white hover:border-gray-200"}`}>
                 <FaMotorcycle size={28} className={formData.vehicleType === "BIKE" ? "text-gray-900" : "text-gray-400"} />
                 <span className="text-xs font-bold">Bike</span>
               </div>
               
               <div onClick={() => handleVehicleSelect("THREE_WHEELER")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.vehicleType === "THREE_WHEELER" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 bg-white hover:border-gray-200"}`}>
                 <MdOutlineMoped size={32} className={formData.vehicleType === "THREE_WHEELER" ? "text-gray-900" : "text-gray-400"} />
                 <span className="text-xs font-bold text-center">Tuk-Tuk</span>
               </div>

               <div onClick={() => handleVehicleSelect("MINI_CAR")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.vehicleType === "MINI_CAR" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 bg-white hover:border-gray-200"}`}>
                 <FaCarSide size={28} className={formData.vehicleType === "MINI_CAR" ? "text-gray-900" : "text-gray-400"} />
                 <span className="text-xs font-bold text-center">Mini Car</span>
               </div>

               <div onClick={() => handleVehicleSelect("SEDAN")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.vehicleType === "SEDAN" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 bg-white hover:border-gray-200"}`}>
                 <FaCar size={28} className={formData.vehicleType === "SEDAN" ? "text-gray-900" : "text-gray-400"} />
                 <span className="text-xs font-bold">Sedan</span>
               </div>
               
               <div onClick={() => handleVehicleSelect("VAN")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.vehicleType === "VAN" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 bg-white hover:border-gray-200"}`}>
                 <FaShuttleVan size={28} className={formData.vehicleType === "VAN" ? "text-gray-900" : "text-gray-400"} />
                 <span className="text-xs font-bold">Van</span>
               </div>
               
             </div>
          </div>

          {/* Section 3: Booking Type */}
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <label className="block text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 ml-1">Scheduling Protocol</label>
            <div className="bg-gray-50 p-1 rounded-full flex border border-gray-200 mb-6">
              <button type="button" onClick={() => setFormData({ ...formData, type: "INSTANT" })} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold transition-all ${formData.type === "INSTANT" ? "bg-gray-900 text-[#ccff00] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                <FaClock size={14} /> Ride Now
              </button>
              <button type="button" onClick={() => setFormData({ ...formData, type: "SCHEDULED" })} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold transition-all ${formData.type === "SCHEDULED" ? "bg-gray-900 text-[#ccff00] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                <FaCalendarAlt size={14} /> Schedule Later
              </button>
            </div>
            {formData.type === "SCHEDULED" && (
              <div className="animate-fade-in">
                <input type="datetime-local" name="bookingTime" required value={formData.bookingTime} onChange={handleChange} className="w-full p-4 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#ccff00] outline-none font-bold" />
              </div>
            )}
          </div>

          {/* Trigger Request button processing loop */}
          <button type="button" onClick={calculateFare} disabled={calculating} className="w-full bg-gray-900 hover:bg-gray-800 text-[#ccff00] font-extrabold py-4 rounded-xl transition shadow-md text-lg tracking-wide">
            {calculating ? "Evaluating Pricing Models..." : "Review Fare & Request"}
          </button>

        </form>
      </div>

      {/* --- PREMIUM CHECKOUT MODAL WINDOW --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md p-6 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 relative animate-scale-up">
            
            <button onClick={() => setIsModalOpen(false)} className="absolute top-5 right-5 w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-900 transition">
              <FaTimes size={12} />
            </button>

            <div className="text-center mt-2 mb-6">
              <div className="w-12 h-12 bg-[#faffeb] rounded-2xl border border-[#ccff00] flex items-center justify-center mx-auto mb-3">
                <FaTags className="text-gray-900" size={18} />
              </div>
              <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Confirm Your Trip</h3>
              <p className="text-xs text-gray-400 font-medium mt-1">Review finalized matrix fare logs below</p>
            </div>

            {/* Matrix Breakdown Fields */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3 mb-6 text-sm">
              <div className="flex justify-between font-medium text-gray-500">
                <span>Route Distance</span>
                <span className="font-bold text-gray-900">{formData.distanceKm} KM</span>
              </div>
              <div className="flex justify-between font-medium text-gray-500">
                <span>Fleet Category</span>
                <span className="font-bold text-gray-900 uppercase tracking-wider text-xs">{formData.vehicleType.replace("_", " ")}</span>
              </div>
              <div className="flex justify-between font-medium text-gray-500">
                <span>Pricing Logic</span>
                <span className={`font-bold text-xs px-2 py-0.5 rounded-full ${isPeak ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>
                  {isPeak ? "Peak Surcharge (1.5x)" : "Standard Base"}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                <span className="font-bold text-gray-900">Estimated Total</span>
                <span className="text-2xl font-extrabold text-gray-900">Rs. {estimatedFare?.toFixed(2)}</span>
              </div>
            </div>

            {/* Double action layout rows */}
            <div className="flex flex-col gap-2">
              <button onClick={handleSubmit} disabled={loading} className="w-full bg-[#ccff00] text-gray-900 font-extrabold py-3.5 rounded-xl hover:bg-[#bbf000] transition shadow-sm text-base flex items-center justify-center gap-2">
                {loading ? "Processing Allocation..." : "Confirm Booking"}
              </button>
              <button type="button" onClick={() => setIsModalOpen(false)} className="w-full bg-gray-100 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-200 transition text-sm">
                Cancel & Modify
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default RequestRide;