import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Auth Pages (Member 01)
import Login from "../Pages/Auth/Login";
import Register from "../Pages/Auth/Register";
import NotFound from "../Pages/NotFound/NotFound";

// Security & Layout
import PublicRoute from "./PublicRoute";
import RoleRoute from "./RoleRoute";
import MainLayout from "../layout/MainLayout"; // Ensure this matches your exact folder structure

// Dashboards
import CustomerDashboard from "../Pages/Dashboard/CustomerDashboard";
import DriverDashboard from "../Pages/Dashboard/DriverDashboard";
import SuperAdminDashboard from "../Pages/Dashboard/SuperAdminDashboard";

// Fleet Management (Member 02 - Janith)
import VehicleList from "../Pages/Vehicles/VehicleList";
import AddVehicleForm from "../Pages/Vehicles/AddVehicleForm";

// Booking Engine (Member 03)
import RequestRide from "../Pages/Bookings/RequestRide";
import BookingHistory from "../Pages/Bookings/BookingHistory";
import DriverJobs from "../Pages/Bookings/DriverJobs";

// Pricing Module (Member 04)
import FareEstimator from "../Pages/Pricing/FareEstimator";
import AdminPricing from "../Pages/Pricing/AdminPricing"; 

// Reviews (Member 05)
import SubmitReview from "../Pages/Reviews/SubmitReview";
import MyReviews from "../Pages/Reviews/MyReviews";
import DriverReviews from "../Pages/Reviews/DriverReviews";
import AdminReviews from "../Pages/Reviews/AdminReviews";

// Payments (Member 06)
import PaymentCheckout from "../Pages/Payments/PaymentCheckout";
import PaymentHistory from "../Pages/Payments/PaymentHistory";
import AdminPayments from "../Pages/Payments/AdminPayments"; // FIXED: Removed double slash

function AppRouter() {
  return (
    <Router>
      <Routes>
        {/* ----------------- PUBLIC ROUTES ----------------- */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* ----------------- CUSTOMER SECURE ROUTES ----------------- */}
        <Route
          element={
            <RoleRoute allowedRole="CUSTOMER">
              <MainLayout />
            </RoleRoute>
          }
        >
          <Route path="/customer/dashboard" element={<CustomerDashboard />} />

          {/* Member 03 (Booking) Routes */}
          <Route path="/bookings" element={<BookingHistory />} />
          <Route path="/bookings/request" element={<RequestRide />} />

          {/* Member 04 (Pricing) Route */}
          <Route path="/pricing" element={<FareEstimator />} />

          {/* Member 05 (Reviews) Route */}
          <Route path="/reviews/submit" element={<SubmitReview />} />
          <Route path="/reviews" element={<MyReviews />} />

          {/* FIXED: Removed the accidental /admin/reviews route from the Customer block! */}

          {/* Member 06 (Payments) Route */}
          <Route path="/payments/checkout" element={<PaymentCheckout />} />
          <Route path="/payments/history" element={<PaymentHistory />} />
        </Route>

        {/* ----------------- DRIVER SECURE ROUTES ----------------- */}
        <Route
          element={
            <RoleRoute allowedRole="DRIVER">
              <MainLayout />
            </RoleRoute>
          }
        >
          <Route path="/driver/dashboard" element={<DriverDashboard />} />
          <Route path="/driver/jobs" element={<DriverJobs />} />
          <Route path="/driver/reviews" element={<DriverReviews />} />
          
          {/* Janith's Fleet Management Routes */}
          <Route path="/vehicles" element={<VehicleList />} />
          <Route path="/vehicles/add" element={<AddVehicleForm />} />
        </Route>

        {/* ----------------- SUPER ADMIN SECURE ROUTES ----------------- */}
        <Route 
          element={ 
            <RoleRoute allowedRole="SUPER_ADMIN">
              <MainLayout />
            </RoleRoute> 
          }
        >
          <Route path="/admin/dashboard" element={<SuperAdminDashboard />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />
          <Route path="/admin/pricing" element={<AdminPricing />} />
        </Route>

        {/* ----------------- FALLBACK ROUTES ----------------- */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default AppRouter;