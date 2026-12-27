
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./UserDashboard.module.css";

function UserDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const [items, setItems] = useState([]);
    const [claims, setClaims] = useState([]);
    const [receivedClaims, setReceivedClaims] = useState([]);

    const [selectedClaim, setSelectedClaim] = useState(null);
    const [collectionLocation, setCollectionLocation] = useState("");
    const [collectionNote, setCollectionNote] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");

                const itemsResponse = await fetch(
                    "http://localhost:5000/api/items"
                );

                const itemsData = await itemsResponse.json();

                if (itemsResponse.ok && Array.isArray(itemsData)) {
                    const userItems = itemsData.filter(
                        (item) =>
                            String(item.postedBy?._id) === String(user?.id)
                    );

                    setItems(userItems);
                }

                const claimsResponse = await fetch(
                    "http://localhost:5000/api/claims",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const claimsData = await claimsResponse.json();

                if (claimsResponse.ok && Array.isArray(claimsData)) {
                    const myClaims = claimsData.filter(
                        (claim) =>
                            String(claim.claimedBy?._id) ===
                            String(user?.id)
                    );

                    const myReceivedClaims = claimsData.filter(
                        (claim) =>
                            String(claim.item?.postedBy?._id) ===
                            String(user?.id)
                    );

                    setClaims(myClaims);
                    setReceivedClaims(myReceivedClaims);
                }
            } catch (error) {
                console.error("Dashboard fetch error:", error);
                alert("Unable to connect to server");
            }
        };

        fetchData();
    }, [user?.id]);

    const resetModal = () => {
        setSelectedClaim(null);
        setCollectionLocation("");
        setCollectionNote("");
        setContactNumber("");
    };

    const handleClaimAction = async (
        claimId,
        status,
        location = "",
        note = "",
        phone = ""
    ) => {
        if (submitting) return;

        setSubmitting(true);

        try {
            const token = localStorage.getItem("token");

            const requestBody = { status };

            if (status === "Accepted" && selectedClaim?.item?.type === "Found") {
                requestBody.collectionLocation = location;
                requestBody.collectionNote = note;
                requestBody.contactNumber = phone;
            }

            const response = await fetch(
                `http://localhost:5000/api/claims/${claimId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to update claim");
                return;
            }

            // Backend se updated claim mile toh usi ko use karo.
            // Fallback mein purani collection details preserve hongi.
            const existingClaim = [...receivedClaims, ...claims].find(
                (claim) => claim._id === claimId
            );

            const updatedClaim = data.claim
                ? {
                      ...existingClaim,
                      ...data.claim,
                      item: data.claim.item || existingClaim?.item,
                      claimedBy:
                          data.claim.claimedBy || existingClaim?.claimedBy,
                      collectionLocation:
                          data.claim.collectionLocation ??
                          existingClaim?.collectionLocation ??
                          "",
                      collectionNote:
                          data.claim.collectionNote ??
                          existingClaim?.collectionNote ??
                          "",
                      contactNumber:
                          data.claim.contactNumber ??
                          existingClaim?.contactNumber ??
                          ""
                  }
                : {
                      ...existingClaim,
                      status,
                      ...(status === "Accepted" &&
                      existingClaim?.item?.type === "Found"
                          ? {
                                collectionLocation: location,
                                collectionNote: note,
                                contactNumber: phone
                            }
                          : {})
                  };

            setClaims((previousClaims) =>
                previousClaims.map((claim) =>
                    claim._id === claimId
                        ? { ...claim, ...updatedClaim }
                        : claim
                )
            );

            setReceivedClaims((previousClaims) =>
                previousClaims.map((claim) =>
                    claim._id === claimId
                        ? { ...claim, ...updatedClaim }
                        : claim
                )
            );

            if (status === "Accepted") {
                const itemId =
                    updatedClaim?.item?._id ||
                    existingClaim?.item?._id;

                setItems((previousItems) =>
                    previousItems.map((item) =>
                        String(item._id) === String(itemId)
                            ? { ...item, status: "Resolved" }
                            : item
                    )
                );
            }

            alert(data.message || `Claim ${status.toLowerCase()} successfully`);

            resetModal();
        } catch (error) {
            console.error("Claim action error:", error);
            alert("Unable to connect to server");
        } finally {
            setSubmitting(false);
        }
    };

    const handleAcceptClick = (claim) => {
        setSelectedClaim(claim);
        setCollectionLocation("");
        setCollectionNote("");
        setContactNumber("");
    };

    const handleConfirmAccept = () => {
        if (!selectedClaim) return;

        // LOST ITEM:
        // Finder ne claim submit karte waqt collection details di hain.
        // Owner ko sirf accept karna hai.
        if (selectedClaim.item?.type === "Lost") {
            handleClaimAction(selectedClaim._id, "Accepted");
            return;
        }

        // FOUND ITEM:
        // Item poster ko collection details deni hongi.
        if (!collectionLocation.trim()) {
            alert("Please enter a collection location");
            return;
        }

        if (!/^[0-9]{10}$/.test(contactNumber)) {
            alert("Please enter a valid 10-digit contact number");
            return;
        }

        handleClaimAction(
            selectedClaim._id,
            "Accepted",
            collectionLocation.trim(),
            collectionNote.trim(),
            contactNumber
        );
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const formatDate = (date) => {
        if (!date) return "";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const renderClaimVerificationDetails = (claim) => (
        <div className={styles.claimDetails}>
            {claim.item?.type === "Lost" ? (
                <>
                    <p className={styles.claimLabel}>
                        When did you find it?
                    </p>

                    <p className={styles.claimMessage}>
                        {formatDate(claim.foundOn) || "Not provided"}
                    </p>

                    <p className={styles.claimLabel}>
                        Where did you find it?
                    </p>

                    <p className={styles.claimMessage}>
                        {claim.foundAt || "Not provided"}
                    </p>

                    {claim.additionalDetails?.trim() && (
                        <>
                            <p className={styles.claimLabel}>
                                Additional Details
                            </p>

                            <p className={styles.claimMessage}>
                                {claim.additionalDetails}
                            </p>
                        </>
                    )}
                </>
            ) : (
                <>
                    <p className={styles.claimLabel}>
                        Ownership Verification Message
                    </p>

                    <p className={styles.claimMessage}>
                        {claim.message || "No verification message provided"}
                    </p>
                </>
            )}

            <p className={styles.claimLabel}>
                Claimant Contact Number
            </p>

            <p className={styles.claimMessage}>
                {claim.claimantContactNumber ? (
                    <a href={`tel:${claim.claimantContactNumber}`}>
                        {claim.claimantContactNumber}
                    </a>
                ) : (
                    "Not provided"
                )}
            </p>
        </div>
    );

    const renderCollectionDetails = (claim, section) => {
        if (claim.status !== "Accepted") return null;

        const isLost = claim.item?.type === "Lost";

        // Lost: claimant is the finder.
        // Found: claim submitter is the owner.
        const displayedPhone = isLost
            ? claim.claimantContactNumber
            : claim.contactNumber;

        let contactLabel = "Contact Number";

        if (section === "myClaims") {
            contactLabel = isLost
                ? "Finder's Contact Number"
                : "Contact Item Finder";
        } else {
            contactLabel = isLost
                ? "Finder's Contact Number"
                : "Your Contact Number";
        }

        return (
            <div className={styles.collectionInfo}>
                <h4>Collection Details</h4>

                <p>
                    <strong>Location:</strong>{" "}
                    {claim.collectionLocation || "Not provided"}
                </p>

                {claim.collectionNote && (
                    <p>
                        <strong>Note:</strong> {claim.collectionNote}
                    </p>
                )}

                <p>
                    <strong>{contactLabel}:</strong>{" "}
                    {displayedPhone ? (
                        <a href={`tel:${displayedPhone}`}>
                            {displayedPhone}
                        </a>
                    ) : (
                        "Not provided"
                    )}
                </p>

                {section === "myClaims" && (
                    <p>
                        <strong>Item Poster Email:</strong>{" "}
                        {claim.item?.postedBy?.email ? (
                            <a href={`mailto:${claim.item.postedBy.email}`}>
                                {claim.item.postedBy.email}
                            </a>
                        ) : (
                            "Not available"
                        )}
                    </p>
                )}
            </div>
        );
    };

    return (
        <div className={styles.page}>
            <header className={styles.navbar}>
                <h1>Findora</h1>

                <div className={styles.navActions}>
                    <span>Hi, {user?.name}</span>

                    <button onClick={() => navigate("/home")}>
                        Home
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <main className={styles.content}>
                <section className={styles.dashboardHeader}>
                    <div>
                        <p className={styles.label}>
                            FINDORA • MY DASHBOARD
                        </p>

                        <h2>Welcome, {user?.name}</h2>

                        <p>
                            Manage your posted items, submitted
                            claims and received requests.
                        </p>
                    </div>

                    <button
                        className={styles.postButton}
                        onClick={() => navigate("/post-item")}
                    >
                        + Post an Item
                    </button>
                </section>

                {/* Dashboard Statistics */}

                <section className={styles.stats}>
                    <div className={styles.statCard}>
                        <span>Posted Items</span>
                        <strong>{items.length}</strong>
                    </div>

                    <div className={styles.statCard}>
                        <span>My Claims</span>
                        <strong>{claims.length}</strong>
                    </div>

                    <div className={styles.statCard}>
                        <span>Claims Received</span>
                        <strong>{receivedClaims.length}</strong>
                    </div>
                </section>

                {/* My Posted Items */}

                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div>
                            <p className={styles.sectionLabel}>
                                YOUR ACTIVITY
                            </p>

                            <h3>My Posted Items</h3>
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <div className={styles.emptyState}>
                            <h4>No items posted yet</h4>

                            <p>
                                Report a lost or found item to get started.
                            </p>

                            <button onClick={() => navigate("/post-item")}>
                                Post an Item
                            </button>
                        </div>
                    ) : (
                        <div className={styles.grid}>
                            {items.map((item) => (
                                <div
                                    className={styles.card}
                                    key={item._id}
                                >
                                    <div className={styles.imageContainer}>
                                        <img
                                            src={`http://localhost:5000${item.image}`}
                                            alt={item.itemName}
                                        />

                                        <span className={styles.typeBadge}>
                                            {item.type}
                                        </span>
                                    </div>

                                    <div className={styles.cardContent}>
                                        <p className={styles.category}>
                                            {item.category}
                                        </p>

                                        <h4>{item.itemName}</h4>

                                        <p>📍 {item.location}</p>

                                        <div className={styles.cardFooter}>
                                            <span className={styles.statusBadge}>
                                                {item.status}
                                            </span>

                                            <button
                                                onClick={() =>
                                                    navigate(`/item/${item._id}`)
                                                }
                                            >
                                                View →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* My Claims */}

                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div>
                            <p className={styles.sectionLabel}>
                                CLAIM ACTIVITY
                            </p>

                            <h3>My Claims</h3>
                        </div>
                    </div>

                    {claims.length === 0 ? (
                        <div className={styles.emptyState}>
                            <h4>No claims submitted</h4>

                            <p>
                                Claims you submit on found or lost items
                                will appear here.
                            </p>

                            <button onClick={() => navigate("/found-items")}>
                                Browse Found Items
                            </button>
                        </div>
                    ) : (
                        <div className={styles.claimGrid}>
                            {claims.map((claim) => (
                                <div
                                    className={styles.claimCard}
                                    key={claim._id}
                                >
                                    <div className={styles.claimHeader}>
                                        <h4>{claim.item?.itemName}</h4>

                                        <span className={styles.statusBadge}>
                                            {claim.status}
                                        </span>
                                    </div>

                                    {renderClaimVerificationDetails(claim)}

                                    {renderCollectionDetails(claim, "myClaims")}

                                    <button
                                        onClick={() =>
                                            navigate(`/item/${claim.item?._id}`)
                                        }
                                    >
                                        View Item →
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Claims Received */}

                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div>
                            <p className={styles.sectionLabel}>
                                ACTION REQUIRED
                            </p>

                            <h3>Claims Received on My Items</h3>
                        </div>
                    </div>

                    {receivedClaims.length === 0 ? (
                        <div className={styles.emptyState}>
                            <h4>No claims received</h4>

                            <p>
                                Claims submitted by other students will
                                appear here.
                            </p>
                        </div>
                    ) : (
                        <div className={styles.claimGrid}>
                            {receivedClaims.map((claim) => (
                                <div
                                    className={styles.claimCard}
                                    key={claim._id}
                                >
                                    <div className={styles.claimHeader}>
                                        <h4>{claim.item?.itemName}</h4>

                                        <span className={styles.statusBadge}>
                                            {claim.status}
                                        </span>
                                    </div>

                                    <div className={styles.claimDetails}>
                                        <p>
                                            <strong>Claimed By:</strong>{" "}
                                            {claim.claimedBy?.name || "Unknown"}
                                        </p>

                                        <p>
                                            <strong>Email:</strong>{" "}
                                            {claim.claimedBy?.email ? (
                                                <a
                                                    href={`mailto:${claim.claimedBy.email}`}
                                                >
                                                    {claim.claimedBy.email}
                                                </a>
                                            ) : (
                                                "Not available"
                                            )}
                                        </p>
                                    </div>

                                    {renderClaimVerificationDetails(claim)}

                                    {renderCollectionDetails(
                                        claim,
                                        "receivedClaims"
                                    )}

                                    {claim.status === "Pending" && (
                                        <div className={styles.claimActions}>
                                            <button
                                                className={styles.acceptButton}
                                                onClick={() =>
                                                    handleAcceptClick(claim)
                                                }
                                            >
                                                Accept Claim
                                            </button>

                                            <button
                                                className={styles.rejectButton}
                                                disabled={submitting}
                                                onClick={() =>
                                                    handleClaimAction(
                                                        claim._id,
                                                        "Rejected"
                                                    )
                                                }
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {/* Accept Claim Modal */}

            {selectedClaim && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <h3>Accept Claim</h3>

                        {selectedClaim.item?.type === "Lost" ? (
                            <>
                                <p>
                                    The finder has already provided the
                                    collection details. Review them below
                                    and confirm acceptance.
                                </p>

                                <div className={styles.collectionInfo}>
                                    <p>
                                        <strong>Collection Location:</strong>{" "}
                                        {selectedClaim.collectionLocation ||
                                            "Not provided"}
                                    </p>

                                    {selectedClaim.collectionNote && (
                                        <p>
                                            <strong>Note:</strong>{" "}
                                            {selectedClaim.collectionNote}
                                        </p>
                                    )}

                                    <p>
                                        <strong>Finder's Contact:</strong>{" "}
                                        {selectedClaim.claimantContactNumber ||
                                            "Not provided"}
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <p>
                                    Provide a collection location and your
                                    contact number so the claimant can
                                    collect the found item.
                                </p>

                                <label>Collection Location</label>

                                <input
                                    type="text"
                                    placeholder="e.g. Library Reception"
                                    value={collectionLocation}
                                    onChange={(e) =>
                                        setCollectionLocation(e.target.value)
                                    }
                                />

                                <label>Your Contact Number (10 digits)</label>

                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    placeholder="Enter your 10-digit number"
                                    value={contactNumber}
                                    onChange={(e) =>
                                        setContactNumber(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 10)
                                        )
                                    }
                                />

                                <label>Note (Optional)</label>

                                <textarea
                                    placeholder="e.g. Collect between 2 PM and 4 PM"
                                    value={collectionNote}
                                    onChange={(e) =>
                                        setCollectionNote(e.target.value)
                                    }
                                />
                            </>
                        )}

                        <div className={styles.modalActions}>
                            <button
                                className={styles.cancelModalButton}
                                disabled={submitting}
                                onClick={resetModal}
                            >
                                Cancel
                            </button>

                            <button
                                className={styles.confirmAcceptButton}
                                disabled={submitting}
                                onClick={handleConfirmAccept}
                            >
                                {submitting
                                    ? "Please wait..."
                                    : "Confirm Accept"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserDashboard;
