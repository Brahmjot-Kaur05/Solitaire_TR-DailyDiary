
import { useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./Inventory.module.css";

function Inventory() {
    const [products, setProducts] = useState([]);
    const [summary, setSummary] = useState({
        totalProducts: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        totalStockValue: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const fetchInventory = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/inventory");
            const data = response.data;

            setProducts(
                Array.isArray(data.products) ? data.products : []
            );

            setSummary(
                data.summary || {
                    totalProducts: 0,
                    lowStockCount: 0,
                    outOfStockCount: 0,
                    totalStockValue: 0
                }
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load inventory. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const filteredProducts = products.filter((product) => {
        const searchText = search.toLowerCase();

        return (
            product.name?.toLowerCase().includes(searchText) ||
            product.sku?.toLowerCase().includes(searchText)
        );
    });


const getStockStatus = (product) => {
    const quantity = Number(product.quantity) || 0;
    const threshold = Number(product.reorderLevel ?? 10);

    if (quantity <= 0) {
        return {
            label: "Out of Stock",
            className: "outOfStock"
        };
    }

    if (quantity <= threshold) {
        return {
            label: "Low Stock",
            className: "lowStock"
        };
    }

    return {
        label: "In Stock",
        className: "inStock"
    };
};


    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <p className={styles.eyebrow}>
                        INVENTORY MANAGEMENT
                    </p>

                    <h1 className={styles.pageTitle}>
                        Inventory
                    </h1>

                    <p className={styles.pageDescription}>
                        Monitor stock levels and identify products that need
                        replenishment.
                    </p>
                </div>

                <button
                    className={styles.refreshButton}
                    onClick={fetchInventory}
                    disabled={loading}
                >
                    <span aria-hidden="true">↻</span>
                    Refresh
                </button>
            </div>

            {error && (
                <div className={styles.errorMessage}>
                    {error}
                </div>
            )}

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <p className={styles.statLabel}>
                        Total Products
                    </p>

                    <h2 className={styles.statValue}>
                        {summary.totalProducts}
                    </h2>

                    <p className={styles.statNote}>
                        Products tracked in inventory
                    </p>
                </div>

                <div className={styles.statCard}>
                    <p className={styles.statLabel}>
                        Low Stock
                    </p>

                    <h2 className={styles.statValue}>
                        {summary.lowStockCount}
                    </h2>

                    <p className={styles.statNote}>
                        Products requiring attention
                    </p>
                </div>

                <div className={styles.statCard}>
                    <p className={styles.statLabel}>
                        Out of Stock
                    </p>

                    <h2 className={styles.statValue}>
                        {summary.outOfStockCount}
                    </h2>

                    <p className={styles.statNote}>
                        Products currently unavailable
                    </p>
                </div>

                <div className={styles.statCard}>
                    <p className={styles.statLabel}>
                        Total Stock Value
                    </p>

                    <h2 className={styles.statValue}>
                        ₹{Number(summary.totalStockValue || 0)
                            .toLocaleString("en-IN")}
                    </h2>

                    <p className={styles.statNote}>
                        Value of current inventory
                    </p>
                </div>
            </div>

            <div className={styles.contentCard}>
                <div className={styles.tableHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>
                            Stock Overview
                        </h2>

                        <p className={styles.sectionDescription}>
                            Check the available quantity and stock status of
                            each product.
                        </p>
                    </div>

                    <input
                        type="text"
                        className={styles.searchInput}
                        placeholder="Search by name or SKU..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />
                </div>

                {loading ? (
                    <div className={styles.stateMessage}>
                        <div className={styles.loader}></div>
                        <p>Loading inventory...</p>
                    </div>
                ) : error ? (
                    <div className={styles.stateMessage}>
                        <h3>Inventory could not be loaded</h3>
                        <p>
                            Check your backend server and try refreshing.
                        </p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className={styles.stateMessage}>
                        <div className={styles.emptyIcon}>!</div>

                        <h3>No products found</h3>

                        <p>
                            Try another search or add products to your
                            inventory first.
                        </p>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.inventoryTable}>
                            <thead>
                                <tr>
                                    <th>PRODUCT</th>
                                    <th>Unique ID</th>
                                    <th>QUANTITY</th>
                                    <th>SELLING PRICE</th>
                                    <th>STOCK VALUE</th>
                                    <th>STATUS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => {
                                    const status = getStockStatus(product);
                                    const quantity =
                                        Number(product.quantity) || 0;
                                    const price =
                                        Number(product.sellingPrice) || 0;

                                    return (
                                        <tr key={product._id}>
                                            <td className={styles.productName}>
                                                {product.name}
                                            </td>

                                            <td className={styles.skuText}>
                                                {product.sku || "—"}
                                            </td>

                                            <td>{quantity}</td>

                                            <td>
                                                ₹{price.toLocaleString("en-IN")}
                                            </td>

                                            <td className={styles.stockValue}>
                                                ₹{(quantity * price)
                                                    .toLocaleString("en-IN")}
                                            </td>

                                            <td>
                                                <span
                                                    className={`${styles.stockBadge} ${styles[status.className]}`}
                                                >
                                                    {status.label}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Inventory;
