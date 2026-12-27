
import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./StockMovements.module.css";

const initialForm = {
    product: "",
    movementType: "IN",
    quantity: "1",
    reason: "",
    movementDate: new Date().toLocaleDateString("en-CA")
};

function StockMovements() {
    const [movements, setMovements] = useState([]);
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [loading, setLoading] = useState(true);
    const [productsLoading, setProductsLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchMovements = useCallback(async () => {
        try {
            const response = await api.get("/stock-movements");
            setMovements(response.data.movements || []);
            setError("");
        } catch (error) {
            console.error("Stock movements error:", error);
            setError("Unable to load stock movement history.");
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchProducts = useCallback(async () => {
        try {
            const response = await api.get("/products");

            const productList = Array.isArray(response.data)
                ? response.data
                : response.data.products || [];

            setProducts(productList);
        } catch (error) {
            console.error("Products error:", error);
            setFormError("Unable to load products. Please refresh the page.");
        } finally {
            setProductsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMovements();
        fetchProducts();
    }, [fetchMovements, fetchProducts]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setFormError("");
        setSuccess("");
    };

    const selectedProduct = products.find(
        (product) => product._id === form.product
    );

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError("");
        setSuccess("");

        const quantity = Number(form.quantity);

        if (!form.product) {
            setFormError("Please select a product.");
            return;
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            setFormError("Quantity must be a positive whole number.");
            return;
        }

        if (!form.reason.trim()) {
            setFormError("Please enter the adjustment reason.");
            return;
        }

        if (
            form.movementType === "OUT" &&
            quantity > Number(selectedProduct?.quantity ?? 0)
        ) {
            setFormError("Quantity cannot exceed the available stock.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await api.post(
                "/stock-movements/adjustment",
                {
                    product: form.product,
                    movementType: form.movementType,
                    quantity,
                    reason: form.reason.trim(),
                    movementDate: form.movementDate
                }
            );

            setSuccess(
                response.data.message || "Stock adjusted successfully."
            );

            setForm({
                ...initialForm,
                movementDate: new Date().toLocaleDateString("en-CA")
            });

            await Promise.all([
                fetchMovements(),
                fetchProducts()
            ]);
        } catch (error) {
            console.error("Stock adjustment error:", error);

            setFormError(
                error.response?.data?.message ||
                "Unable to adjust stock. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "—"
            : parsedDate.toLocaleDateString("en-IN");
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1>Stock Movements</h1>
                    <p>Adjust inventory and track stock additions and deductions.</p>
                </div>

                <div className={styles.count}>
                    Total Records: {movements.length}
                </div>
            </div>

            <div className={styles.card}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2>Manual Stock Adjustment</h2>
                        <p>Record stock corrections with a reason.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGrid}>
                        <div className={styles.field}>
                            <label htmlFor="product">Product</label>

                            <select
                                id="product"
                                name="product"
                                value={form.product}
                                onChange={handleChange}
                                required
                                disabled={productsLoading || submitting}
                            >
                                <option value="">
                                    {productsLoading
                                        ? "Loading products..."
                                        : "Select a product"}
                                </option>

                                {products.map((product) => (
                                    <option
                                        key={product._id}
                                        value={product._id}
                                    >
                                        {product.name} ({product.sku}) — Stock:{" "}
                                        {product.quantity}
                                    </option>
                                ))}
                            </select>

                            {selectedProduct && (
                                <small>
                                    Available stock: {selectedProduct.quantity}
                                </small>
                            )}
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="movementType">
                                Movement Type
                            </label>

                            <select
                                id="movementType"
                                name="movementType"
                                value={form.movementType}
                                onChange={handleChange}
                                disabled={submitting}
                            >
                                <option value="IN">Stock IN — Add</option>
                                <option value="OUT">Stock OUT — Deduct</option>
                            </select>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="quantity">Quantity</label>

                            <input
                                id="quantity"
                                name="quantity"
                                type="number"
                                min="1"
                                step="1"
                                value={form.quantity}
                                onChange={handleChange}
                                required
                                disabled={submitting}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="movementDate">Date</label>

                            <input
                                id="movementDate"
                                name="movementDate"
                                type="date"
                                value={form.movementDate}
                                onChange={handleChange}
                                required
                                disabled={submitting}
                            />
                        </div>

                        <div className={`${styles.field} ${styles.fullWidth}`}>
                            <label htmlFor="reason">Reason</label>

                            <textarea
                                id="reason"
                                name="reason"
                                value={form.reason}
                                onChange={handleChange}
                                placeholder="e.g. Physical stock correction or damaged items"
                                rows="3"
                                maxLength="300"
                                required
                                disabled={submitting}
                            />
                        </div>
                    </div>

                    {formError && (
                        <div className={styles.error} role="alert">
                            {formError}
                        </div>
                    )}

                    {success && (
                        <div className={styles.success} role="status">
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={submitting || productsLoading}
                    >
                        {submitting
                            ? "Saving..."
                            : `Record Stock ${form.movementType}`}
                    </button>
                </form>
            </div>

            <div className={styles.card}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2>Stock Movement History</h2>
                        <p>Purchase, sale and manual adjustment records.</p>
                    </div>

                    <button
                        type="button"
                        className={styles.refreshButton}
                        onClick={() => {
                            fetchMovements();
                            fetchProducts();
                        }}
                    >
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className={styles.error} role="alert">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className={styles.message}>
                        Loading stock history...
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Unique ID</th>
                                    <th>Movement</th>
                                    <th>Quantity</th>
                                    <th>Reference</th>
                                    <th>Reason</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {movements.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className={styles.empty}
                                        >
                                            No stock movements found.
                                        </td>
                                    </tr>
                                ) : (
                                    movements.map((movement) => (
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
                                                            ? styles.in
                                                            : styles.out
                                                    }
                                                >
                                                    {movement.movementType}
                                                </span>
                                            </td>

                                            <td>{movement.quantity}</td>
                                            <td>{movement.referenceType}</td>
                                            <td>{movement.reason || "—"}</td>
                                            <td>
                                                {formatDate(
                                                    movement.movementDate
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default StockMovements;
