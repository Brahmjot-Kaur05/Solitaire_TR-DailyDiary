
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styles from "./ItemDetails.module.css";

function ItemDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [item, setItem] = useState(null);

    const [message, setMessage] = useState("");
    const [foundOn, setFoundOn] = useState("");
    const [foundAt, setFoundAt] = useState("");
    const [additionalDetails, setAdditionalDetails] = useState("");
    const [contactNumber, setContactNumber] = useState("");

    const [collectionLocation, setCollectionLocation] = useState("");
    const [collectionNote, setCollectionNote] = useState("");

    const [showClaimForm, setShowClaimForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const user = JSON.parse(localStorage.getItem("user"));

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/items/${id}`
                );

                const data = await response.json();

                if (response.ok) {
                    setItem(data);
                } else {
                    alert(data.message || "Unable to fetch item");
                }
            } catch (error) {
                alert("Unable to connect to server");
            }
        };

        fetchItem();
    }, [id]);

    const resetClaimForm = () => {
        setMessage("");
        setFoundOn("");
        setFoundAt("");
        setAdditionalDetails("");
        setContactNumber("");
        setCollectionLocation("");
        setCollectionNote("");
        setShowClaimForm(false);
    };

    const handleClaim = async () => {
        if (!localStorage.getItem("token")) {
            alert("Please login to submit a claim");
            navigate("/login");
            return;
        }

        if (submitting) return;

        // LOST ITEM: Validate finder details
        if (item.type === "Lost") {
            if (!foundOn || !foundAt.trim()) {
                alert(
                    "Please provide when and where you found this item"
                );
                return;
            }

            const selectedDate = new Date(`${foundOn}T00:00:00`);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (
                Number.isNaN(selectedDate.getTime()) ||
                selectedDate > today
            ) {
                alert("Found date cannot be in the future");
                return;
            }

            if (!collectionLocation.trim()) {
                alert(
                    "Please provide where the owner can collect the item"
                );
                return;
            }
        }

        // FOUND ITEM: Validate ownership message
        else if (item.type === "Found") {
            if (!message.trim()) {
                alert(
                    "Please provide details to verify your ownership"
                );
                return;
            }
        } else {
            alert("Invalid item type");
            return;
        }

        // Validate claimant's contact number
        if (!/^[0-9]{10}$/.test(contactNumber)) {
            alert("Please enter a valid 10-digit contact number");
            return;
        }

        try {
            setSubmitting(true);

            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/claims",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        item: item._id,

                        message:
                            item.type === "Found"
                                ? message.trim()
                                : "",

                        foundOn:
                            item.type === "Lost"
                                ? foundOn
                                : null,

                        foundAt:
                            item.type === "Lost"
                                ? foundAt.trim()
                                : "",

                        additionalDetails:
                            item.type === "Lost"
                                ? additionalDetails.trim()
                                : "",

                        claimantContactNumber: contactNumber,

                        // Finder supplies collection details for Lost items.
                        // For Found items, the item owner supplies these
                        // details when accepting the claim.
                        collectionLocation:
                            item.type === "Lost"
                                ? collectionLocation.trim()
                                : "",

                        collectionNote:
                            item.type === "Lost"
                                ? collectionNote.trim()
                                : ""
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to submit claim");
                return;
            }

            alert(
                data.message || "Claim request submitted successfully"
            );

            resetClaimForm();
        } catch (error) {
            console.error("Submit claim error:", error);
            alert("Unable to connect to server");
        } finally {
            setSubmitting(false);
        }
    };

    if (!item) {
        return (
            <div className={styles.loading}>
                Loading item...
            </div>
        );
    }

    const isOwner =
        String(item.postedBy?._id) === String(user?.id);

    const canClaim =
        item.status === "Active" && !isOwner;

    const todayString = (() => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    })();

    return (
        <div className={styles.page}>
            <main className={styles.container}>
                <button
                    className={styles.backButton}
                    onClick={() => navigate(-1)}
                >
                    ← Go Back
                </button>

                <div className={styles.card}>
                    <div className={styles.imageSection}>
                        <div className={styles.imageContainer}>
                            <img
                                src={`http://localhost:5000${item.image}`}
                                alt={item.itemName}
                            />

                            <span
                                className={
                                    item.type === "Lost"
                                        ? styles.lostBadge
                                        : styles.foundBadge
                                }
                            >
                                {item.type}
                            </span>
                        </div>
                    </div>

                    <div className={styles.details}>
                        <div className={styles.titleSection}>
                            <p className={styles.category}>
                                {item.category}
                            </p>

                            <h1>{item.itemName}</h1>

                            <span className={styles.status}>
                                {item.status}
                            </span>
                        </div>

                        <div className={styles.infoGrid}>
                            <div>
                                <span>Color</span>
                                <strong>
                                    {item.color || "Not specified"}
                                </strong>
                            </div>

                            <div>
                                <span>Location</span>
                                <strong>
                                    {item.location || "Not specified"}
                                </strong>
                            </div>

                            <div>
                                <span>Date</span>
                                <strong>
                                    {item.date
                                        ? new Date(
                                              item.date
                                          ).toLocaleDateString("en-IN")
                                        : "Not specified"}
                                </strong>
                            </div>

                            <div>
                                <span>Posted By</span>
                                <strong>
                                    {item.postedBy?.name || "Unknown"}
                                </strong>
                            </div>
                        </div>

                        {item.type === "Lost" && (
                            <div className={styles.descriptionSection}>
                                <h3>Description</h3>
                                <p>{item.description}</p>

                                {item.additionalDetails && (
                                    <>
                                        <h3>Additional Details</h3>
                                        <p>{item.additionalDetails}</p>
                                    </>
                                )}
                            </div>
                        )}

                        {canClaim && !showClaimForm && (
                            <button
                                className={styles.claimButton}
                                onClick={() => setShowClaimForm(true)}
                            >
                                {item.type === "Found"
                                    ? "This is Mine"
                                    : "I Found This Item"}
                            </button>
                        )}

                        {isOwner && (
                            <div className={styles.ownerMessage}>
                                <strong>
                                    This is your posted item.
                                </strong>

                                <p>
                                    You can review any claims for this
                                    item from your dashboard.
                                </p>
                            </div>
                        )}

                        {item.status !== "Active" && !isOwner && (
                            <div className={styles.unavailableMessage}>
                                This item is no longer available for claims.
                            </div>
                        )}

                        {showClaimForm && canClaim && (
                            <div className={styles.claimBox}>
                                <h3>
                                    {item.type === "Lost"
                                        ? "Report Found Item"
                                        : "Verify Your Ownership"}
                                </h3>

                                {item.type === "Lost" ? (
                                    <>
                                        <p>
                                            Tell the owner when and where
                                            you found the item, and where
                                            they can collect it.
                                        </p>

                                        <label>Found On *</label>

                                        <input
                                            type="date"
                                            value={foundOn}
                                            max={todayString}
                                            onChange={(e) =>
                                                setFoundOn(e.target.value)
                                            }
                                            required
                                        />

                                        <label>Found At *</label>

                                        <input
                                            type="text"
                                            placeholder="e.g. College Library"
                                            value={foundAt}
                                            onChange={(e) =>
                                                setFoundAt(e.target.value)
                                            }
                                            required
                                        />

                                        <label>
                                            Additional Details (Optional)
                                        </label>

                                        <textarea
                                            placeholder="e.g. I handed the item to college security."
                                            value={additionalDetails}
                                            onChange={(e) =>
                                                setAdditionalDetails(
                                                    e.target.value
                                                )
                                            }
                                        />

                                        <label>Collection Location *</label>

                                        <input
                                            type="text"
                                            placeholder="e.g. Library Reception or College Security Desk"
                                            value={collectionLocation}
                                            onChange={(e) =>
                                                setCollectionLocation(
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />

                                        <label>
                                            Collection Note (Optional)
                                        </label>

                                        <textarea
                                            placeholder="e.g. The item is with me. Please collect it after 2 PM."
                                            value={collectionNote}
                                            onChange={(e) =>
                                                setCollectionNote(
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </>
                                ) : (
                                    <>
                                        <p>
                                            Provide details that help the
                                            item owner verify your claim.
                                            Avoid repeating information
                                            already visible in the listing.
                                        </p>

                                        <label>
                                            Why do you believe this item
                                            is yours? *
                                        </label>

                                        <textarea
                                            placeholder="Mention unique marks, stickers, scratches, contents, or other details only the real owner may know..."
                                            value={message}
                                            onChange={(e) =>
                                                setMessage(e.target.value)
                                            }
                                            required
                                        />
                                    </>
                                )}

                                <label>Contact Number *</label>

                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    placeholder="Enter your 10-digit mobile number"
                                    value={contactNumber}
                                    onChange={(e) =>
                                        setContactNumber(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 10)
                                        )
                                    }
                                    required
                                />

                                <div className={styles.claimActions}>
                                    <button
                                        onClick={handleClaim}
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : "Submit Claim"}
                                    </button>

                                    <button
                                        className={styles.cancelButton}
                                        onClick={resetClaimForm}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default ItemDetails;
