import { useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./Suppliers.module.css";

const initialForm = {
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: ""
};

function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const fetchSuppliers = async () => {
        try {
            setLoading(true);

            const response = await api.get("/suppliers");
            setSuppliers(response.data);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load suppliers. Please check the server."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previousForm) => ({
            ...previousForm,
            [name]: value
        }));
    };
    
    const handleSubmit = async (event) => {
        event.preventDefault();
        console.log("Supplier form submitted:", form);
        
        setMessage("");
        setSaving(true);
        try {
            const response = await api.post("/suppliers", form);
                    console.log("Supplier API success:", response.data);
                    setMessage("Supplier added successfully!");
                    setMessageType("success");
                    setForm({ ...initialForm });
                    
                    await fetchSuppliers();
                } catch (error) {
                    console.error("Supplier API error:", error);
                    setMessage(
                        error.response?.data?.error ||
                        error.response?.data?.message ||
                        error.message ||
                        "Unable to add supplier."
                    );
                    setMessageType("error");
                } finally {
                    setSaving(false);
                }
            };

    const filteredSuppliers = suppliers.filter((supplier) => {
        const query = search.toLowerCase();

        return (
            supplier.companyName.toLowerCase().includes(query) ||
            supplier.contactPerson.toLowerCase().includes(query) ||
            supplier.email.toLowerCase().includes(query) ||
            supplier.phone.includes(query)
        );
    });

    const activeCount = suppliers.filter(
        (supplier) => supplier.status === "Active"
    ).length;

    const formatDate = (date) =>
        new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).format(new Date(date));

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <div>
                    <p className={styles.eyebrow}>PROCUREMENT MANAGEMENT</p>
                    <h1 className={styles.pageTitle}>Suppliers</h1>
                    <p className={styles.pageDescription}>
                        Manage supplier contacts and business information.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    onClick={fetchSuppliers}
                    disabled={loading}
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
                            Total Suppliers
                        </span>
                        <span className={`${styles.statIcon} ${styles.blueIcon}`}>
                            S
                        </span>
                    </div>

                    <h2 className={styles.statValue}>
                        {suppliers.length}
                    </h2>

                    <p className={styles.statNote}>
                        Registered supplier records
                    </p>
                </article>

                <article className={styles.statCard}>
                    <div className={styles.statTop}>
                        <span className={styles.statLabel}>
                            Active Suppliers
                        </span>
                        <span className={`${styles.statIcon} ${styles.greenIcon}`}>
                            ✓
                        </span>
                    </div>

                    <h2 className={styles.statValue}>
                        {activeCount}
                    </h2>

                    <p className={styles.statNote}>
                        Suppliers marked as active
                    </p>
                </article>

                <article className={styles.statCard}>
                    <div className={styles.statTop}>
                        <span className={styles.statLabel}>
                            Inactive Suppliers
                        </span>
                        <span className={`${styles.statIcon} ${styles.orangeIcon}`}>
                            —
                        </span>
                    </div>

                    <h2 className={styles.statValue}>
                        {suppliers.length - activeCount}
                    </h2>

                    <p className={styles.statNote}>
                        Suppliers marked as inactive
                    </p>
                </article>
            </section>

            <section className={styles.contentCard}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>
                            Add New Supplier
                        </h2>
                        <p className={styles.sectionDescription}>
                            Enter the supplier's company and contact details.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className={styles.supplierForm}
                >
                    <div className={styles.formField}>
                        <label htmlFor="companyName">
                            Company Name
                        </label>
                        <input
                            id="companyName"
                            name="companyName"
                            value={form.companyName}
                            onChange={handleChange}
                            placeholder="e.g. ABC Traders"
                            required
                            maxLength={100}
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="contactPerson">
                            Contact Person
                        </label>
                        <input
                            id="contactPerson"
                            name="contactPerson"
                            value={form.contactPerson}
                            onChange={handleChange}
                            placeholder="e.g. Rahul Sharma"
                            required
                            maxLength={100}
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="email">
                            Email Address
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="supplier@example.com"
                            required
                            maxLength={254}
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="phone">
                            Phone Number
                        </label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="Enter contact number"
                            required
                            maxLength={20}
                        />
                    </div>

                    <div className={`${styles.formField} ${styles.fullWidth}`}>
                        <label htmlFor="address">
                            Business Address
                        </label>
                        <textarea
                            id="address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            placeholder="Enter complete business address"
                            rows={3}
                            required
                            maxLength={300}
                        />
                    </div>

                    <div className={styles.formActions}>
                        <button
                            type="button"
                            className={styles.clearButton}
                            onClick={() => setForm({ ...initialForm })}
                            disabled={saving}
                        >
                            Clear Form
                        </button>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={saving}
                        >
                            {saving ? "Saving Supplier..." : "+ Add Supplier"}
                        </button>
                    </div>
                </form>
            </section>

            <section className={styles.contentCard}>
                <div className={styles.tableHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>
                            Supplier Directory
                        </h2>
                        <p className={styles.sectionDescription}>
                            {filteredSuppliers.length} supplier(s) displayed
                        </p>
                    </div>

                    <input
                        type="search"
                        className={styles.searchInput}
                        placeholder="Search suppliers..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Search suppliers"
                    />
                </div>

                {loading ? (
                    <div className={styles.stateMessage}>
                        <span className={styles.loader} />
                        <p>Loading suppliers...</p>
                    </div>
                ) : filteredSuppliers.length === 0 ? (
                    <div className={styles.stateMessage}>
                        <div className={styles.emptyIcon}>S</div>
                        <h3>
                            {suppliers.length === 0
                                ? "No suppliers yet"
                                : "No matching suppliers"}
                        </h3>
                        <p>
                            {suppliers.length === 0
                                ? "Add your first supplier using the form above."
                                : "Try another company name, contact person, email or phone."}
                        </p>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.supplierTable}>
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Contact Person</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    <th>Status</th>
                                    <th>Added On</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSuppliers.map((supplier) => (
                                    <tr key={supplier._id}>
                                        <td>
                                            <span className={styles.companyName}>
                                                {supplier.companyName}
                                            </span>
                                        </td>

                                        <td>{supplier.contactPerson}</td>
                                        <td>{supplier.email}</td>
                                        <td>{supplier.phone}</td>

                                        <td className={styles.addressCell}>
                                            {supplier.address}
                                        </td>

                                        <td>
                                            <span
                                                className={`${styles.statusBadge} ${
                                                    supplier.status === "Active"
                                                        ? styles.activeStatus
                                                        : styles.inactiveStatus
                                                }`}
                                            >
                                                {supplier.status}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(supplier.createdAt)}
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

export default Suppliers;
