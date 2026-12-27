
import { useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./Sales.module.css";

function Sales() {
    const [products, setProducts] = useState([]);
    const [sales, setSales] = useState([]);

    const [product, setProduct] = useState("");
    const [quantity, setQuantity] = useState("1");
    const [saleDate, setSaleDate] = useState(
        new Date().toISOString().slice(0, 10)
    );

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const selectedProduct = products.find(
        (item) => item._id === product
    );

    const sellingPrice = selectedProduct
        ? Number(selectedProduct.sellingPrice)
        : 0;

    const totalAmount =
        Number(quantity) > 0
            ? Number((Number(quantity) * sellingPrice).toFixed(2))
            : 0;

    const totalSales = sales.reduce(
        (total, sale) => total + Number(sale.totalAmount || 0),
        0
    );

    const totalUnitsSold = sales.reduce(
        (total, sale) => total + Number(sale.quantity || 0),
        0
    );

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [productResponse, salesResponse] = await Promise.all([
                api.get("/products"),
                api.get("/sales")
            ]);

            setProducts(productResponse.data);
            setSales(salesResponse.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load sales data. Please check the backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setError("");

        if (!product) {
            setError("Please select a product.");
            return;
        }

        const selectedQuantity = Number(quantity);

        if (
            !Number.isInteger(selectedQuantity) ||
            selectedQuantity < 1
        ) {
            setError("Quantity must be a positive whole number.");
            return;
        }

        if (selectedQuantity > selectedProduct.quantity) {
            setError("Sale quantity exceeds available stock.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await api.post("/sales", {
                product,
                quantity: selectedQuantity,
                saleDate
            });

            await fetchData();

            setProduct("");
            setQuantity("1");
            setSaleDate(new Date().toISOString().slice(0, 10));

            setMessage(
                response.data.message || "Sale created successfully."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create sale."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const filteredSales = sales.filter((sale) => {
        const searchText = search.toLowerCase();

        return (
            (sale.product?.name || "").toLowerCase().includes(searchText) ||
            (sale.product?.sku || "").toLowerCase().includes(searchText)
        );
    });

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <p className={styles.eyebrow}>REVENUE MANAGEMENT</p>
                    <h1 className={styles.pageTitle}>Sales Management</h1>
                    <p className={styles.pageDescription}>
                        Record sales, manage stock and track sales history.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    onClick={fetchData}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {message && (
                <div className={styles.successMessage}>
                    {message}
                </div>
            )}

            {error && (
                <div className={styles.errorMessage}>
                    {error}
                </div>
            )}

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>Total Sales</span>
                    <strong className={styles.statValue}>
                        ₹{totalSales.toLocaleString("en-IN", {
                            maximumFractionDigits: 2
                        })}
                    </strong>
                    <span className={styles.statNote}>
                        All recorded sales
                    </span>
                </div>

                <div className={styles.statCard}>
                    <span className={styles.statLabel}>Units Sold</span>
                    <strong className={styles.statValue}>
                        {totalUnitsSold}
                    </strong>
                    <span className={styles.statNote}>
                        Total units across sales
                    </span>
                </div>

                <div className={styles.statCard}>
                    <span className={styles.statLabel}>Sales Records</span>
                    <strong className={styles.statValue}>
                        {sales.length}
                    </strong>
                    <span className={styles.statNote}>
                        Recorded transactions
                    </span>
                </div>
            </div>

            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>
                            Record a Sale
                        </h2>
                        <p className={styles.sectionDescription}>
                            Select a product and enter the quantity sold.
                        </p>
                    </div>
                </div>

                <form
                    className={styles.saleForm}
                    onSubmit={handleSubmit}
                >
                    <div className={styles.formField}>
                        <label htmlFor="saleProduct">Product</label>

                        <select
                            id="saleProduct"
                            value={product}
                            onChange={(event) => setProduct(event.target.value)}
                            required
                        >
                            <option value="">Select a product</option>

                            {products.map((item) => (
                                <option
                                    key={item._id}
                                    value={item._id}
                                    disabled={item.quantity < 1}
                                >
                                    {item.name} — Stock: {item.quantity}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="saleQuantity">Quantity</label>

                        <input
                            id="saleQuantity"
                            type="number"
                            min="1"
                            step="1"
                            max={selectedProduct?.quantity ?? undefined}
                            value={quantity}
                            onChange={(event) =>
                                setQuantity(event.target.value)
                            }
                            required
                        />

                        {selectedProduct && (
                            <small>
                                Available stock: {selectedProduct.quantity}
                            </small>
                        )}
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="sellingPrice">Selling Price / Unit</label>

                        <input
                            id="sellingPrice"
                            type="text"
                            value={`₹${sellingPrice.toLocaleString("en-IN")}`}
                            readOnly
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="saleDate">Sale Date</label>

                        <input
                            id="saleDate"
                            type="date"
                            value={saleDate}
                            max={new Date().toISOString().slice(0, 10)}
                            onChange={(event) =>
                                setSaleDate(event.target.value)
                            }
                            required
                        />
                    </div>

                    <div className={styles.totalBox}>
                        <span>Sale Total</span>
                        <strong>
                            ₹{totalAmount.toLocaleString("en-IN", {
                                maximumFractionDigits: 2
                            })}
                        </strong>
                    </div>

                    <div className={styles.formActions}>
                        <button
                            type="button"
                            className={styles.clearButton}
                            onClick={() => {
                                setProduct("");
                                setQuantity("1");
                                setSaleDate(
                                    new Date().toISOString().slice(0, 10)
                                );
                                setMessage("");
                                setError("");
                            }}
                        >
                            Clear
                        </button>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={submitting || loading}
                        >
                            {submitting ? "Processing..." : "Record Sale"}
                        </button>
                    </div>
                </form>
            </section>

            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>
                            Sales History
                        </h2>
                        <p className={styles.sectionDescription}>
                            Review previously recorded transactions.
                        </p>
                    </div>

                    <input
                        className={styles.searchInput}
                        type="search"
                        placeholder="Search product or SKU..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                {loading ? (
                    <p className={styles.stateMessage}>
                        Loading sales data...
                    </p>
                ) : filteredSales.length === 0 ? (
                    <p className={styles.stateMessage}>
                        {sales.length === 0
                            ? "No sales recorded yet."
                            : "No sales match your search."}
                    </p>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.salesTable}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Unique ID</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                    <th>Total</th>
                                    <th>Sale Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSales.map((sale) => (
                                    <tr key={sale._id}>
                                        <td>
                                            {sale.product?.name || "Product unavailable"}
                                        </td>
                                        <td>
                                            {sale.product?.sku || "—"}
                                        </td>
                                        <td>{sale.quantity}</td>
                                        <td>
                                            ₹{Number(sale.sellingPrice).toLocaleString("en-IN")}
                                        </td>
                                        <td className={styles.amount}>
                                            ₹{Number(sale.totalAmount).toLocaleString("en-IN", {
                                                maximumFractionDigits: 2
                                            })}
                                        </td>
                                        <td>
                                            {new Date(sale.saleDate).toLocaleDateString("en-IN")}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Sales;
