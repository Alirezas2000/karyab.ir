import { Navigate, Outlet, Route, Routes, useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout/MainLayout.jsx";
import AdminLayout from "../layouts/AdminLayout/AdminLayout.jsx";
import Home from "../pages/Home/Home.jsx";
import About from "../pages/About/About.jsx";
import Contact from "../pages/Contact/Contact.jsx";
import JobDetails from "../pages/JobDetails/JobDetails.jsx";
import Login from "../pages/Login/Login.jsx";
import Register from "../pages/Register/Register.jsx";
import RegisterDetails from "../pages/Register/RegisterDetails.jsx";
import VerifyOTP from "../pages/VerifyOTP/VerifyOTP.jsx";
import ChooseRole from "../pages/ChooseRole/ChooseRole.jsx";
import Profile from "../pages/Profile/Profile.jsx";
import EditProfile from "../pages/EditProfile/EditProfile.jsx";
import CreateProject from "../pages/CreateProject/CreateProject.jsx";
import EmployerPanel from "../pages/Employer/EmployerPanel.jsx";
import Chat from "../pages/Chat/Chat.jsx";
import Prepayment from "../pages/Prepayment/Prepayment.jsx";
import CompleteProfile from "../pages/Freelancer/CompleteProfile.jsx";
import MyRequests from "../pages/Freelancer/MyRequests.jsx";
import Pricing from "../pages/Pricing/Pricing.jsx";
import FakePayment from "../pages/FakePayment/FakePayment.jsx";
import AdminEntry from "../pages/Admin/AdminEntry.jsx";
import Dashboard from "../pages/Admin/Dashboard.jsx";
import UsersPage from "../pages/Admin/UsersPage.jsx";
import ProjectsPage from "../pages/Admin/ProjectsPage.jsx";
import RequestsPage from "../pages/Admin/RequestsPage.jsx";
import MessagesPage from "../pages/Admin/MessagesPage.jsx";
import ReviewsPage from "../pages/Admin/ReviewsPage.jsx";
import StatsPage from "../pages/Admin/StatsPage.jsx";
import SettingsPage from "../pages/Admin/SettingsPage.jsx";
import NotFound from "../pages/NotFound/NotFound.jsx";
import { GuestOnly, RequireAdmin, RequireAuth, RequireRole } from "./guards.jsx";
import { SUPPORTED_LANGS, getStoredLang } from "../utils/i18n";

function LangGuard() {
  const { lang } = useParams();
  if (!SUPPORTED_LANGS.includes(lang)) {
    return <Navigate to={`/${getStoredLang()}/home`} replace />;
  }
  return <Outlet />;
}

// آدرس /admin و /admin/... بدون پیشوند زبان به نسخه زبان‌دار تبدیل می‌شود
function AdminRedirect() {
  const params = useParams();
  const rest = params["*"] ? `/${params["*"]}` : "";
  return <Navigate to={`/${getStoredLang()}/admin${rest}`} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${getStoredLang()}/home`} replace />} />
      <Route path="/admin/*" element={<AdminRedirect />} />

      <Route path="/:lang" element={<LangGuard />}>
        <Route index element={<Navigate to="home" replace />} />

        <Route path="admin">
          <Route index element={<AdminEntry />} />
          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="employers" element={<UsersPage key="employer" role="employer" />} />
              <Route path="freelancers" element={<UsersPage key="freelancer" role="freelancer" />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="requests" element={<RequestsPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="stats" element={<StatsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Route>

        <Route element={<MainLayout />}>
          <Route path="home" element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="jobs/:id" element={<JobDetails />} />
          <Route path="pricing" element={<Pricing />} />

          <Route element={<GuestOnly />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="register/details" element={<RegisterDetails />} />
            <Route path="verify-otp" element={<VerifyOTP />} />
          </Route>

          <Route path="choose-role" element={<ChooseRole />} />

          <Route element={<RequireAuth />}>
            <Route path="profile" element={<Profile />} />
            <Route path="edit-profile" element={<EditProfile />} />
            <Route path="chat" element={<Chat />} />
            <Route path="chat/:id" element={<Chat />} />
            <Route path="prepayment/:id" element={<Prepayment />} />
          </Route>

          <Route element={<RequireRole role="employer" />}>
            <Route path="create-project" element={<CreateProject />} />
            <Route path="employer" element={<EmployerPanel />} />
          </Route>

          <Route element={<RequireRole role="freelancer" />}>
            <Route path="complete-profile" element={<CompleteProfile />} />
            <Route path="my-requests" element={<MyRequests />} />
            <Route path="payment/:planId" element={<FakePayment />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}