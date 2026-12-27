import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";

const navigation = [
    {
        label: "OVERVIEW",
        items: [
            { name: "Dashboard", path: "/dashboard", icon: "▦" }
        ]
    },
    {
        label: "INVENTORY",
        items: [
            { name: "Products", path: "/products", icon: "□" },
            { name: "Suppliers", path: "/suppliers", icon: "♧" },
            { name: "Purchases", path: "/purchases", icon: "↗" },
            { name: "Sales", path: "/sales", icon: "↘" },
            { name: "Inventory", path: "/inventory", icon: "▦" },
            { name: "Stock Movements", path: "/stock-movements", icon: "⇄" },
            { name: "Reports", path: "/reports", icon: "▤" },
            { name: "AI Assistant", path: "/ai-assistant", icon:"✧"}
        ]
    }
];

function Sidebar() {
    return ( 
        <aside className={styles.sidebar}>
            <div className={styles.brand}>
                <div className={styles.brandIcon}>S</div>
                <div>
                    <h2>StockPilot</h2>
                    <p>INVENTORY ERP</p>
                </div>
            </div>

            <div className={styles.workspace}>
                <span className={styles.workspaceDot} />
                <div>
                    <p>Workspace</p>
                    <strong>My Business</strong>
                </div>
                <span className={styles.workspaceArrow}>⌄</span>
            </div>

            <nav className={styles.navigation}>
                {navigation.map((group) => (
                    <div className={styles.navGroup} key={group.label}>
                        <p className={styles.groupLabel}>{group.label}</p>

                        {group.items.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) =>
                                    `${styles.navLink} ${
                                        isActive ? styles.activeLink : ""
                                    }`
                                }
                            >
                                <span className={styles.navIcon}>
                                    {item.icon}
                                </span>
                                <span>{item.name}</span>
                            </NavLink>
                        ))}
                    </div>
                ))}
            </nav>

            <div className={styles.sidebarFooter}>
                <div className={styles.helpIcon}>?</div>
                <div>
                    <strong>Need help?</strong>
                    <p>Inventory management made simple.</p>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
