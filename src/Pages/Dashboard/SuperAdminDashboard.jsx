import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaUserClock, FaCheck, FaTimes, FaTrashAlt, FaIdCard } from "react-icons/fa";

const SuperAdminDashboard = () => {
  const [pendingDrivers, setPendingDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  useEffect(() => {
    if (!user || user.role !== "SUPER_ADMIN") {
      navigate("/login");
      return;
    }
    fetchPendingDrivers();
  }, [user, navigate]);

  const fetchPendingDrivers = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/users/admin/pending-drivers");
      setPendingDrivers(response.data);
    } catch (error) {
      console.error("Error loading drivers database:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (driverId, targetStatus) => {
    try {
      await axios.put(`http://localhost:8080/api/users/admin/driver/${driverId}/status?status=${targetStatus}`);
      alert(`Driver application state set to: ${targetStatus}`);
      fetchPendingDrivers(); 
    } catch (error) {
      alert("Failed to update status.");
    }
  };

  const handleDeleteDriver = async (driverId) => {
    if (!window.confirm("Are you sure you want to permanently delete this driver record?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/users/admin/driver/${driverId}`);
      alert("Driver permanently purged from database.");
      fetchPendingDrivers();
    } catch (error) {
      alert("Failed to delete driver.");
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#fafafa] flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ccff00]"></div></div>;
  }

  return (
    <div className="p-4 md:p-8 font-sans max-w-6xl mx-auto pb-20">
        
        {/* Header Title Area */}
        <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Console</h1>
            <p className="text-gray-500 font-medium mt-1">System Control Center & Driver Approvals</p>
        </div>

        {/* Metrics Counter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-14 h-14 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600 text-2xl font-bold">
              <FaUserClock />
            </div>
            <div>
              <span className="block text-3xl font-extrabold text-gray-900">{pendingDrivers.length}</span>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Approvals</span>
            </div>
          </div>
        </div>

        {/* Core Main Pending Driver Grid View list */}
        <h2 className="text-xl font-extrabold text-gray-900 mb-6 tracking-tight">Review Pending Applications</h2>
        
        {pendingDrivers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <p className="text-gray-500 font-medium">All driver validation queues are currently empty. Clear day!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingDrivers.map((driver) => (
              <div key={driver.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[#ccff00] transition">
                
                {/* Driver information columns info */}
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900">{driver.name}</h3>
                  <p className="text-sm text-gray-500 font-medium mt-1">{driver.email} • {driver.phoneNumber}</p>
                  <div className="flex items-center gap-2 mt-3 text-xs font-bold text-gray-700 bg-gray-50 px-3 py-1.5 rounded-full w-max border border-gray-100 uppercase tracking-wider">
                    <FaIdCard className="text-gray-400" size={14} /> License: {driver.licenseNumber}
                  </div>
                </div>

                {/* Dashboard operational button list triggers */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <button onClick={() => handleUpdateStatus(driver.id, "APPROVED")} className="flex-1 md:flex-none bg-[#ccff00] hover:bg-[#bbf000] text-gray-900 font-bold py-3 px-5 rounded-xl text-sm transition flex justify-center items-center gap-2 shadow-sm">
                    <FaCheck /> Approve
                  </button>
                  <button onClick={() => handleUpdateStatus(driver.id, "REJECTED")} className="flex-1 md:flex-none bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-5 rounded-xl text-sm transition flex justify-center items-center gap-2">
                    <FaTimes /> Reject
                  </button>
                  <button onClick={() => handleDeleteDriver(driver.id)} className="p-3 border border-red-100 bg-white hover:bg-red-50 text-red-600 font-bold rounded-xl text-sm transition flex justify-center items-center" title="Delete Profile From System">
                    <FaTrashAlt size={16} />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

    </div>
  );
};

export default SuperAdminDashboard;