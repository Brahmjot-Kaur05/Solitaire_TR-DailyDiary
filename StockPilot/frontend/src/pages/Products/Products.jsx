
import { useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./Products.module.css";

const initialForm = {
    name: "",
    sku: "",
    category: "",
    purchasePrice: "",
    sellingPrice: "",
    quantity: "",
    reorderLevel: "10"
};

function Products() {
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState({ ...initialForm });
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const fetchProducts = async () => {
        try {
            setLoading(true);

            const response = await api.get("/products");

            const productData = Array.isArray(response.data)
                ? response.data
                : response.data?.products ||
                  response.data?.data ||
                  [];

            setProducts(
                Array.isArray(productData) ? productData : []
            );
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load products. Please check the server."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previousForm) => ({
            ...previousForm,
            [name]: value
        }));
    };

    const resetForm = () => {
        setForm({ ...initialForm });
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage("");

        if (
            !form.name.trim() ||
            !form.sku.trim() ||
            !form.category.trim()
        ) {
            setMessage("Please fill in all product details.");
            setMessageType("error");
            return;
        }

        if (
            form.purchasePrice === "" ||
            form.sellingPrice === "" ||
            form.quantity === "" ||
            form.reorderLevel === ""
        ) {
            setMessage("Please fill in all numeric fields.");
            setMessageType("error");
            return;
        }

        const purchasePrice = Number(form.purchasePrice);
        const sellingPrice = Number(form.sellingPrice);
        const quantity = Number(form.quantity);
        const reorderLevel = Number(form.reorderLevel);

        if (
            !Number.isFinite(purchasePrice) ||
            !Number.isFinite(sellingPrice) ||
            !Number.isFinite(quantity) ||
            !Number.isFinite(reorderLevel)
        ) {
            setMessage("Please enter valid numeric values.");
            setMessageType("error");
            return;
        }

        if (
            purchasePrice < 0 ||
            sellingPrice < 0 ||
            quantity < 0 ||
            reorderLevel < 0
        ) {
            setMessage("Values cannot be negative.");
            setMessageType("error");
            return;
        }

        if (
            !Number.isInteger(quantity) ||
            !Number.isInteger(reorderLevel)
        ) {
            setMessage(
                "Quantity and reorder level must be whole numbers."
            );
            setMessageType("error");
            return;
        }

        if (sellingPrice < purchasePrice) {
            setMessage(
                "Selling price should not be lower than purchase price."
            );
            setMessageType("error");
            return;
        }

        const normalizedSKU = form.sku.trim().toLowerCase();

        const duplicateSKU = products.some(
            (product) =>
                String(product.sku || "").trim().toLowerCase() ===
                    normalizedSKU &&
                product._id !== editingId
        );

        if (duplicateSKU) {
            setMessage("A product with this SKU already exists.");
            setMessageType("error");
            return;
        }

        const payload = {
            name: form.name.trim(),
            sku: form.sku.trim(),
            category: form.category.trim(),
            purchasePrice,
            sellingPrice,
            quantity,
            reorderLevel
        };

        try {
            setSaving(true);

            if (editingId) {
                await api.put(`/products/${editingId}`, payload);

                setMessage("Product updated successfully!");
            } else {
                await api.post("/products", payload);

                setMessage("Product added successfully!");
            }

            setMessageType("success");
            resetForm();

            await fetchProducts();
        } catch (error) {
            setMessage(
                error.response?.data?.error ||
                error.response?.data?.message ||
                `Unable to ${editingId ? "update" : "add"} product.`
            );
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (product) => {
        setEditingId(product._id);

        setForm({
            name: product.name || "",
            sku: product.sku || "",
            category: product.category || "",
            purchasePrice: String(product.purchasePrice ?? ""),
            sellingPrice: String(product.sellingPrice ?? ""),
            quantity: String(product.quantity ?? ""),
            reorderLevel: String(product.reorderLevel ?? 10)
        });

        setMessage("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (product) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        setMessage("");

        try {
            setDeletingId(product._id);

            await api.delete(`/products/${product._id}`);

            if (editingId === product._id) {
                resetForm();
            }

            setMessage("Product deleted successfully!");
            setMessageType("success");

            await fetchProducts();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to delete product."
            );
            setMessageType("error");
        } finally {
            setDeletingId(null);
        }
    };

    const filteredProducts = products.filter((product) => {
        const query = search.trim().toLowerCase();

        return (
            String(product.name || "").toLowerCase().includes(query) ||
            String(product.sku || "").toLowerCase().includes(query) ||
            String(product.category || "").toLowerCase().includes(query)
        );
    });

    const lowStockCount = products.filter(
        (product) =>
            Number(product.quantity || 0) <=
            Number(product.reorderLevel ?? 10)
    ).length;

    const totalUnits = products.reduce(
        (total, product) =>
            total + Number(product.quantity || 0),
        0
    );

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <div>
                    <p className={styles.eyebrow}>
                        INVENTORY MANAGEMENT
                    </p>

                    <h1 className={styles.pageTitle}>Products</h1>

                    <p className={styles.pageDescription}>
                        Manage your products, stock levels and pricing.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    onClick={fetchProducts}
                    disabled={loading || saving || deletingId !== null}
                >
                    <span aria-hidden="true">↻</span>
                    Refresh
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
                        <span className={styles.statLabel}>
                            Total Products
                        </span>

                        <span
                            className={`${styles.statIcon} ${styles.blueIcon}`}
                        >
                            P
                        </span>
                    </div>

                    <h2 className={styles.statValue}>
                        {products.length}
                    </h2>

                    <p className={styles.statNote}>
                        Unique product entries
                    </p>
                </article>

                <article className={styles.statCard}>
                    <div className={styles.statTop}>
                        <span className={styles.statLabel}>
                            Total Stock Units
                        </span>

                        <span
                            className={`${styles.statIcon} ${styles.greenIcon}`}
                        >
                            S
                        </span>
                    </div>

                    <h2 className={styles.statValue}>
                        {totalUnits.toLocaleString("en-IN")}
                    </h2>

                    <p className={styles.statNote}>
                        Units across all products
                    </p>
                </article>

                <article className={styles.statCard}>
                    <div className={styles.statTop}>
                        <span className={styles.statLabel}>
                            Low Stock
                        </span>

                        <span
                            className={`${styles.statIcon} ${styles.orangeIcon}`}
                        >
                            !
                        </span>
                    </div>

                    <h2 className={styles.statValue}>
                        {lowStockCount}
                    </h2>

                    <p className={styles.statNote}>
                        Products at reorder level or below
                    </p>
                </article>
            </section>

            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>
                            {editingId ? "Edit Product" : "Add Product"}
                        </h2>

                        <p className={styles.sectionDescription}>
                            {editingId
                                ? "Update the selected product details."
                                : "Enter the details of your inventory item."}
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className={styles.productForm}
                >
                    <div className={styles.formField}>
                        <label htmlFor="name">Product Name</label>

                        <input
                            id="name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="e.g. Wireless Mouse"
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="sku">Unique ID</label>

                        <input
                            id="sku"
                            name="sku"
                            value={form.sku}
                            onChange={handleChange}
                            placeholder="e.g. ELEC-001"
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="category">Category</label>

                        <input
                            id="category"
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            placeholder="e.g. Electronics"
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="purchasePrice">
                            Purchase Price (₹)
                        </label>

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
                        <label htmlFor="sellingPrice">
                            Selling Price (₹)
                        </label>

                        <input
                            id="sellingPrice"
                            name="sellingPrice"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.sellingPrice}
                            onChange={handleChange}
                            placeholder="0.00"
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="quantity">
                            Opening Quantity
                        </label>

                        <input
                            id="quantity"
                            name="quantity"
                            type="number"
                            min="0"
                            step="1"
                            value={form.quantity}
                            onChange={handleChange}
                            placeholder="e.g. 25"
                            required
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="reorderLevel">
                            Reorder Level
                        </label>

                        <input
                            id="reorderLevel"
                            name="reorderLevel"
                            type="number"
                            min="0"
                            step="1"
                            value={form.reorderLevel}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className={styles.formActions}>
                        <button
                            type="button"
                            className={styles.clearButton}
                            onClick={() => {
                                resetForm();
                                setMessage("");
                            }}
                            disabled={saving}
                        >
                            {editingId ? "Cancel Edit" : "Clear Form"}
                        </button>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={saving}
                        >
                            {saving
                                ? editingId
                                    ? "Updating Product..."
                                    : "Adding Product..."
                                : editingId
                                    ? "Save Changes"
                                    : "+ Add Product"}
                        </button>
                    </div>
                </form>
            </section>

            <section className={styles.contentCard}>
                <div className={styles.tableHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>
                            Product Inventory
                        </h2>

                        <p className={styles.sectionDescription}>
                            {filteredProducts.length} product(s) displayed
                        </p>
                    </div>

                    <input
                        type="search"
                        className={styles.searchInput}
                        placeholder="Search name, SKU or category..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Search products"
                    />
                </div>

                {loading ? (
                    <div className={styles.stateMessage}>
                        <span className={styles.loader} />
                        <p>Loading products...</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className={styles.stateMessage}>
                        <div className={styles.emptyIcon}>P</div>

                        <h3>
                            {products.length === 0
                                ? "No products yet"
                                : "No matching products"}
                        </h3>

                        <p>
                            {products.length === 0
                                ? "Add your first product using the form above."
                                : "Try another product name, SKU or category."}
                        </p>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.productTable}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Unique ID</th>
                                    <th>Category</th>
                                    <th>Purchase Price</th>
                                    <th>Selling Price</th>
                                    <th>Quantity</th>
                                    <th>Stock Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => {
                                    const isLowStock =
                                        Number(product.quantity || 0) <=
                                        Number(product.reorderLevel ?? 10);

                                    return (
                                        <tr key={product._id}>
                                            <td>
                                                <span className={styles.productName}>
                                                    {product.name}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={styles.skuText}>
                                                    {product.sku}
                                                </span>
                                            </td>

                                            <td>{product.category}</td>

                                            <td>
                                                {formatCurrency(
                                                    product.purchasePrice
                                                )}
                                            </td>

                                            <td>
                                                {formatCurrency(
                                                    product.sellingPrice
                                                )}
                                            </td>

                                            <td>
                                                <strong>
                                                    {product.quantity}
                                                </strong>
                                            </td>

                                            <td>
                                                <span
                                                    className={`${styles.stockBadge} ${
                                                        isLowStock
                                                            ? styles.lowStock
                                                            : styles.inStock
                                                    }`}
                                                >
                                                    {isLowStock
                                                        ? "Low Stock"
                                                        : "In Stock"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className={styles.actionButtons}>
                                                    <button
                                                        type="button"
                                                        className={styles.editButton}
                                                        onClick={() =>
                                                            handleEdit(product)
                                                        }
                                                        disabled={
                                                            saving ||
                                                            deletingId !== null
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={styles.deleteButton}
                                                        onClick={() =>
                                                            handleDelete(product)
                                                        }
                                                        disabled={
                                                            saving ||
                                                            deletingId !== null
                                                        }
                                                    >
                                                        {deletingId === product._id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}

export default Products;
