
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes
} from "react-router-dom";

import Layout from "./components/Layout/Layout";
import Login from "./pages/Login/Login";

import Dashboard from "./pages/Dashboard/Dashboard";
import Products from "./pages/Products/Products";
import Suppliers from "./pages/Suppliers/Suppliers";
import Purchases from "./pages/Purchases/Purchases";
import Sales from "./pages/Sales/Sales";
import Inventory from "./pages/Inventory/Inventory";
import StockMovements from "./pages/StockMovements/StockMovements";
import Reports from "./pages/Reports/Reports";
import AIAssistant from "./pages/AIAssistant/AIAssistant";

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/suppliers" element={<Suppliers />} />
                    <Route path="/purchases" element={<Purchases />} />
                    <Route path="/sales" element={<Sales />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/ai-assistant" element={<AIAssistant />} />
                    <Route path="/stock-movements" element={<StockMovements />} />
                    <Route path="/reports" element={<Reports />} />
                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
