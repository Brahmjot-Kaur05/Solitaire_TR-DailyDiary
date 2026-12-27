import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Signup.module.css";

function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        navigate("/set-password", {
            state: {
                name: name.trim(),
                email: email.trim()
            }
        });
    };

    return (
        <div className={styles.signupPage}>
            <div className={styles.signupCard}>
                <p className={styles.step}>
                    STEP 1 OF 2
                </p>

                <h1 className={styles.logo}>Findora</h1>

                <p className={styles.tagline}>
                    Lost something? Found here.
                </p>

                <div className={styles.heading}>
                    <h2>Create your account</h2>

                    <p>
                        Join Findora to report and find lost
                        belongings around campus.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>
                        Full Name
                    </label>

                    <input
                        type="text"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                        required
                    />

                    <label>
                        Email Address
                    </label>

                    <input
                        type="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        required
                    />

                    <button type="submit">
                        Continue
                    </button>
                </form>

                <p className={styles.loginText}>
                    Already have an account?{" "}
                    <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}

export default Signup;