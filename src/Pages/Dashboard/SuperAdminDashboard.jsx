import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaUserClock, FaCheck, FaTimes, FaTrashAlt, FaSignOutAlt, FaIdCard } from "react-icons/fa";

const SuperAdminDashboard = () => {
  const [pendingDrivers, setPendingDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("dashdrive_user"));

  useEffect(() => {
    // Basic structural routing guard to prevent passengers/drivers viewing admin details
    if (!user || user.role !== "SUPER_ADMIN") {
      navigate("/login");
      return;
    }
    fetchPendingDrivers();
  }, [user, navigate]);

  const fetchPendingDrivers = async () => {
    try {
      // CRUD: READ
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
      // CRUD: UPDATE
      await axios.put(`http://localhost:8080/api/users/admin/driver/${driverId}/status?status=${targetStatus}`);
      alert(`Driver application state set to: ${targetStatus}`);
      fetchPendingDrivers(); // Refresh UI view
    } catch (error) {
      alert("Failed to update status.");
    }
  };

  const handleDeleteDriver = async (driverId) => {
    if (!window.confirm("Are you sure you want to permanently delete this driver record?")) return;
    try {
      // CRUD: DELETE
      await axios.delete(`http://localhost:8080/api/users/admin/driver/${driverId}`);
      alert("Driver permanently purged from database.");
      fetchPendingDrivers();
    } catch (error) {
      alert("Failed to delete driver.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("dashdrive_user");
    navigate("/login");
  };

  if (loading) {
    return <div className="min-h-screen bg-[#fafafa] flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div></div>;
  }

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Header bar area */}
        <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Super Admin Dashboard</h1>
            <p className="text-sm text-gray-500 font-medium">System Control Center & Driver Approvals</p>
          </div>
          <button onClick={handleLogout} className="bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-600 p-3 rounded-xl transition flex items-center gap-2 font-bold text-sm">
            <FaSignOutAlt /> Logout
          </button>
        </div>

        {/* Metrics Counter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600 text-xl font-bold">
              <FaUserClock />
            </div>
            <div>
              <span className="block text-2xl font-extrabold text-gray-900">{pendingDrivers.length}</span>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Driver Approvals</span>
            </div>
          </div>
        </div>

        {/* Core Main Pending Driver Grid View list */}
        <h2 className="text-xl font-extrabold text-gray-900 mb-4 tracking-tight">Review Pending Applications</h2>
        
        {pendingDrivers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <p className="text-gray-500 font-medium">All driver validation queues are currently empty. Clear day!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingDrivers.map((driver) => (
              <div key={driver.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Driver information columns info */}
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900">{driver.name}</h3>
                  <p className="text-sm text-gray-500 font-medium">{driver.email} • {driver.phoneNumber}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-gray-700 bg-gray-50 px-3 py-1 rounded-full w-max border border-gray-100">
                    <FaIdCard className="text-gray-400" /> License: {driver.licenseNumber}
                  </div>
                </div>

                {/* Dashboard operational button list triggers */}
                <div className="flex items-center gap-2">
                  <button onClick={() => handleUpdateStatus(driver.id, "APPROVED")} className="bg-[#ccff00] hover:bg-[#bbf000] text-gray-900 font-bold p-3 px-4 rounded-xl text-sm transition flex items-center gap-1.5 shadow-sm">
                    <FaCheck /> Approve
                  </button>
                  <button onClick={() => handleUpdateStatus(driver.id, "REJECTED")} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold p-3 px-4 rounded-xl text-sm transition flex items-center gap-1.5">
                    <FaTimes /> Reject
                  </button>
                  <button onClick={() => handleDeleteDriver(driver.id)} className="border border-red-100 bg-white hover:bg-red-50 text-red-600 font-bold p-3 rounded-xl text-sm transition" title="Delete Profile From System">
                    <FaTrashAlt />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default SuperAdminDashboard;