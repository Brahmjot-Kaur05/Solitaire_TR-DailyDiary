import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "./SetPassword.module.css";

function SetPassword() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const location = useLocation();
    const navigate = useNavigate();

    const { name, email } = location.state || {};

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name || !email) {
            alert("Signup information is missing");
            navigate("/signup");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/users/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert("Account created successfully");

            navigate("/login");
        } catch (error) {
            alert("Unable to connect to server");
        }
    };

    return (
        <div className={styles.passwordPage}>
            <div className={styles.passwordCard}>
                <p className={styles.step}>
                    STEP 2 OF 2
                </p>

                <h1 className={styles.logo}>Findora</h1>

                <p className={styles.tagline}>
                    Lost something? Found here.
                </p>

                <div className={styles.heading}>
                    <h2>Set your password</h2>

                    <p>
                        Choose a password to complete your
                        Findora account.
                    </p>
                </div>

                <div className={styles.accountInfo}>
                    <span>Creating account for</span>
                    <strong>{email}</strong>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>
                        Password
                    </label>

                    <input
                        type="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        minLength={6}
                        required
                    />

                    <label>
                        Confirm Password
                    </label>

                    <input
                        type="password"
                        placeholder="Enter password again"
                        value={confirmPassword}
                        onChange={(e) =>
                            setConfirmPassword(
                                e.target.value
                            )
                        }
                        minLength={6}
                        required
                    />

                    <p className={styles.passwordHint}>
                        Password must contain at least 6
                        characters.
                    </p>

                    <button type="submit">
                        Create Account
                    </button>
                </form>

                <button
                    className={styles.backButton}
                    onClick={() => navigate("/signup")}
                >
                    ← Back to Signup
                </button>
            </div>
        </div>
    );
}

export default SetPassword;