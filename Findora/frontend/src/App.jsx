import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import Signup from "./pages/Signup/Signup";
import Login from "./pages/login/Login";
import SetPassword from "./pages/setPassword/SetPassword";
import AdminLogin from "./pages/adminLogin/AdminLogin";
import Home from "./pages/home/Home";
import PostItem from "./pages/postItem/PostItem";
import LostItems from "./pages/lostItems/LostItems";
import FoundItems from "./pages/foundItems/FoundItems";
import ItemDetails from "./pages/itemDetails/ItemDetails";
import UserDashboard from "./pages/userDashboard/UserDashboard";
import AdminRoute from "./components/AdminRoute";
import AdminDashboard from "./pages/adminDashboard/AdminDashboard";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Signup />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/set-password" element={<SetPassword />} />
                <Route path="/login" element={<Login />} />
                <Route path="/admin-login" element={<AdminLogin />} />

                <Route
                    path="/home"
                    element={
                        <ProtectedRoute>
                            <Home />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/post-item"
                    element={
                        <ProtectedRoute>
                            <PostItem />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/lost-items"
                    element={
                        <ProtectedRoute>
                            <LostItems />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/found-items"
                    element={
                        <ProtectedRoute>
                            <FoundItems />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/item/:id"
                    element={
                        <ProtectedRoute>
                            <ItemDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <UserDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin-dashboard"
                    element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;