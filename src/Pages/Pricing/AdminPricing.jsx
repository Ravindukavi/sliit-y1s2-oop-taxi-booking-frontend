import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTrash, FaEdit, FaBolt, FaPlus, FaCar, FaMotorcycle, FaShuttleVan } from "react-icons/fa";
import { MdOutlineMoped } from "react-icons/md";

const AdminPricing = () => {
  const [configs, setConfigs] = useState([]);
  
  // State for the Create Form
  const [form, setForm] = useState({ 
      name: "", 
      vehicleType: "SEDAN", 
      baseFareAmount: "", 
      ratePerKm: "", 
      type: "STANDARD_RATE" 
  });

  useEffect(() => { fetchConfigs(); }, []);

  const fetchConfigs = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/pricing/all");
      setConfigs(res.data);
    } catch (err) { console.error("Error fetching configs"); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await axios.post("http://localhost:8080/api/pricing/create", {
        name: form.name,
        vehicleType: form.vehicleType,
        baseFareAmount: parseFloat(form.baseFareAmount),
        ratePerKm: parseFloat(form.ratePerKm),
        type: form.type
    });
    setForm({ name: "", vehicleType: "SEDAN", baseFareAmount: "", ratePerKm: "", type: "STANDARD_RATE" });
    fetchConfigs();
  };

  const handleUpdate = async (id, currentBase, currentPerKm) => {
    const newBase = prompt("Enter new base rate Rs:", currentBase);
    const newPerKm = prompt("Enter new Rate/Km Rs:", currentPerKm);
    
    if (newBase && newPerKm) {
      await axios.put(`http://localhost:8080/api/pricing/update/${id}?newBase=${newBase}&newPerKm=${newPerKm}`);
      fetchConfigs();
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Permanently delete this vehicle rate matrix?")) {
      await axios.delete(`http://localhost:8080/api/pricing/delete/${id}`);
      fetchConfigs();
    }
  };

  const getVehicleIcon = (type) => {
    switch(type) {
      case "BIKE": return <FaMotorcycle className="text-gray-400 mr-2" />;
      case "THREE_WHEELER": return <MdOutlineMoped className="text-gray-400 mr-2" />;
      case "VAN": return <FaShuttleVan className="text-gray-400 mr-2" />;
      default: return <FaCar className="text-gray-400 mr-2" />; // Sedan/MiniCar
    }
  };

  return (
    <div className="p-4 md:p-8 min-h-screen bg-[#fafafa]">
      <h1 className="text-3xl font-extrabold mb-8 text-gray-900">Vehicle Fare Control</h1>
      
      {/* 1. CREATE SECTION */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><FaPlus className="text-[#ccff00]"/> Add Fleet Pricing Model</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <input required placeholder="Rule Name (e.g. Van Peak)" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} className="p-3 bg-gray-50 border border-gray-100 rounded-xl md:col-span-1" />
          
          <select value={form.vehicleType} onChange={e=>setForm({...form, vehicleType: e.target.value})} className="p-3 bg-gray-50 border border-gray-100 rounded-xl md:col-span-1 font-bold text-gray-700">
            <option value="BIKE">Bike</option>
            <option value="THREE_WHEELER">Tuk-Tuk</option>
            <option value="MINI_CAR">Mini Car</option>
            <option value="SEDAN">Sedan</option>
            <option value="VAN">Van</option>
          </select>

          <input required type="number" placeholder="Base Fare Rs." value={form.baseFareAmount} onChange={e=>setForm({...form, baseFareAmount: e.target.value})} className="p-3 bg-gray-50 border border-gray-100 rounded-xl md:col-span-1" />
          
          <input required type="number" placeholder="Rate/Km Rs." value={form.ratePerKm} onChange={e=>setForm({...form, ratePerKm: e.target.value})} className="p-3 bg-gray-50 border border-gray-100 rounded-xl md:col-span-1" />
          
          <select value={form.type} onChange={e=>setForm({...form, type: e.target.value})} className="p-3 bg-gray-50 border border-gray-100 rounded-xl md:col-span-1 font-bold text-gray-700">
            <option value="STANDARD_RATE">Standard Rate</option>
            <option value="PEAK_SURGE">Peak Surge (1.5x)</option>
          </select>

          <button type="submit" className="bg-gray-900 hover:bg-gray-800 text-[#ccff00] font-bold rounded-xl py-3 md:col-span-1 transition">Save Rate</button>
        </form>
      </div>

      {/* 2. READ, UPDATE, DELETE SECTION */}
      <h2 className="text-xl font-bold mb-4 text-gray-900">Active Pricing Matrices</h2>
      <div className="grid gap-4">
        {configs.length === 0 && <p className="text-gray-500 bg-white p-8 rounded-2xl text-center">No custom pricing rules found. Using system defaults.</p>}
        {configs.map(c => (
          <div key={c.id} className="bg-white p-6 rounded-3xl border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center shadow-sm gap-4 hover:border-[#ccff00] transition">
            <div>
              <div className="flex items-center">
                {getVehicleIcon(c.vehicleType)}
                <p className="font-extrabold text-lg text-gray-900 uppercase tracking-wider">{c.vehicleType.replace("_", " ")} - {c.name}</p>
                {c.type === "PEAK_SURGE" && <FaBolt className="text-amber-500 ml-2" title="Surge Pricing Active"/>}
              </div>
              <p className="text-sm text-gray-500 mt-1 font-medium">Base Initial Fare: <span className="text-gray-900 font-bold">Rs. {c.baseFareAmount}</span> | Additional Rate per Km: <span className="text-gray-900 font-bold">Rs. {c.ratePerKm}</span></p>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <button onClick={() => handleUpdate(c.id, c.baseFareAmount, c.ratePerKm)} className="flex-1 md:flex-none p-3 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition flex justify-center items-center"><FaEdit /></button>
              <button onClick={() => handleDelete(c.id)} className="flex-1 md:flex-none p-3 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition flex justify-center items-center"><FaTrash /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPricing;