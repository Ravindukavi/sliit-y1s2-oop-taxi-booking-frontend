import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaShieldAlt, FaCheck, FaTimes, FaCode } from "react-icons/fa";

const AdminReviews = () => {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    fetchAllRecords();
  }, []);

  const fetchAllRecords = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/assessments/admin/all");
      setRecords(res.data.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error("Failed to fetch records");
    }
  };

  const updateStatus = async (id, status) => {
    if (!window.confirm(`Are you sure you want to mark this review as ${status}?`)) return;
    try {
      await axios.put(`http://localhost:8080/api/assessments/admin/${id}/visibility?status=${status}`);
      fetchAllRecords();
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  const testPolymorphism = async (id) => {
    try {
      const res = await axios.get(`http://localhost:8080/api/assessments/${id}/trigger-rule`);
      alert("Backend OOP Polymorphism Execution:\n\n" + res.data);
    } catch (err) {
      alert("Failed to trigger OOP rule.");
    }
  };

  return (
    <div className="p-8 font-sans pb-20">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Review Moderation Console</h2>
        <p className="text-gray-500 font-medium mt-1">Approve or reject pending passenger feedback.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="p-5">Type</th>
                <th className="p-5">Details</th>
                <th className="p-5">Status</th>
                <th className="p-5 text-right">Actions / Tests</th>
              </tr>
            </thead>
            <tbody>
              {records.map(record => (
                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-5 font-bold text-xs">
                    {record.dtype === "SAFETY_REPORT" || record.violationType ? (
                      <span className="text-red-600 flex items-center gap-2"><FaShieldAlt/> SAFETY</span>
                    ) : (
                      "STANDARD"
                    )}
                  </td>
                  <td className="p-5 text-sm">
                    <p className="text-gray-900 font-bold mb-1">Driver ID: {record.driverId} <span className="text-gray-300 font-normal mx-1">|</span> Pass ID: {record.passengerId}</p>
                    <p className="italic text-gray-600 font-medium">"{record.comments}"</p>
                  </td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${record.status === 'APPROVED' ? 'bg-green-100 text-green-700' : record.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{record.status}</span>
                  </td>
                  <td className="p-5 flex justify-end gap-2 items-center h-full">
                    {record.status === "PENDING" && (
                      <>
                        <button onClick={() => updateStatus(record.id, "APPROVED")} className="p-2.5 bg-green-100 text-green-700 hover:bg-green-200 rounded-xl font-bold transition" title="Approve"><FaCheck /></button>
                        <button onClick={() => updateStatus(record.id, "REJECTED")} className="p-2.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-xl font-bold transition" title="Reject"><FaTimes /></button>
                      </>
                    )}
                    {/* VIVA POINT: Test OOP Rule */}
                    <button onClick={() => testPolymorphism(record.id)} className="px-4 py-2.5 bg-gray-900 text-[#ccff00] hover:bg-gray-800 rounded-xl flex items-center gap-2 text-xs font-bold ml-2 shadow-sm transition">
                      <FaCode /> Test OOP Concept
                    </button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                 <tr><td colSpan="4" className="p-8 text-center text-gray-500 font-medium">No review records found in the database.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default AdminReviews;