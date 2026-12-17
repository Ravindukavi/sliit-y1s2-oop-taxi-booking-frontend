import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FaCar, FaMotorcycle, FaShuttleVan, FaArrowLeft, FaCheck } from "react-icons/fa";
import { MdOutlineMoped } from "react-icons/md"; // For Tuk-Tuk

const AddVehicleForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // 1. Fetch the logged-in driver's ID automatically
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  // 2. The Form Data matches Janith's VehicleDto.java fields exactly!
  const [formData, setFormData] = useState({
    driverId: user?.id || null,
    licensePlate: "",
    brand: "",
    model: "",
    type: "SEDAN" // FIXED: Updated from vehicleType to type to align with backend DTO
  });

  // Security check: Redirect if not a driver
  useEffect(() => {
    if (!user || user.role !== "DRIVER") {
      navigate("/login");
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleVehicleTypeSelect = (selectedType) => {
    setFormData({ ...formData, type: selectedType });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // HITTING JANITH'S UPDATED API ENDPOINT WITH EXACT DTO MATCH
      await axios.post("http://localhost:8080/api/vehicles/add", formData);
      alert("Vehicle Registered Successfully!");
      navigate("/vehicles"); 
    } catch (err) {
      setError(err.response?.data || "Failed to register vehicle. Please check your profile status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans pb-20">
        {/* Header Section */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/driver/dashboard" className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition shadow-sm">
            <FaArrowLeft />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Register Vehicle</h1>
            <p className="text-gray-500 font-medium mt-1">Add a new vehicle to your Dash Drive fleet.</p>
          </div>
        </div>
      <div className="max-w-3xl mx-auto">
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl mb-6 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 md:p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          
          {/* STEP 1: Select Vehicle Type (Beautiful Visual Toggle) */}
          <div>
            <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">1. Select Vehicle Category</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              
              {/* Type: BIKE */}
              <div onClick={() => handleVehicleTypeSelect("BIKE")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.type === "BIKE" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 hover:border-gray-300 bg-white"}`}>
                <FaMotorcycle size={28} className={formData.type === "BIKE" ? "text-gray-900" : "text-gray-400"} />
                <span className={`text-xs font-bold ${formData.type === "BIKE" ? "text-gray-900" : "text-gray-500"}`}>Bike</span>
              </div>

              {/* Type: THREE_WHEELER */}
              <div onClick={() => handleVehicleTypeSelect("THREE_WHEELER")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.type === "THREE_WHEELER" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 hover:border-gray-300 bg-white"}`}>
                <MdOutlineMoped size={28} className={formData.type === "THREE_WHEELER" ? "text-gray-900" : "text-gray-400"} />
                <span className={`text-xs font-bold ${formData.type === "THREE_WHEELER" ? "text-gray-900" : "text-gray-500"}`}>Tuk-Tuk</span>
              </div>

              {/* Type: MINI_CAR */}
              <div onClick={() => handleVehicleTypeSelect("MINI_CAR")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.type === "MINI_CAR" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 hover:border-gray-300 bg-white"}`}>
                <FaCar size={24} className={formData.type === "MINI_CAR" ? "text-gray-900" : "text-gray-400"} />
                <span className={`text-xs font-bold ${formData.type === "MINI_CAR" ? "text-gray-900" : "text-gray-500"}`}>Mini</span>
              </div>

              {/* Type: SEDAN */}
              <div onClick={() => handleVehicleTypeSelect("SEDAN")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.type === "SEDAN" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 hover:border-gray-300 bg-white"}`}>
                <FaCar size={28} className={formData.type === "SEDAN" ? "text-gray-900" : "text-gray-400"} />
                <span className={`text-xs font-bold ${formData.type === "SEDAN" ? "text-gray-900" : "text-gray-500"}`}>Sedan</span>
              </div>

              {/* Type: VAN */}
              <div onClick={() => handleVehicleTypeSelect("VAN")} className={`cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.type === "VAN" ? "border-[#ccff00] bg-[#faffeb]" : "border-gray-100 hover:border-gray-300 bg-white"}`}>
                <FaShuttleVan size={28} className={formData.type === "VAN" ? "text-gray-900" : "text-gray-400"} />
                <span className={`text-xs font-bold ${formData.type === "VAN" ? "text-gray-900" : "text-gray-500"}`}>Van</span>
              </div>

            </div>
          </div>

          {/* STEP 2: General Details */}
          <div>
             <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">2. Vehicle Specifications</label>
             <div className="space-y-4">
                <input 
                  type="text" 
                  name="licensePlate" 
                  placeholder="License Plate (e.g., WP CAB-1234)" 
                  required 
                  value={formData.licensePlate}
                  onChange={handleChange} 
                  className="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-[#ccff00] focus:border-gray-900 focus:outline-none transition-all placeholder-gray-300 text-gray-900 font-bold uppercase" 
                />
                
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    name="brand" 
                    placeholder="Brand (e.g., Toyota)" 
                    required 
                    value={formData.brand}
                    onChange={handleChange} 
                    className="w-1/2 p-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-[#ccff00] focus:border-gray-900 focus:outline-none transition-all placeholder-gray-300 text-gray-900 font-medium" 
                  />
                  <input 
                    type="text" 
                    name="model" 
                    placeholder="Model (e.g., Prius)" 
                    required 
                    value={formData.model}
                    onChange={handleChange} 
                    className="w-1/2 p-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-[#ccff00] focus:border-gray-900 focus:outline-none transition-all placeholder-gray-300 text-gray-900 font-medium" 
                  />
                </div>
             </div>
          </div>

          {/* STEP 3: DYNAMIC INHERITANCE CAPACITY DISPLAY */}
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
             <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">Class Properties Summary</label>
             <p className="text-xs text-gray-500 mb-4">System metadata mapping handled via polymorphism subclass entities on execution.</p>
             
             {formData.type === "VAN" && (
                <div className="text-sm text-gray-800 font-bold bg-white p-4 border border-gray-100 rounded-xl flex items-center justify-between animate-fade-in-down">
                  <span>Standard Passenger Matrix Capacity:</span>
                  <span className="bg-[#ccff00] text-gray-900 px-3 py-1 rounded-full text-xs font-extrabold">Up to 8 Seats</span>
                </div>
             )}

             {formData.type === "BIKE" && (
                <div className="text-sm text-gray-800 font-bold bg-white p-4 border border-gray-100 rounded-xl flex items-center justify-between animate-fade-in-down">
                  <span>Standard Passenger Matrix Capacity:</span>
                  <span className="bg-[#ccff00] text-gray-900 px-3 py-1 rounded-full text-xs font-extrabold">1 Seat (Helmet Provided)</span>
                </div>
             )}

             {formData.type === "THREE_WHEELER" && (
                <div className="text-sm text-gray-800 font-bold bg-white p-4 border border-gray-100 rounded-xl flex items-center justify-between animate-fade-in-down">
                  <span>Standard Passenger Matrix Capacity:</span>
                  <span className="bg-[#ccff00] text-gray-900 px-3 py-1 rounded-full text-xs font-extrabold">Up to 3 Seats</span>
                </div>
             )}

             {(formData.type === "SEDAN" || formData.type === "MINI_CAR") && (
                <div className="text-sm text-gray-800 font-bold bg-white p-4 border border-gray-100 rounded-xl flex items-center justify-between animate-fade-in-down">
                  <span>Standard Passenger Matrix Capacity:</span>
                  <span className="bg-[#ccff00] text-gray-900 px-3 py-1 rounded-full text-xs font-extrabold">Up to 4 Seats</span>
                </div>
             )}
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#ccff00] text-gray-900 font-extrabold py-4 px-4 rounded-xl hover:bg-[#bbf000] transition duration-200 disabled:opacity-70 shadow-sm mt-8 text-lg flex justify-center items-center gap-2">
            {loading ? "Registering Fleet Allocation..." : (
              <>
                <FaCheck /> Complete Registration
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
};

export default AddVehicleForm;