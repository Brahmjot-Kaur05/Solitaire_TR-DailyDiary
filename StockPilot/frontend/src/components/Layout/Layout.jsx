
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import styles from "./Layout.module.css";

function Layout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    return (
        <div className={styles.appLayout}>
            <Sidebar />

            <div className={styles.mainArea}>
                <header className={styles.topbar}>
                    <div>
                        <p className={styles.topbarLabel}>BUSINESS WORKSPACE</p>
                        <p className={styles.topbarTitle}>
                            Inventory Management
                        </p>
                    </div>

                    <div className={styles.profile}>
                        <div className={styles.profileAvatar}>A</div>

                        <div className={styles.profileInfo}>
                            <strong>Administrator</strong>
                            <span>Workspace account</span>
                        </div>

                        <button
                            className={styles.logoutButton}
                            onClick={handleLogout}
                            type="button"
                        >
                            <span>↪</span>
                            Logout
                        </button>
                    </div>
                </header>

                <div className={styles.pageContent}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default Layout;
