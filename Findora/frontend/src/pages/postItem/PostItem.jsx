import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./PostItem.module.css";

function PostItem() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        itemName: "",
        type: "Lost",
        category: "",
        description: "",
        color: "",
        location: "",
        date: "",
        additionalDetails: ""
    });

    const [image, setImage] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) {
            alert("Please select an image");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const data = new FormData();

            Object.keys(formData).forEach((key) => {
                data.append(key, formData[key]);
            });

            data.append("image", image);

            const response = await fetch(
                "http://localhost:5000/api/items",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: data
                }
            );

            const result = await response.json();

            if (!response.ok) {
                alert(result.message);
                return;
            }

            alert("Item posted successfully");

            navigate("/home");
        } catch (error) {
            alert("Unable to connect to server");
        }
    };

    return (
        <div className={styles.page}>
            <main className={styles.container}>
                <button
                    className={styles.backButton}
                    onClick={() => navigate("/home")}
                >
                    ← Home
                </button>

                <div className={styles.header}>
                    <p className={styles.label}>
                        FINDORA • REPORT AN ITEM
                    </p>

                    <h1>Post an Item</h1>

                    <p>
                        Share the details of a lost or found item
                        to help reconnect it with its owner.
                    </p>
                </div>

                <div className={styles.card}>
                    <form onSubmit={handleSubmit}>

                        <section className={styles.formSection}>
                            <div className={styles.sectionHeader}>
                                <span>01</span>

                                <div>
                                    <h2>Basic Information</h2>

                                    <p>
                                        Tell us what kind of item
                                        you are reporting.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.fieldGrid}>
                                <div className={styles.field}>
                                    <label>Item Name</label>

                                    <input
                                        type="text"
                                        name="itemName"
                                        placeholder="e.g. Black Wallet"
                                        value={formData.itemName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label>Type</label>

                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                    >
                                        <option value="Lost">
                                            Lost
                                        </option>

                                        <option value="Found">
                                            Found
                                        </option>
                                    </select>
                                </div>

                                <div className={styles.field}>
                                    <label>Category</label>

                                    <input
                                        type="text"
                                        name="category"
                                        placeholder="e.g. Electronics"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label>Color</label>

                                    <input
                                        type="text"
                                        name="color"
                                        placeholder="e.g. Black"
                                        value={formData.color}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        {formData.type === "Lost" && (
                            <section className={styles.formSection}>
                                <div className={styles.sectionHeader}>
                                    <span>02</span>

                                    <div>
                                        <h2>Item Details</h2>

                                        <p>
                                            Add details that can help
                                            identify your lost item.
                                        </p>
                                    </div>
                                </div>

                                <div className={styles.field}>
                                    <label>Description</label>

                                    <textarea
                                        name="description"
                                        placeholder="Describe the item, its appearance and other useful details..."
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label>Additional Details</label>

                                    <textarea
                                        name="additionalDetails"
                                        placeholder="Mention unique marks, stickers, scratches or anything else that may help identify it..."
                                        value={formData.additionalDetails}
                                        onChange={handleChange}
                                    />
                                </div>
                            </section>
                        )}

                        <section className={styles.formSection}>
                            <div className={styles.sectionHeader}>
                                <span>
                                    {formData.type === "Lost" ? "03" : "02"}
                                </span>

                                <div>
                                    <h2>When & Where</h2>

                                    <p>
                                        Help others understand
                                        where and when the item
                                        was lost or found.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.fieldGrid}>
                                <div className={styles.field}>
                                    <label>Location</label>

                                    <input
                                        type="text"
                                        name="location"
                                        placeholder="e.g. Main Block"
                                        value={formData.location}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label>Date</label>

                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        <section className={styles.formSection}>
                            <div className={styles.sectionHeader}>
                                <span>
                                    {formData.type === "Lost" ? "04" : "03"}
                                </span>

                                <div>
                                    <h2>Item Image</h2>

                                    <p>
                                        Upload a clear picture of
                                        the item.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.fileBox}>
                                <input
                                    id="itemImage"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                        setImage(e.target.files[0])
                                    }
                                    required
                                />

                                <label htmlFor="itemImage">
                                    <strong>
                                        {image
                                            ? image.name
                                            : "Choose an image"}
                                    </strong>

                                    <span>
                                        JPG, PNG or other image
                                        formats
                                    </span>
                                </label>
                            </div>
                        </section>

                        <div className={styles.formActions}>
                            <button
                                type="button"
                                className={styles.cancelButton}
                                onClick={() => navigate("/home")}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className={styles.submitButton}
                            >
                                Post Item
                            </button>
                        </div>

                    </form>
                </div>
            </main>
        </div>
    );
}

export default PostItem;