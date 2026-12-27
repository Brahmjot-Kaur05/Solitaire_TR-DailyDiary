import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./AdminLogin.module.css";

function AdminLogin() {
    const [adminId, setAdminId] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        adminId,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            localStorage.setItem("adminToken", data.token);

            alert("Admin login successful");

            navigate("/admin-dashboard");
        } catch (error) {
            alert("Unable to connect to server");
        }
    };

    return (
        <div className={styles.adminPage}>
            <div className={styles.adminCard}>
                <h1 className={styles.logo}>Findora</h1>

                <p className={styles.tagline}>
                    Lost something? Found here.
                </p>

                <h2>Admin Login</h2>

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Admin ID"
                        value={adminId}
                        onChange={(e) => setAdminId(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">
                        Login
                    </button>
                </form>

                <p className={styles.userText}>
                    Are you a user?{" "}
                    <Link to="/login">User Login</Link>
                </p>
            </div>
        </div>
    );
}

export default AdminLogin;