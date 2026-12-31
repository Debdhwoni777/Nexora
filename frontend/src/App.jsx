
import React from "react";

import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

// Layout Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Main Pages
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import OrderSuccess from "./pages/OrderSuccess";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";

// Information Pages
import About from "./pages/About";
import Disclaimer from "./pages/Disclaimer";
import ReturnPolicy from "./pages/ReturnPolicy";

// Admin Pages
import AdminDashboard from "./admin/AdminDashboard";
import AddProduct from "./admin/AddProduct";
import AdminProducts from "./admin/AdminProducts";
import EditProduct from "./admin/EditProduct";
import AdminOrders from "./admin/AdminOrders";
import AdminUsers from "./admin/AdminUsers";

// Billing Pages
import BillingDashboard from "./pages/billing/BillingDashboard";
import POSBilling from "./pages/billing/POSBilling";
import InvoiceList from "./pages/billing/InvoiceList";
import CustomerManagement from "./pages/billing/CustomerManagement";
import InvoiceDetails from "./pages/billing/InvoiceDetails";

// Developer Page
import Developer from "./pages/Developer";

// 404 Component
import NotFound from "./components/NotFound";

// Styles
import "./styles/notFound.css";

// =====================================
// MAIN APPLICATION
// =====================================

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <Navbar />

      <main className="main-content">
        <Routes>

          {/* MAIN ROUTES */}

          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route
            path="/product/:id"
            element={<ProductDetail />}
          />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />

          {/* AUTHENTICATION */}

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />

          {/* CUSTOMER ORDERS */}

          <Route
            path="/ordersuccess"
            element={<OrderSuccess />}
          />

          <Route path="/orders" element={<Orders />} />

          <Route
            path="/orders/:id"
            element={<OrderDetails />}
          />

          {/* INFORMATION */}

          <Route path="/about" element={<About />} />
          <Route
            path="/disclaimer"
            element={<Disclaimer />}
          />
          <Route
            path="/return"
            element={<ReturnPolicy />}
          />

          {/* ADMIN */}

          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/add-product"
            element={<AddProduct />}
          />

          <Route
            path="/admin/products"
            element={<AdminProducts />}
          />

          <Route
            path="/admin/edit-product/:id"
            element={<EditProduct />}
          />

          <Route
            path="/admin/orders"
            element={<AdminOrders />}
          />

          <Route
            path="/admin/users"
            element={<AdminUsers />}
          />

          {/* BILLING */}

          <Route
            path="/admin/billing"
            element={<BillingDashboard />}
          />

          <Route
            path="/admin/billing/pos"
            element={<POSBilling />}
          />

          <Route
            path="/admin/billing/invoices"
            element={<InvoiceList />}
          />

          <Route
            path="/admin/billing/customers"
            element={<CustomerManagement />}
          />

          <Route
            path="/admin/billing/invoices/:id"
            element={<InvoiceDetails />}
          />

          {/* DEVELOPER */}

          <Route
            path="/developer"
            element={<Developer />}
          />

          {/* 404 - KEEP THIS LAST */}

          <Route
            path="*"
            element={<NotFound />}
          />

        </Routes>
      </main>

      <Footer />

    </BrowserRouter>
  );
}

export default App;
