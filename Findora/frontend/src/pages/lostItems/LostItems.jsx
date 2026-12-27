import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./LostItems.module.css";

function LostItems() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/items"
                );

                const data = await response.json();

                if (response.ok) {
                    setItems(
                        data.filter(
                            (item) =>
                                item.type === "Lost" &&
                                item.status === "Active"
                        )
                    );
                }
            } catch (error) {
                alert("Unable to connect to server");
            }
        };

        fetchItems();
    }, []);

    const filteredItems = items.filter((item) => {
        const searchText = search.toLowerCase().trim();

        const matchesSearch =
            item.itemName
                ?.toLowerCase()
                .includes(searchText) ||
            item.location
                ?.toLowerCase()
                .includes(searchText) ||
            item.description
                ?.toLowerCase()
                .includes(searchText);

        const matchesCategory =
            category === "" ||
            item.category === category;

        return matchesSearch && matchesCategory;
    });

    const categories = [
        ...new Set(
            items
                .map((item) => item.category)
                .filter(Boolean)
        )
    ];

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div>
                    <p className={styles.label}>
                        FINDORA • LOST ITEMS
                    </p>

                    <h1>Lost Items</h1>

                    <p className={styles.subtitle}>
                        Browse items reported lost around
                        campus and check if you recognize yours.
                    </p>
                </div>

                <button
                    className={styles.homeButton}
                    onClick={() => navigate("/home")}
                >
                    ← Home
                </button>
            </header>

            <main className={styles.content}>
                <div className={styles.filters}>
                    <input
                        type="text"
                        placeholder="Search by item, location or description..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                    <select
                        value={category}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                    >
                        <option value="">
                            All Categories
                        </option>

                        {categories.map((itemCategory) => (
                            <option
                                key={itemCategory}
                                value={itemCategory}
                            >
                                {itemCategory}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.resultHeader}>
                    <h2>
                        {filteredItems.length}{" "}
                        {filteredItems.length === 1
                            ? "Item"
                            : "Items"}{" "}
                        Found
                    </h2>

                    {(search || category) && (
                        <button
                            onClick={() => {
                                setSearch("");
                                setCategory("");
                            }}
                        >
                            Clear Filters
                        </button>
                    )}
                </div>

                {filteredItems.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>
                            🔎
                        </div>

                        <h3>No lost items found</h3>

                        <p>
                            Try a different search or category,
                            or check again later.
                        </p>

                        {(search || category) && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setCategory("");
                                }}
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className={styles.grid}>
                        {filteredItems.map((item) => (
                            <div
                                className={styles.card}
                                key={item._id}
                            >
                                <div
                                    className={
                                        styles.imageContainer
                                    }
                                >
                                    <img
                                        src={`http://localhost:5000${item.image}`}
                                        alt={item.itemName}
                                    />

                                    <span
                                        className={
                                            styles.badge
                                        }
                                    >
                                        Lost
                                    </span>
                                </div>

                                <div
                                    className={
                                        styles.cardContent
                                    }
                                >
                                    <p
                                        className={
                                            styles.category
                                        }
                                    >
                                        {item.category}
                                    </p>

                                    <h2>{item.itemName}</h2>

                                    <div
                                        className={
                                            styles.info
                                        }
                                    >
                                        <p>
                                            <strong>
                                                Color:
                                            </strong>{" "}
                                            {item.color ||
                                                "Not specified"}
                                        </p>

                                        <p>
                                            <strong>
                                                Location:
                                            </strong>{" "}
                                            {item.location}
                                        </p>

                                        <p>
                                            <strong>
                                                Date:
                                            </strong>{" "}
                                            {new Date(
                                                item.date
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>

                                    <p
                                        className={
                                            styles.description
                                        }
                                    >
                                        {item.description}
                                    </p>

                                    <button
                                        className={
                                            styles.detailsButton
                                        }
                                        onClick={() =>
                                            navigate(
                                                `/item/${item._id}`
                                            )
                                        }
                                    >
                                        View Details →
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

export default LostItems;