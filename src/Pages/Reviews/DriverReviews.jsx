import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaStar, FaSmile } from "react-icons/fa";

const DriverReviews = () => {
  const [reviews, setReviews] = useState([]);
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  useEffect(() => {
    fetchDriverReviews();
  }, []);

  const fetchDriverReviews = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/assessments/driver/${user.id}`);
      setReviews(res.data.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error("Failed to fetch reviews");
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto font-sans pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Passenger Ratings</h1>
        <p className="text-gray-500 font-medium mt-1">See what passengers are saying about your trips.</p>
      </div>
      
      {reviews.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          <FaSmile className="text-5xl text-gray-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Ratings Yet</h3>
          <p className="text-gray-500 font-medium">Keep driving to earn your first approved passenger rating.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map(r => (
            <div key={r.id} className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 border-l-4 border-l-[#ccff00] hover:-translate-y-1 transition-transform">
              <div className="flex text-yellow-400 mb-3 text-lg drop-shadow-sm">
                {[...Array(r.rating || 5)].map((_, i) => <FaStar key={i} />)}
              </div>
              <p className="text-gray-800 font-medium italic mb-4">"{r.comments}"</p>
              <div className="pt-4 border-t border-gray-100">
                 <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Passenger ID: {r.passengerId}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default DriverReviews;