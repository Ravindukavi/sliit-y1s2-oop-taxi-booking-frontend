import {
  FaTachometerAlt,
  FaCar,
  FaMapMarkerAlt,
  FaHistory,
  FaMoneyCheckAlt,
  FaStar,
  FaClipboardList,
  FaPlusCircle,
  FaTags,
  FaCog,
  FaUserCircle,
  FaUserShield
} from "react-icons/fa";

// --- CUSTOMER NAVIGATION ---
export const customerNavItems = [
  { sectionTitle: "MAIN" },
  { id: "dashboard", path: "/customer/dashboard", label: "Dashboard", icon: FaTachometerAlt, subItems: [] },

  { sectionTitle: "RIDE ENGINE" },
  {
    id: "bookings",
    path: "/bookings",
    label: "My Rides",
    icon: FaMapMarkerAlt,
    subItems: [
      { id: "request-ride", path: "/bookings/request", label: "Request a Ride", icon: FaPlusCircle },
      { id: "ride-history", path: "/bookings", label: "Ride History", icon: FaHistory },
    ],
  },
  { id: "pricing", path: "/pricing", label: "Fare Estimates", icon: FaTags, subItems: [] },

  { sectionTitle: "ACCOUNTING & FEEDBACK" },
  // FIXED: Updated path from /payments/checkout to /payments/history to match Chamika's new ledger page
  { id: "payments", path: "/payments/history", label: "Billing History", icon: FaMoneyCheckAlt, subItems: [] },
  // FIXED: Updated path from /reviews/submit to /reviews to match Tharani's unified Read/Update/Delete page
  { id: "reviews", path: "/reviews", label: "My Reviews", icon: FaStar, subItems: [] },

  { sectionTitle: "SYSTEM" },
  { id: "profile", path: "/profile", label: "My Profile", icon: FaUserCircle, subItems: [] },
];

// --- DRIVER NAVIGATION ---
export const driverNavItems = [
  { sectionTitle: "MAIN" },
  { id: "dashboard", path: "/driver/dashboard", label: "Dashboard", icon: FaTachometerAlt, subItems: [] },

  { sectionTitle: "FLEET & JOBS" },
  {
    id: "vehicles",
    path: "/vehicles",
    label: "My Fleet",
    icon: FaCar,
    subItems: [
      { id: "all-vehicles", path: "/vehicles", label: "Manage Vehicles", icon: FaClipboardList },
      { id: "add-vehicle", path: "/vehicles/add", label: "Register Vehicle", icon: FaPlusCircle },
    ],
  },
  { id: "bookings", path: "/driver/jobs", label: "Active Jobs", icon: FaMapMarkerAlt, subItems: [] },

  { sectionTitle: "EARNINGS & PERFORMANCE" },
  { id: "payments", path: "/payments", label: "Earnings Report", icon: FaMoneyCheckAlt, subItems: [] },
  // FIXED: Updated path to match the Driver's specific review route
  { id: "reviews", path: "/driver/reviews", label: "My Ratings", icon: FaStar, subItems: [] },

  { sectionTitle: "SYSTEM" },
  { id: "profile", path: "/profile", label: "My Profile", icon: FaUserCircle, subItems: [] },
];

// --- NEW: SUPER ADMIN NAVIGATION ---
export const superAdminNavItems = [
  { sectionTitle: "MAIN" },
  { id: "admin-dashboard", path: "/admin/dashboard", label: "Dashboard", icon: FaTachometerAlt, subItems: [] },

  { sectionTitle: "USER & FLEET CORE" },
  {
    id: "driver-control",
    path: "/admin/dashboard",
    label: "Driver Verification",
    icon: FaClipboardList,
    subItems: [
      { id: "pending-approvals", path: "/admin/dashboard", label: "Pending Applications", icon: FaPlusCircle }
    ],
  },

  { sectionTitle: "SYSTEM CONFIGURATIONS" },
  { id: "admin-pricing", path: "/admin/pricing", label: "Fare Control ", icon: FaTags, subItems: [] },
  { id: "admin-reviews", path: "/admin/reviews", label: "Review Moderation", icon: FaStar, subItems: [] },
  { id: "admin-payments", path: "/admin/payments", label: "Revenue Ledgers", icon: FaMoneyCheckAlt, subItems: [] },

  { sectionTitle: "SYSTEM" },
  { id: "admin-settings", path: "/admin/settings", label: "Global Settings", icon: FaCog, subItems: [] },
];