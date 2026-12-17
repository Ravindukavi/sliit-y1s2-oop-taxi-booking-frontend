import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaMapMarkerAlt, FaLocationArrow, FaClock, FaCalendarAlt, FaCheckCircle, FaCarSide } from "react-icons/fa";

const DriverJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  useEffect(() => {
    if (!user || user.role !== "DRIVER") {
      navigate("/login");
      return;
    }
    fetchAvailableJobs();
  }, [user, navigate]);

  const fetchAvailableJobs = async () => {
    try {
      // Hitting the new backend endpoint we just created
      const response = await axios.get("http://localhost:8080/api/bookings/available");
      setJobs(response.data.sort((a, b) => b.id - a.id));
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  // CRUD: UPDATE (Driver accepts the job)
  const handleAcceptJob = async (jobId) => {
    setProcessingId(jobId);
    try {
      // Updates the status from REQUESTED to ACCEPTED in the database
      await axios.put(`http://localhost:8080/api/bookings/${jobId}/status?status=ACCEPTED`);
      
      alert("Job Accepted successfully! The passenger has been notified.");
      // Remove the accepted job from the "Available" board
      setJobs(jobs.filter(job => job.id !== jobId));
      
    } catch (error) {
      alert("Failed to accept job. It may have been taken by another driver.");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#fafafa] flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ccff00]"></div></div>;
  }

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans pb-20">
      <div className="max-w-5xl mx-auto">
        
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Available Jobs</h1>
          <p className="text-gray-500 font-medium mt-1">Accept passenger ride requests in real-time.</p>
        </div>

        {jobs.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaMapMarkerAlt className="text-gray-300 text-3xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Active Requests</h3>
            <p className="text-gray-500 max-w-md mx-auto">There are currently no passengers requesting rides. Please check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => {
              // Polymorphism: Display format changes depending on Instant vs Scheduled
              const isScheduled = !!job.targetWindow;
              const displayDate = isScheduled ? job.targetWindow : job.orderTime;

              return (
                <div key={job.id} className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:border-[#ccff00] transition-colors flex flex-col">
                  
                  {/* Top Details */}
                  <div className="flex justify-between items-start mb-6">
                    <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                      <FaClock /> Just Requested
                    </span>
                    <span className="text-xl font-extrabold text-gray-900">
                      Rs. {job.estimatedFare ? job.estimatedFare.toFixed(2) : "0.00"}
                    </span>
                  </div>

                  {/* Route Timeline */}
                  <div className="relative mb-8">
                    <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-100"></div>
                    
                    <div className="flex items-start gap-4 mb-4 relative z-10">
                      <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center shrink-0 border-4 border-white">
                        <FaLocationArrow className="text-gray-500" size={12} />
                      </div>
                      <div className="pt-1">
                        <p className="text-xs font-bold text-gray-400 uppercase">Pickup</p>
                        <h4 className="text-base font-bold text-gray-900">{job.pickupLocation}</h4>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 relative z-10">
                      <div className="w-10 h-10 bg-[#faffeb] text-[#ccff00] rounded-full flex items-center justify-center shrink-0 border-4 border-white">
                        <FaMapMarkerAlt className="text-gray-900" size={12} />
                      </div>
                      <div className="pt-1">
                        <p className="text-xs font-bold text-gray-400 uppercase">Dropoff</p>
                        <h4 className="text-base font-bold text-gray-900">{job.dropoffLocation}</h4>
                      </div>
                    </div>
                  </div>

                  {/* Time & Vehicle Requirements */}
                  <div className="bg-gray-50 rounded-2xl p-4 mb-6 space-y-2">
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <FaCarSide className="text-gray-400" /> 
                      Requested Vehicle: <span className="font-bold text-gray-900">{job.requestedVehicleType || "Standard"}</span>
                    </p>
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      {isScheduled ? <FaCalendarAlt className="text-gray-400" /> : <FaClock className="text-gray-400" />}
                      <span className="font-bold text-gray-900">{new Date(displayDate).toLocaleString()}</span>
                    </p>
                  </div>

                  {/* Accept Button */}
                  <button 
                    onClick={() => handleAcceptJob(job.id)}
                    disabled={processingId === job.id}
                    className="w-full mt-auto bg-gray-900 hover:bg-gray-800 text-[#ccff00] text-sm font-extrabold py-4 rounded-xl transition shadow-md flex items-center justify-center gap-2"
                  >
                    {processingId === job.id ? (
                      "Assigning to you..."
                    ) : (
                      <><FaCheckCircle /> Accept This Job</>
                    )}
                  </button>
                  
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default DriverJobs;