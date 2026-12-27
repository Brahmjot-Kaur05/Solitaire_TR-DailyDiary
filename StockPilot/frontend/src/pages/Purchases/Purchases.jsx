
import { useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./Purchases.module.css";

const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const initialForm = {
    supplier: "",
    product: "",
    quantity: "",
    purchasePrice: "",
    purchaseDate: getToday()
};

function Purchases() {
    const [purchases, setPurchases] = useState([]);
    const [products, setProducts] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [search, setSearch] = useState("");

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);

    const fetchData = async () => {
        try {
            setLoading(true);
            setMessage("");

            const [purchaseResponse, productResponse, supplierResponse] =
                await Promise.all([
                    api.get("/purchases"),
                    api.get("/products"),
                    api.get("/suppliers")
                ]);

            setPurchases(purchaseResponse.data);
            setProducts(productResponse.data);
            setSuppliers(
                supplierResponse.data.filter(
                    (supplier) => supplier.status === "Active"
                )
            );
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load purchase data. Please check the server."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previousForm) => {
            const updatedForm = {
                ...previousForm,
                [name]: value
            };

            if (name === "product") {
                const selectedProduct = products.find(
                    (item) => item._id === value
                );

                updatedForm.purchasePrice = selectedProduct
                    ? String(selectedProduct.purchasePrice)
                    : "";
            }

            return updatedForm;
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage("");

        if (!form.supplier || !form.product) {
            setMessage("Please select a supplier and product.");
            setMessageType("error");
            return;
        }

        if (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 1) {
            setMessage("Quantity must be a positive whole number.");
            setMessageType("error");
            return;
        }

        if (form.purchasePrice === "" || Number(form.purchasePrice) < 0) {
            setMessage("Please enter a valid purchase price.");
            setMessageType("error");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                supplier: form.supplier,
                product: form.product,
                quantity: Number(form.quantity),
                purchasePrice: Number(form.purchasePrice),
                purchaseDate: form.purchaseDate
            };

            const response = await api.post("/purchases", payload);

            setMessage(
                response.data.message || "Purchase added successfully!"
            );
            setMessageType("success");
            setForm({ ...initialForm, purchaseDate: getToday() });

            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to save purchase. Please try again."
            );
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    const selectedProduct = products.find(
        (product) => product._id === form.product
    );

    const totalAmount =
        Number(form.quantity) > 0 && Number(form.purchasePrice) >= 0
            ? Number(form.quantity) * Number(form.purchasePrice)
            : 0;

    const totalSpent = purchases.reduce(
        (total, purchase) => total + (Number(purchase.totalAmount) || 0),
        0
    );

    const totalUnitsPurchased = purchases.reduce(
        (total, purchase) => total + (Number(purchase.quantity) || 0),
        0
    );

    const filteredPurchases = purchases.filter((purchase) => {
        const query = search.toLowerCase();

        return (
            (purchase.product?.name || "").toLowerCase().includes(query) ||
            (purchase.product?.sku || "").toLowerCase().includes(query) ||
            (purchase.supplier?.companyName || "").toLowerCase().includes(query)
        );
    });

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <div>
                    <p className={styles.eyebrow}>INVENTORY MANAGEMENT</p>
                    <h1 className={styles.pageTitle}>Purchase Management</h1>
                    <p className={styles.pageDescription}>
                        Record purchases from suppliers and track incoming stock.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    onClick={fetchData}
                    disabled={loading}
                >
                    <span aria-hidden="true">↻</span> Refresh
                </button>
            </header>

            {message && (
                <div
                    className={`${styles.message} ${
                        messageType === "error"
                            ? styles.errorMessage
                            : styles.successMessage
                    }`}
                    role="status"
                >
                    <span>{message}</span>
                    <button
                        type="button"
                        className={styles.dismissButton}
                        onClick={() => setMessage("")}
                        aria-label="Dismiss message"
                    >
                        ×
                    </button>
                </div>
            )}

            <section className={styles.statsGrid}>
                <article className={styles.statCard}>
                    <div className={styles.statTop}>
                        <span className={styles.statLabel}>Total Purchases</span>
                        <span className={`${styles.statIcon} ${styles.blueIcon}`}>
                            P
                        </span>
                    </div>
                    <h2 className={styles.statValue}>{purchases.length}</h2>
                    <p className={styles.statNote}>Recorded purchase entries</p>
                </article>

                <article className={styles.statCard}>
                    <div className={styles.statTop}>
                        <span className={styles.statLabel}>Units Purchased</span>
                        <span className={`${styles.statIcon} ${styles.greenIcon}`}>
                            Q
                        </span>
                    </div>
                    <h2 className={styles.statValue}>
                        {totalUnitsPurchased.toLocaleString("en-IN")}
                    </h2>
                    <p className={styles.statNote}>Units across all purchases</p>
                </article>

                <article className={styles.statCard}>
                    <div className={styles.statTop}>
                        <span className={styles.statLabel}>Total Purchase Value</span>
                        <span className={`${styles.statIcon} ${styles.orangeIcon}`}>
                            ₹
                        </span>
                    </div>
                    <h2 className={styles.statValue}>
                        {formatCurrency(totalSpent)}
                    </h2>
                    <p className={styles.statNote}>Combined purchase amount</p>
                </article>
            </section>

            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>Record a Purchase</h2>
                        <p className={styles.sectionDescription}>
                            Select a supplier and product, then enter purchase details.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className={styles.purchaseForm}>
                    <div className={styles.formField}>
                        <label htmlFor="supplier">Supplier</label>
                        <select
                            id="supplier"
                            name="supplier"
                            value={form.supplier}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select supplier</option>
                            {suppliers.map((supplier) => (
                                <option key={supplier._id} value={supplier._id}>
                                    {supplier.companyName}
                                </option>
                            ))}
                        </select>
                        {suppliers.length === 0 && (
                            <small>Add an active supplier first.</small>
                        )}
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="product">Product</label>
                        <select
                            id="product"
                            name="product"
                            value={form.product}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select product</option>
                            {products.map((product) => (
                                <option key={product._id} value={product._id}>
                                    {product.name} ({product.sku})
                                </option>
                            ))}
                        </select>
                        {products.length === 0 && (
                            <small>Add a product first.</small>
                        )}
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="quantity">Quantity</label>
                        <input
                            id="quantity"
                            name="quantity"
                            type="number"
                            min="1"
                            step="1"
                            value={form.quantity}
                            onChange={handleChange}
                            placeholder="e.g. 10"
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="purchasePrice">Unit Purchase Price (₹)</label>
                        <input
                            id="purchasePrice"
                            name="purchasePrice"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.purchasePrice}
                            onChange={handleChange}
                            placeholder="0.00"
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="purchaseDate">Purchase Date</label>
                        <input
                            id="purchaseDate"
                            name="purchaseDate"
                            type="date"
                            value={form.purchaseDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className={styles.totalPreview}>
                        <span>Calculated Total</span>
                        <strong>{formatCurrency(totalAmount)}</strong>
                        {selectedProduct && (
                            <small>Current stock: {selectedProduct.quantity}</small>
                        )}
                    </div>

                    <div className={styles.formActions}>
                        <button
                            type="button"
                            className={styles.clearButton}
                            onClick={() =>
                                setForm({ ...initialForm, purchaseDate: getToday() })
                            }
                            disabled={saving}
                        >
                            Clear Form
                        </button>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={saving || suppliers.length === 0 || products.length === 0}
                        >
                            {saving ? "Saving Purchase..." : "+ Record Purchase"}
                        </button>
                    </div>
                </form>
            </section>

            <section className={styles.contentCard}>
                <div className={styles.tableHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>Purchase History</h2>
                        <p className={styles.sectionDescription}>
                            {filteredPurchases.length} purchase(s) displayed
                        </p>
                    </div>

                    <input
                        type="search"
                        className={styles.searchInput}
                        placeholder="Search product or supplier..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Search purchases"
                    />
                </div>

                {loading ? (
                    <div className={styles.stateMessage}>
                        <span className={styles.loader} />
                        <p>Loading purchases...</p>
                    </div>
                ) : filteredPurchases.length === 0 ? (
                    <div className={styles.stateMessage}>
                        <div className={styles.emptyIcon}>P</div>
                        <h3>
                            {purchases.length === 0
                                ? "No purchases yet"
                                : "No matching purchases"}
                        </h3>
                        <p>
                            {purchases.length === 0
                                ? "Record your first purchase using the form above."
                                : "Try another product or supplier name."}
                        </p>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.purchaseTable}>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Product</th>
                                    <th>Unique ID</th>
                                    <th>Supplier</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPurchases.map((purchase) => (
                                    <tr key={purchase._id}>
                                        <td>
                                            {purchase.purchaseDate
                                                ? new Date(purchase.purchaseDate).toLocaleDateString("en-IN")
                                                : "—"}
                                        </td>
                                        <td>
                                            <span className={styles.productName}>
                                                {purchase.product?.name || "Product unavailable"}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={styles.skuText}>
                                                {purchase.product?.sku || "—"}
                                            </span>
                                        </td>
                                        <td>{purchase.supplier?.companyName || "Supplier unavailable"}</td>
                                        <td><strong>{purchase.quantity}</strong></td>
                                        <td>{formatCurrency(purchase.purchasePrice)}</td>
                                        <td><strong>{formatCurrency(purchase.totalAmount)}</strong></td>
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

export default Purchases;
