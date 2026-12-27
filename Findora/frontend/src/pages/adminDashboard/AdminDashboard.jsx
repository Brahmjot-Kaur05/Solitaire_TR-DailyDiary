import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./AdminDashboard.module.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [items, setItems] = useState([]);
    const [claims, setClaims] = useState([]);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [claimSearch, setClaimSearch] = useState("");
    const [claimStatusFilter, setClaimStatusFilter] = useState("");
    const [activeSection, setActiveSection] = useState("users");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("adminToken");

                const [usersResponse, itemsResponse, claimsResponse] =
                    await Promise.all([
                        fetch("http://localhost:5000/api/admin/users", {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }),
                        fetch("http://localhost:5000/api/admin/items", {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }),
                        fetch("http://localhost:5000/api/admin/claims", {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        })
                    ]);

                const usersData = await usersResponse.json();
                const itemsData = await itemsResponse.json();
                const claimsData = await claimsResponse.json();

                if (usersResponse.ok) {
                    setUsers(usersData);
                }

                if (itemsResponse.ok) {
                    setItems(itemsData);
                }

                if (claimsResponse.ok) {
                    setClaims(claimsData);
                }
            } catch (error) {
                alert("Unable to connect to server");
            }
        };

        fetchData();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("adminToken");
        navigate("/admin-login");
    };

    const handleDeleteItem = async (itemId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const token = localStorage.getItem("adminToken");

            const response = await fetch(
                `http://localhost:5000/api/admin/items/${itemId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);

            setItems(
                items.filter((item) => item._id !== itemId)
            );

            setClaims(
                claims.filter(
                    (claim) => claim.item?._id !== itemId
                )
            );
        } catch (error) {
            alert("Unable to connect to server");
        }
    };

    const filteredItems = items.filter((item) => {
        const searchText = search.toLowerCase().trim();

        const itemName =
            item.itemName?.toLowerCase() || "";

        const userName =
            item.postedBy?.name?.toLowerCase() || "";

        const category =
            item.category?.toLowerCase() || "";

        const location =
            item.location?.toLowerCase() || "";

        const matchesSearch =
            itemName.includes(searchText) ||
            userName.includes(searchText) ||
            category.includes(searchText) ||
            location.includes(searchText);

        const matchesType =
            typeFilter === "" ||
            item.type === typeFilter;

        return matchesSearch && matchesType;
    });

    const filteredClaims = claims.filter((claim) => {
        const searchText = claimSearch.toLowerCase().trim();

        const itemName =
            claim.item?.itemName?.toLowerCase() || "";

        const claimantName =
            claim.claimedBy?.name?.toLowerCase() || "";

        const claimantEmail =
            claim.claimedBy?.email?.toLowerCase() || "";

        const message =
            claim.message?.toLowerCase() || "";

        const matchesSearch =
            itemName.includes(searchText) ||
            claimantName.includes(searchText) ||
            claimantEmail.includes(searchText) ||
            message.includes(searchText);

        const matchesStatus =
            claimStatusFilter === "" ||
            claim.status === claimStatusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className={styles.page}>
            <header className={styles.navbar}>
                <h1>Findora Admin</h1>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </header>

            <main className={styles.content}>
                <h2>Admin Dashboard</h2>

                <div className={styles.stats}>
                    <div
                        className={`${styles.statCard} ${
                            activeSection === "users"
                                ? styles.activeStat
                                : ""
                        }`}
                        onClick={() =>
                            setActiveSection("users")
                        }
                    >
                        <h3>{users.length}</h3>
                        <p>Users</p>
                    </div>

                    <div
                        className={`${styles.statCard} ${
                            activeSection === "items"
                                ? styles.activeStat
                                : ""
                        }`}
                        onClick={() =>
                            setActiveSection("items")
                        }
                    >
                        <h3>{items.length}</h3>
                        <p>Items</p>
                    </div>

                    <div
                        className={`${styles.statCard} ${
                            activeSection === "claims"
                                ? styles.activeStat
                                : ""
                        }`}
                        onClick={() =>
                            setActiveSection("claims")
                        }
                    >
                        <h3>{claims.length}</h3>
                        <p>Claims</p>
                    </div>
                </div>

                {activeSection === "users" && (
                    <section>
                        <h3>Registered Users</h3>

                        {users.length === 0 ? (
                            <p>No users found.</p>
                        ) : (
                            <div className={styles.list}>
                                {users.map((user) => (
                                    <div
                                        className={styles.card}
                                        key={user._id}
                                    >
                                        <h4>{user.name}</h4>

                                        <p>
                                            <strong>Email:</strong>{" "}
                                            {user.email}
                                        </p>

                                        <p>
                                            <strong>Role:</strong>{" "}
                                            {user.role}
                                        </p>

                                        <p>
                                            <strong>Joined:</strong>{" "}
                                            {new Date(
                                                user.createdAt
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeSection === "items" && (
                    <section>
                        <h3>Items</h3>

                        <div className={styles.filters}>
                            <input
                                type="text"
                                placeholder="Search item, user, category or location..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                            />

                            <select
                                value={typeFilter}
                                onChange={(e) =>
                                    setTypeFilter(e.target.value)
                                }
                            >
                                <option value="">
                                    All Items
                                </option>

                                <option value="Lost">
                                    Lost
                                </option>

                                <option value="Found">
                                    Found
                                </option>
                            </select>
                        </div>

                        {filteredItems.length === 0 ? (
                            <p>No items found.</p>
                        ) : (
                            <div className={styles.list}>
                                {filteredItems.map((item) => (
                                    <div
                                        className={styles.card}
                                        key={item._id}
                                    >
                                        <h4>
                                            {item.itemName}
                                        </h4>

                                        <p>
                                            Type: {item.type}
                                        </p>

                                        <p>
                                            Category:{" "}
                                            {item.category}
                                        </p>

                                        <p>
                                            Location:{" "}
                                            {item.location}
                                        </p>

                                        <p>
                                            Status:{" "}
                                            {item.status}
                                        </p>

                                        <p>
                                            Posted By:{" "}
                                            {item.postedBy?.name}
                                        </p>

                                        <button
                                            onClick={() =>
                                                handleDeleteItem(
                                                    item._id
                                                )
                                            }
                                        >
                                            Delete Item
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeSection === "claims" && (
                    <section>
                        <h3>Claims</h3>

                        <div className={styles.filters}>
                            <input
                                type="text"
                                placeholder="Search item, claimant or message..."
                                value={claimSearch}
                                onChange={(e) =>
                                    setClaimSearch(e.target.value)
                                }
                            />

                            <select
                                value={claimStatusFilter}
                                onChange={(e) =>
                                    setClaimStatusFilter(
                                        e.target.value
                                    )
                                }
                            >
                                <option value="">
                                    All Status
                                </option>

                                <option value="Pending">
                                    Pending
                                </option>

                                <option value="Accepted">
                                    Accepted
                                </option>

                                <option value="Rejected">
                                    Rejected
                                </option>
                            </select>
                        </div>

                        {filteredClaims.length === 0 ? (
                            <p>No claims found.</p>
                        ) : (
                            <div className={styles.list}>
                                {filteredClaims.map((claim) => (
                                    <div
                                        className={styles.card}
                                        key={claim._id}
                                    >
                                        <h4>
                                            {claim.item?.itemName}
                                        </h4>

                                        <p>
                                            <strong>
                                                Claimed By:
                                            </strong>{" "}
                                            {claim.claimedBy?.name}
                                        </p>

                                        <p>
                                            <strong>
                                                Email:
                                            </strong>{" "}
                                            {claim.claimedBy?.email}
                                        </p>

                                        <p>
                                            <strong>
                                                Verification Message:
                                            </strong>{" "}
                                            {claim.message}
                                        </p>

                                        <p>
                                            <strong>
                                                Status:
                                            </strong>{" "}
                                            {claim.status}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}

export default AdminDashboard;