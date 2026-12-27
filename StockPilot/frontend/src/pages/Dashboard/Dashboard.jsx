import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import styles from "./Dashboard.module.css";

function Dashboard() {
    const [products, setProducts] = useState([]);
    const [movements, setMovements] = useState([]);

    const [loading, setLoading] = useState(true);
    const [movementLoading, setMovementLoading] = useState(true);

    const [error, setError] = useState("");
    const [movementError, setMovementError] = useState("");

    const [suppliers, setSuppliers] = useState([]);
    const [purchases, setPurchases] = useState([]);
    const [sales, setSales] = useState([]);
    const [transactionStatsLoading, setTransactionStatsLoading] =
        useState(true);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = await api.get("/products");

                const productData = Array.isArray(response.data)
                    ? response.data
                    : response.data.products || [];

                setProducts(productData);
            } catch (error) {
                console.error("Unable to load products:", error);
                setError(
                    "Unable to load inventory. Check your backend server."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, []);

    useEffect(() => {
        const loadMovements = async () => {
            try {
                const response = await api.get("/stock-movements");

                setMovements(response.data.movements || []);
            } catch (error) {
                console.error("Unable to load stock movements:", error);
                setMovementError(
                    "Unable to load recent stock activity."
                );
            } finally {
                setMovementLoading(false);
            }
        };

        loadMovements();
    }, []);

    useEffect(() => {
        const loadTransactionStats = async () => {
            try {
                const results = await Promise.allSettled([
                    api.get("/suppliers"),
                    api.get("/purchases"),
                    api.get("/sales")
                ]);

                const getArray = (result, possibleKeys) => {
                    if (result.status !== "fulfilled") {
                        return [];
                    }

                    const data = result.value.data;

                    if (Array.isArray(data)) {
                        return data;
                    }

                    for (const key of possibleKeys) {
                        if (Array.isArray(data?.[key])) {
                            return data[key];
                        }
                    }

                    return [];
                };

                setSuppliers(
                    getArray(results[0], ["suppliers", "data"])
                );

                setPurchases(
                    getArray(results[1], ["purchases", "data"])
                );

                setSales(
                    getArray(results[2], ["sales", "data"])
                );
            } catch (error) {
                console.error(
                    "Unable to load business statistics:",
                    error
                );
            } finally {
                setTransactionStatsLoading(false);
            }
        };

        loadTransactionStats();
    }, []);

    const totalUnits = products.reduce(
        (total, product) =>
            total + Number(product.quantity || 0),
        0
    );

    const stockValue = products.reduce(
        (total, product) =>
            total +
            Number(product.quantity || 0) *
                Number(product.purchasePrice || 0),
        0
    );

    const lowStockProducts = products.filter((product) => {
        const quantity = Number(product.quantity || 0);
        const reorderLevel = Number(product.reorderLevel ?? 10);

        return quantity <= reorderLevel;
    });

    const currency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(Number(amount || 0));

    const recentProducts = [...products]
        .sort(
            (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
        )
        .slice(0, 5);

    const recentMovements = [...movements]
        .sort(
            (a, b) =>
                new Date(b.movementDate || b.createdAt || 0) -
                new Date(a.movementDate || a.createdAt || 0)
        )
        .slice(0, 5);

    return (
        <main className={styles.dashboard}>
            <header className={styles.heading}>
                <div>
                    <p className={styles.eyebrow}>OVERVIEW</p>

                    <h1>Dashboard</h1>

                    <p className={styles.subtitle}>
                        Here's an overview of your inventory.
                    </p>
                </div>

                <Link
                    to="/products"
                    className={styles.primaryButton}
                >
                    + Add Product
                </Link>
            </header>

            {error && (
                <div
                    className={styles.errorMessage}
                    role="alert"
                >
                    {error}
                </div>
            )}

            {/* Inventory Overview */}
            <section className={styles.overviewSection}>
                <div className={styles.overviewHeading}>
                    <div>
                        <h2>Inventory Overview</h2>
                        <p>
                            Monitor your stock and product performance.
                        </p>
                    </div>
                </div>

                <div className={styles.statsGrid}>
                    <article className={styles.statCard}>
                        <div className={styles.cardTop}>
                            <span className={styles.statLabel}>
                                Total Products
                            </span>

                            <span
                                className={`${styles.iconBox} ${styles.blue}`}
                            >
                                P
                            </span>
                        </div>

                        <h2>
                            {loading ? "—" : products.length}
                        </h2>

                        <p>Unique product entries</p>
                    </article>

                    <article className={styles.statCard}>
                        <div className={styles.cardTop}>
                            <span className={styles.statLabel}>
                                Total Stock Units
                            </span>

                            <span
                                className={`${styles.iconBox} ${styles.green}`}
                            >
                                S
                            </span>
                        </div>

                        <h2>
                            {loading
                                ? "—"
                                : totalUnits.toLocaleString("en-IN")}
                        </h2>

                        <p>Units across all products</p>
                    </article>

                    <article className={styles.statCard}>
                        <div className={styles.cardTop}>
                            <span className={styles.statLabel}>
                                Low Stock
                            </span>

                            <span
                                className={`${styles.iconBox} ${styles.orange}`}
                            >
                                !
                            </span>
                        </div>

                        <h2>
                            {loading ? "—" : lowStockProducts.length}
                        </h2>

                        <p>Products at or below reorder level</p>
                    </article>

                    <article className={styles.statCard}>
                        <div className={styles.cardTop}>
                            <span className={styles.statLabel}>
                                Stock Value
                            </span>

                            <span
                                className={`${styles.iconBox} ${styles.purple}`}
                            >
                                ₹
                            </span>
                        </div>

                        <h2>
                            {loading ? "—" : currency(stockValue)}
                        </h2>

                        <p>Estimated value at purchase cost</p>
                    </article>
                </div>
            </section>

            {/* Business Overview */}
            <section className={styles.businessSection}>
                <div className={styles.overviewHeading}>
                    <div>
                        <h2>Business Overview</h2>
                        <p>
                            Track your suppliers and business transactions.
                        </p>
                    </div>
                </div>

                <div className={styles.businessGrid}>
                    <article
                        className={`${styles.businessCard} ${styles.supplierCard}`}
                    >
                        <div
                            className={`${styles.businessIcon} ${styles.supplierIcon}`}
                        >
                            <span>🏢</span>
                        </div>

                        <div className={styles.businessInfo}>
                            <p>Total Suppliers</p>

                            <h3>
                                {transactionStatsLoading
                                    ? "—"
                                    : suppliers.length}
                            </h3>

                            <span>Registered suppliers</span>
                        </div>
                    </article>

                    <article
                        className={`${styles.businessCard} ${styles.purchaseCard}`}
                    >
                        <div
                            className={`${styles.businessIcon} ${styles.purchaseIcon}`}
                        >
                            <span>📦</span>
                        </div>

                        <div className={styles.businessInfo}>
                            <p>Total Purchases</p>

                            <h3>
                                {transactionStatsLoading
                                    ? "—"
                                    : purchases.length}
                            </h3>

                            <span>Recorded purchase entries</span>
                        </div>
                    </article>

                    <article
                        className={`${styles.businessCard} ${styles.salesCard}`}
                    >
                        <div
                            className={`${styles.businessIcon} ${styles.salesIcon}`}
                        >
                            <span>🛒</span>
                        </div>

                        <div className={styles.businessInfo}>
                            <p>Total Sales</p>

                            <h3>
                                {transactionStatsLoading
                                    ? "—"
                                    : sales.length}
                            </h3>

                            <span>Recorded sales entries</span>
                        </div>
                    </article>
                </div>
            </section>

            {/* Low Stock Alerts */}
            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2>Low Stock Alerts</h2>
                        <p>
                            Products that may need replenishment.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className={styles.textLink}
                    >
                        View products →
                    </Link>
                </div>

                {loading ? (
                    <p className={styles.stateText}>
                        Loading inventory...
                    </p>
                ) : error ? (
                    <p className={styles.stateText}>
                        Inventory data is currently unavailable.
                    </p>
                ) : lowStockProducts.length === 0 ? (
                    <div className={styles.emptyState}>
                        <span className={styles.successMark}>✓</span>

                        <div>
                            <strong>All good for now</strong>

                            <p>
                                No products are currently at or below
                                their reorder levels.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Available</th>
                                    <th>Reorder Level</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {lowStockProducts
                                    .slice(0, 5)
                                    .map((product) => (
                                        <tr key={product._id}>
                                            <td>{product.name}</td>
                                            <td>{product.sku || "—"}</td>
                                            <td>{product.quantity}</td>
                                            <td>
                                                {product.reorderLevel ?? 10}
                                            </td>
                                            <td>
                                                <span
                                                    className={styles.lowBadge}
                                                >
                                                    Low Stock
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Recently Added Products */}
            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2>Recently Added Products</h2>
                        <p>Your latest inventory entries.</p>
                    </div>

                    <Link
                        to="/products"
                        className={styles.textLink}
                    >
                        Manage products →
                    </Link>
                </div>

                {loading ? (
                    <p className={styles.stateText}>
                        Loading products...
                    </p>
                ) : error ? (
                    <p className={styles.stateText}>
                        Product data is currently unavailable.
                    </p>
                ) : products.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div>
                            <strong>No products added yet</strong>

                            <p>
                                Add your first inventory item to get started.
                            </p>
                        </div>

                        <Link
                            to="/products"
                            className={styles.primaryButton}
                        >
                            Add Product
                        </Link>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Category</th>
                                    <th>Quantity</th>
                                    <th>Selling Price</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentProducts.map((product) => (
                                    <tr key={product._id}>
                                        <td>{product.name}</td>
                                        <td>{product.sku || "—"}</td>
                                        <td>{product.category || "—"}</td>
                                        <td>{product.quantity}</td>
                                        <td>
                                            {currency(product.sellingPrice)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Recent Stock Activity */}
            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2>Recent Stock Activity</h2>
                        <p>
                            Latest stock additions, deductions and adjustments.
                        </p>
                    </div>

                    <Link
                        to="/stock-movements"
                        className={styles.textLink}
                    >
                        View all →
                    </Link>
                </div>

                {movementLoading ? (
                    <p className={styles.stateText}>
                        Loading stock activity...
                    </p>
                ) : movementError ? (
                    <p className={styles.stateText}>
                        {movementError}
                    </p>
                ) : recentMovements.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div>
                            <strong>No stock activity yet</strong>

                            <p>
                                New purchase, sale and stock adjustment
                                movements will appear here.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Unique ID</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>Reference</th>
                                    <th>Reason</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentMovements.map((movement) => (
                                    <tr key={movement._id}>
                                        <td>
                                            {movement.product?.name ||
                                                "Deleted product"}
                                        </td>

                                        <td>
                                            {movement.product?.sku || "—"}
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    movement.movementType === "IN"
                                                        ? styles.movementIn
                                                        : styles.movementOut
                                                }
                                            >
                                                {movement.movementType || "—"}
                                            </span>
                                        </td>

                                        <td>{movement.quantity ?? "—"}</td>

                                        <td>
                                            {movement.referenceType || "—"}
                                        </td>

                                        <td>
                                            {movement.reason?.trim() || "—"}
                                        </td>

                                        <td>
                                            {movement.movementDate
                                                ? new Date(
                                                      movement.movementDate
                                                  ).toLocaleDateString("en-IN")
                                                : "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}

export default Dashboard;
