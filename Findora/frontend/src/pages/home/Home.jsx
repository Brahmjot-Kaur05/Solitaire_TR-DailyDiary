import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Home.module.css";

function Home() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));

    const [recentItems, setRecentItems] = useState([]);

    useEffect(() => {
        const fetchRecentItems = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/items"
                );

                const data = await response.json();

                if (response.ok) {
                    setRecentItems(
                        data
                            .filter(
                                (item) =>
                                    item.status === "Active"
                            )
                            .slice(0, 3)
                    );
                }
            } catch (error) {
                alert("Unable to connect to server");
            }
        };

        fetchRecentItems();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className={styles.homePage}>
            <header className={styles.navbar}>
                <h1>Findora</h1>

                <div className={styles.navActions}>
                    <span>Hi, {user?.name}</span>

                    <button
                        onClick={() =>
                            navigate("/dashboard")
                        }
                    >
                        My Dashboard
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <main className={styles.content}>
                <section className={styles.hero}>
                    <div className={styles.heroText}>
                        <p className={styles.tagline}>
                            CAMPUS LOST & FOUND
                        </p>

                        <h2>
                            Lost something?
                            <br />
                            <span>Found here.</span>
                        </h2>

                        <p className={styles.heroDescription}>
                            Findora helps students report lost
                            belongings, share found items, and
                            reconnect them with their owners.
                        </p>

                        <div className={styles.actions}>
                            <button
                                className={styles.primaryButton}
                                onClick={() =>
                                    navigate("/lost-items")
                                }
                            >
                                Find Lost Items
                            </button>

                            <button
                                className={styles.secondaryButton}
                                onClick={() =>
                                    navigate("/post-item")
                                }
                            >
                                Post an Item
                            </button>
                        </div>
                    </div>

                    <div className={styles.heroCard}>
                        <div className={styles.heroIcon}>
                            🔎
                        </div>

                        <h3>Looking for something?</h3>

                        <p>
                            Browse recently reported items
                            and check if your missing
                            belonging has been found.
                        </p>

                        <button
                            onClick={() =>
                                navigate("/found-items")
                            }
                        >
                            Browse Found Items →
                        </button>
                    </div>
                </section>

                <section className={styles.quickActions}>
                    <div
                        className={styles.actionCard}
                        onClick={() =>
                            navigate("/lost-items")
                        }
                    >
                        <span>🔍</span>

                        <div>
                            <h3>Lost Something?</h3>

                            <p>
                                Search through reported lost
                                items.
                            </p>
                        </div>
                    </div>

                    <div
                        className={styles.actionCard}
                        onClick={() =>
                            navigate("/found-items")
                        }
                    >
                        <span>📦</span>

                        <div>
                            <h3>Found Something?</h3>

                            <p>
                                Check items reported by other
                                students.
                            </p>
                        </div>
                    </div>

                    <div
                        className={styles.actionCard}
                        onClick={() =>
                            navigate("/post-item")
                        }
                    >
                        <span>➕</span>

                        <div>
                            <h3>Report an Item</h3>

                            <p>
                                Post a lost or found item.
                            </p>
                        </div>
                    </div>
                </section>

                <section className={styles.preview}>
                    <div className={styles.sectionHeader}>
                        <div>
                            <p className={styles.sectionLabel}>
                                RECENT ACTIVITY
                            </p>

                            <h3>Recently Reported</h3>

                            <p>
                                Latest active lost and found
                                items on Findora.
                            </p>
                        </div>

                        <div className={styles.viewButtons}>
                            <button
                                onClick={() =>
                                    navigate("/lost-items")
                                }
                            >
                                Lost Items
                            </button>

                            <button
                                onClick={() =>
                                    navigate("/found-items")
                                }
                            >
                                Found Items
                            </button>
                        </div>
                    </div>

                    {recentItems.length === 0 ? (
                        <div className={styles.emptyState}>
                            <h4>No items posted yet</h4>

                            <p>
                                Be the first to report a lost or
                                found item.
                            </p>

                            <button
                                onClick={() =>
                                    navigate("/post-item")
                                }
                            >
                                Post an Item
                            </button>
                        </div>
                    ) : (
                        <div className={styles.recentGrid}>
                            {recentItems.map((item) => (
                                <div
                                    className={styles.recentCard}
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
                                                item.type ===
                                                "Lost"
                                                    ? styles.lostBadge
                                                    : styles.foundBadge
                                            }
                                        >
                                            {item.type}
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

                                        <h4>
                                            {item.itemName}
                                        </h4>

                                        <p>
                                            📍 {item.location}
                                        </p>

                                        <button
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
                </section>

                <section className={styles.howItWorks}>
                    <div>
                        <p className={styles.sectionLabel}>
                            SIMPLE PROCESS
                        </p>

                        <h3>How Findora Works</h3>

                        <p>
                            A simple way to report, verify and
                            reconnect lost belongings.
                        </p>
                    </div>

                    <div className={styles.steps}>
                        <div className={styles.step}>
                            <span>01</span>

                            <h4>Post</h4>

                            <p>
                                Report a lost or found item with
                                useful details.
                            </p>
                        </div>

                        <div className={styles.step}>
                            <span>02</span>

                            <h4>Discover</h4>

                            <p>
                                Browse items and find a possible
                                match.
                            </p>
                        </div>

                        <div className={styles.step}>
                            <span>03</span>

                            <h4>Verify</h4>

                            <p>
                                Submit details that help verify
                                your claim.
                            </p>
                        </div>

                        <div className={styles.step}>
                            <span>04</span>

                            <h4>Reconnect</h4>

                            <p>
                                The item owner reviews the claim
                                and gets in touch.
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Home;