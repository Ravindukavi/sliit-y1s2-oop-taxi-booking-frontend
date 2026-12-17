import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaStar, FaShieldAlt, FaEdit, FaTrash } from "react-icons/fa";

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 5, comments: "", violationType: "" });
  
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login");
    else fetchReviews();
  }, [user, navigate]);

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/assessments/passenger/${user.id}`);
      setReviews(res.data.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error("Failed to fetch reviews", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/assessments/admin/${id}`);
      setReviews(reviews.filter(r => r.id !== id));
    } catch (err) {
      alert("Failed to delete review.");
    }
  };

  const submitEdit = async () => {
    const payload = { 
      comments: editForm.comments, 
      rating: editForm.rating,
      violationType: editForm.violationType
    };
    try {
      await axios.put(`http://localhost:8080/api/assessments/edit/${editingReview.id}`, payload);
      setEditingReview(null);
      fetchReviews(); 
      alert("Review updated successfully!");
    } catch (err) {
      alert("Failed to update review.");
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto font-sans pb-20">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-extrabold text-gray-900">My Trip Feedback</h1>
        <Link to="/reviews/submit" className="bg-[#ccff00] hover:bg-[#bbf000] text-gray-900 font-bold py-3 px-6 rounded-xl shadow-sm transition">
          Write New Review
        </Link>
      </div>

      <div className="grid gap-6">
        {reviews.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <p className="text-gray-500">You haven't submitted any reviews yet.</p>
          </div>
        ) : (
          reviews.map(review => {
            const isStandard = review.dtype === "STANDARD_REVIEW" || !review.violationType; 
            return (
              <div key={review.id} className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col md:flex-row justify-between items-start gap-4 hover:border-[#ccff00] transition">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${review.status === 'APPROVED' ? 'bg-green-100 text-green-700' : review.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {review.status}
                    </span>
                    {isStandard ? (
                      <div className="flex text-yellow-400 text-lg"><FaStar /> <span className="ml-1 text-gray-900 font-extrabold">{review.rating}/5</span></div>
                    ) : (
                      <div className="flex text-red-500 font-bold text-sm items-center gap-1"><FaShieldAlt /> {review.violationType}</div>
                    )}
                  </div>
                  <p className="text-gray-600 font-medium italic">"{review.comments}"</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button onClick={() => { setEditingReview(review); setEditForm({ rating: review.rating || 5, comments: review.comments, violationType: review.violationType || "" }); }} className="flex-1 md:flex-none p-3 text-gray-500 hover:text-blue-600 bg-gray-50 hover:bg-blue-50 rounded-xl transition flex justify-center items-center"><FaEdit /></button>
                  <button onClick={() => handleDelete(review.id)} className="flex-1 md:flex-none p-3 text-gray-500 hover:text-red-600 bg-gray-50 hover:bg-red-50 rounded-xl transition flex justify-center items-center"><FaTrash /></button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* EDIT MODAL */}
      {editingReview && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl relative animate-scale-up">
            <h2 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">Edit Feedback</h2>
            
            {(editingReview.dtype === "STANDARD_REVIEW" || !editingReview.violationType) ? (
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Rating (1-5)</label>
                <input type="number" min="1" max="5" value={editForm.rating} onChange={e => setEditForm({...editForm, rating: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl font-bold focus:ring-2 focus:ring-[#ccff00] outline-none" />
              </div>
            ) : (
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Violation Type</label>
                <input type="text" value={editForm.violationType} onChange={e => setEditForm({...editForm, violationType: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl font-bold focus:ring-2 focus:ring-[#ccff00] outline-none" />
              </div>
            )}
            
            <div className="mb-6">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Comments</label>
              <textarea value={editForm.comments} onChange={e => setEditForm({...editForm, comments: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl font-medium focus:ring-2 focus:ring-[#ccff00] outline-none resize-none" rows="4"></textarea>
            </div>
            
            <div className="flex gap-2">
              <button onClick={submitEdit} className="w-full bg-[#ccff00] font-extrabold py-3.5 rounded-xl hover:bg-[#bbf000] text-gray-900 shadow-sm transition">Save Changes</button>
              <button onClick={() => setEditingReview(null)} className="w-full bg-gray-100 font-bold py-3.5 rounded-xl hover:bg-gray-200 text-gray-600 transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default MyReviews;