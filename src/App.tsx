import { Routes, Route, Navigate } from "react-router-dom";
import OfferingAttachmentsPage from "./pages/seller/offeringAttachmentsPage";
import CustomerRegistration from "./pages/customerRegistration/customerRegistration";
import Login from "./pages/login/login";
import VerifyOtp from "./pages/verifyOtp/verifyOtp";
import Market from "./pages/market/market";
import OfferingDetail from "./pages/offeringDetail/offeringDetail";
import EditOffering from "./pages/seller/editOffering";
import BrokerRegistration from "./pages/brokerRegistration/brokerRegistration";

// Seller
import SellerLayout from "./pages/seller/sellerLayout";
import Seller from "./pages/seller/seller";
import SellerProfile from "./pages/seller/sellerProfile";
import SellerActiveOfferings from "./pages/seller/SellerActiveOfferings";
import SellerOfferingsHistory from "./pages/seller/sellerOfferingsHistory";
import SellerModificationOfferings from "./pages/seller/SellerModificationOfferings";
import SellerWalletPage from "./pages/seller/SellerWallet";
import CreateOffering from "./pages/seller/createOffering";
import SelectBroker from "./pages/seller/selectBroker";
import SellerPurchases from "./pages/seller/sellerPurchases";

// Broker
import BrokerLayout from "./pages/broker/brokerLayout";
import Broker from "./pages/broker/broker";
import BrokerProfile from "./pages/broker/brokerProfile";
import BrokerRequests from "./pages/broker/brokerRequests";
import BrokerActiveOfferings from "./pages/broker/brokerActiveOfferings";
import BrokerWallet from "./pages/broker/brokerWallet";
import BrokerHistory from "./pages/broker/brokerHistory";
import BrokerPurchaseRequests from "./pages/broker/brokerPurchaseRequests";

function App() {
  return (
    <Routes>
      {/* ================= GENERAL ================= */}

      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route path="/verify-otp" element={<VerifyOtp />} />

      <Route path="/market" element={<Market />} />

      <Route path="/offering/:id" element={<OfferingDetail />} />

      <Route path="/customer/register" element={<CustomerRegistration />} />

      <Route path="/broker/register" element={<BrokerRegistration />} />

      {/* ================= SELLER ================= */}

      <Route path="/seller" element={<SellerLayout />}>
        {/* Dashboard */}

        <Route path="dashboard" element={<Seller />} />

        <Route
          path="offerings/modification/:offeringId/edit"
          element={<EditOffering />}
        />

        {/* Profile */}

        <Route path="profile" element={<SellerProfile />} />

        {/* Active Offerings */}

        <Route path="offerings/active" element={<SellerActiveOfferings />} />

        {/* Offerings History */}

        <Route path="offerings/history" element={<SellerOfferingsHistory />} />

        {/* Modification Offerings */}

        <Route
          path="offerings/modification"
          element={<SellerModificationOfferings />}
        />

        {/* Create Offering */}

        <Route path="offerings/create" element={<CreateOffering />} />

        {/* Select Broker */}

        <Route
          path="offerings/:offeringId/select-broker"
          element={<SelectBroker />}
        />

        {/* Attachments (مدارک عرضه) */}

        <Route
          path="offerings/:id/attachments"
          element={<OfferingAttachmentsPage />}
        />

        {/* Wallet */}

        <Route path="wallet" element={<SellerWalletPage />} />

        {/* خریدهای من (درخواست‌های خرید ثبت‌شده توسط مشتری) */}

        <Route path="purchases" element={<SellerPurchases />} />
      </Route>

      {/* ================= BROKER ================= */}

      <Route path="/broker" element={<BrokerLayout />}>
        <Route index element={<Broker />} />

        <Route path="profile" element={<BrokerProfile />} />

        <Route path="requests" element={<BrokerRequests />} />

        <Route
          path="purchase-requests"
          element={<BrokerPurchaseRequests />}
        />

        <Route path="active-offerings" element={<BrokerActiveOfferings />} />

        <Route path="wallet" element={<BrokerWallet />} />

        <Route path="history" element={<BrokerHistory />} />
      </Route>

      {/* ================= NOT FOUND ================= */}

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
