import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaStar, FaRegStar, FaUserTie, FaCheckCircle, FaShieldAlt } from "react-icons/fa";

const SubmitReview = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  // EXACT MATCH to Tharani's AssessmentDto.java
  const [formData, setFormData] = useState({
    driverId: "", 
    type: "STANDARD", // "STANDARD" or "SAFETY"
    rating: 0,
    violationType: "",
    comments: ""
  });

  useEffect(() => {
    if (!user || user.role !== "CUSTOMER") navigate("/login");
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.driverId) {
      setError("Please enter the Driver's ID.");
      return;
    }
    if (formData.type === "STANDARD" && formData.rating === 0) {
      setError("Please select a star rating.");
      return;
    }
    if (formData.type === "SAFETY" && !formData.violationType) {
      setError("Please specify the violation type.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Sending exact payload mapped to AssessmentDto
      const payload = {
        ...formData,
        passengerId: user.id 
      };

      await axios.post("http://localhost:8080/api/assessments/submit", payload);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data || "Failed to submit review.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
        <div className="bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center max-w-md w-full border border-gray-100 animate-scale-up">
          <FaCheckCircle className="text-[#ccff00] text-6xl mx-auto mb-6 bg-gray-900 rounded-full" />
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Feedback Submitted!</h2>
          <p className="text-gray-500 font-medium mb-8">Thank you for helping us keep Dash Drive safe and reliable.</p>
          <Link to="/reviews" className="block w-full bg-gray-900 text-[#ccff00] font-bold py-3.5 rounded-xl hover:bg-gray-800 transition">
            View My Reviews
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans pb-20">
      <div className="max-w-2xl mx-auto">
        
        <div className="flex items-center gap-4 mb-8">
          <Link to="/reviews" className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition shadow-sm shrink-0">
            <FaArrowLeft />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rate Your Trip</h1>
            <p className="text-gray-500 font-medium mt-1">Submit feedback or report a safety concern.</p>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl mb-6 text-sm font-bold text-center animate-fade-in">{error}</div>}

        <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          
          {/* VIVA POINT: Polymorphism Toggle */}
          <div className="bg-gray-50 p-1 rounded-2xl flex border border-gray-200 mb-8">
            <button type="button" onClick={() => setFormData({ ...formData, type: "STANDARD", violationType: "" })} className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold transition-all ${formData.type === "STANDARD" ? "bg-gray-900 text-[#ccff00] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              <FaStar size={16} /> Standard Review
            </button>
            <button type="button" onClick={() => setFormData({ ...formData, type: "SAFETY", rating: 0 })} className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold transition-all ${formData.type === "SAFETY" ? "bg-red-500 text-white shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              <FaShieldAlt size={16} /> Safety Report
            </button>
          </div>

          <div className="mb-6">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Driver Details</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><FaUserTie size={18} /></div>
              <input 
                type="number" 
                placeholder="Enter Driver ID (e.g. 2)" 
                value={formData.driverId}
                onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                className="w-full pl-12 p-4 bg-gray-50 border border-gray-100 rounded-2xl text-base focus:ring-2 focus:ring-[#ccff00] focus:border-gray-900 focus:outline-none transition-all text-gray-900 font-bold"
              />
            </div>
          </div>

          {/* Conditional UI based on Polymorphism Type */}
          {formData.type === "STANDARD" ? (
            <div className="mb-8 flex justify-center gap-3 bg-gray-50 py-6 rounded-2xl border border-gray-100 animate-fade-in">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setFormData({ ...formData, rating: star })} className="focus:outline-none transition-transform hover:scale-110">
                  {star <= formData.rating ? (
                    <FaStar className="text-[#ccff00] text-4xl drop-shadow-sm bg-gray-900 rounded-lg p-1.5" />
                  ) : (
                    <FaRegStar className="text-gray-300 text-4xl hover:text-gray-400" />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="mb-6 animate-fade-in">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Nature of Violation</label>
              <input 
                type="text" 
                placeholder="e.g. Speeding, Harassment, Unsafe Vehicle" 
                value={formData.violationType}
                onChange={(e) => setFormData({ ...formData, violationType: e.target.value })}
                className="w-full p-4 bg-red-50 border border-red-100 rounded-2xl text-base focus:ring-2 focus:ring-red-400 focus:outline-none transition-all text-red-900 font-bold placeholder-red-300"
              />
            </div>
          )}

          <div className="mb-8">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Comments & Details</label>
            <textarea
              rows="4"
              placeholder={formData.type === "STANDARD" ? "Was the car clean? Was the driver polite?" : "Please provide specific details about the safety incident..."}
              value={formData.comments}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-[#ccff00] focus:border-gray-900 focus:outline-none transition-all text-gray-900 font-medium resize-none"
            ></textarea>
          </div>

          <button type="submit" disabled={loading} className={`w-full font-extrabold py-4 rounded-xl transition duration-200 shadow-sm text-lg flex items-center justify-center gap-2 ${formData.type === "SAFETY" ? "bg-red-500 hover:bg-red-600 text-white" : "bg-gray-900 hover:bg-gray-800 text-[#ccff00]"}`}>
            {loading ? "Processing..." : (formData.type === "SAFETY" ? "Submit Safety Alert" : "Submit Rating")}
          </button>
        </form>

      </div>
    </div>
  );
};

export default SubmitReview;