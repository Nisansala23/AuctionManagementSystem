import React, { useState, useEffect } from 'react';

// --- COLOR DEFINITIONS FOR SELF-CONTAINED EXECUTION ---
const BLUES = { softNavy: '#3A4750', mutedTeal: '#638A88' };
const SOFT_WARM_SHADES = { rust: '#C8553D', lightCoral: '#F28F79' };
const NEUTRALS = { ivory: '#FAF3E0', warmBeige: '#DCDCDC' };
// --- END COLOR DEFINITIONS ---

// Mock useNavigate for self-contained file (simulates React Router's navigation)
const useNavigate = () => (path) => console.log('Navigating to:', path);

// --- Component Styles (Using defined colors and inline styles) ---
const styles = {
    pageContainer: {
        backgroundColor: NEUTRALS.ivory,
        minHeight: '100vh',
        padding: '2rem 1rem',
        fontFamily: 'Inter, sans-serif',
    },
    header: {
        textAlign: 'center',
        color: BLUES.softNavy,
        marginBottom: '2.5rem',
        fontSize: '2.5rem',
        fontWeight: '700',
    },
    grid: {
        display: 'grid',
        gap: '1.5rem',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        maxWidth: '1200px',
        margin: '0 auto',
    },
    card: {
        backgroundColor: 'white',
        borderRadius: '0.75rem',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
    },
    cardHover: {
        transform: 'translateY(-4px)',
        boxShadow: '0 10px 15px rgba(0, 0, 0, 0.2)',
    },
    image: {
        width: '100%',
        height: '200px',
        objectFit: 'cover',
        borderBottom: `1px solid ${NEUTRALS.warmBeige}`,
    },
    content: {
        padding: '1rem',
    },
    title: {
        fontSize: '1.25rem',
        fontWeight: '600',
        color: BLUES.softNavy,
        marginBottom: '0.5rem',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    price: {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: SOFT_WARM_SHADES.rust,
        marginTop: '0.5rem',
    },
    timer: {
        fontSize: '0.9rem',
        color: BLUES.mutedTeal,
        fontWeight: '500',
    },
    skeleton: {
        height: '200px',
        backgroundColor: NEUTRALS.warmBeige,
        borderRadius: '0.75rem 0.75rem 0 0',
        animation: 'pulse 1.5s infinite',
    },
    skeletonText: {
        height: '1rem',
        backgroundColor: NEUTRALS.warmBeige,
        borderRadius: '4px',
        marginBottom: '0.5rem',
    },
    error: {
        textAlign: 'center',
        color: SOFT_WARM_SHADES.rust,
        fontSize: '1.2rem',
        fontWeight: '600',
        padding: '2rem',
    },
    emptyMessage: {
        textAlign: 'center', 
        color: BLUES.softNavy, 
        fontSize: '1.2rem', 
        padding: '2rem'
    }
};

// Helper function to format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
};

// Helper component for loading state
const AuctionCardSkeleton = () => (
    <>
        <style dangerouslySetInnerHTML={{ __html: `
            @keyframes pulse {
                0% { opacity: 1; }
                50% { opacity: 0.5; }
                100% { opacity: 1; }
            }
        `}} />
        <div style={styles.card}>
            <div style={styles.skeleton}></div>
            <div style={styles.content}>
                <div style={{...styles.skeletonText, width: '80%'}}></div>
                <div style={{...styles.skeletonText, width: '50%'}}></div>
                <div style={{...styles.skeletonText, width: '60%', marginTop: '1rem'}}></div>
            </div>
        </div>
    </>
);


// --- Main AuctionList Component ---
const AuctionList = () => {
    // Initial state set to an empty array is CRITICAL for safety
    const [auctions, setAuctions] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const [hoveredCard, setHoveredCard] = useState(null);
    
    useEffect(() => {
        const fetchAuctions = async () => {
            setLoading(true);
            setError(null);
            
            try {
                const response = await fetch('https://localhost:7077/api/auctions');

                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}. Check C# API is running.`);
                }
                
                const data = await response.json();
                
                // 🛑 NEW DEBUGGING/SAFETY LOGIC: Check data type before setting state
                if (!Array.isArray(data)) {
                    console.error("API Error: Received data is NOT an array. Received:", data);
                    // Force the state to an empty array to prevent the crash
                    setAuctions([]);
                    return; 
                }

                setAuctions(data);

            } catch (err) {
                console.error("Failed to fetch auctions:", err);
                setError('Failed to load auction listings. Please ensure the backend API is running and accessible.');
            } finally {
                setLoading(false);
            }
        };

        fetchAuctions();
    }, []); 

    const AuctionCard = ({ auction }) => {
        // AuctionCard logic remains the same
        const endTime = new Date(auction.endTime);
        const timeRemaining = endTime - new Date();
        const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        const isEnded = timeRemaining <= 0;
        
        const timerText = isEnded
            ? "Auction Ended"
            : `${days}d ${hours}h left`;

        const cardStyle = hoveredCard === auction.auctionId 
            ? {...styles.card, ...styles.cardHover}
            : styles.card;

        const handleCardClick = () => {
            navigate(`/auctions/${auction.auctionId}`);
        }

        return (
            <div 
                style={cardStyle} 
                onClick={handleCardClick}
                onMouseEnter={() => setHoveredCard(auction.auctionId)}
                onMouseLeave={() => setHoveredCard(null)}
            >
                <img 
                    // CRITICAL FIX: Ensure image URLs starting with '/' are prefixed with the full host URL
                    src={auction.imageUrl ? auction.imageUrl.startsWith('/') ? `https://localhost:7077${auction.imageUrl}` : auction.imageUrl : "https://placehold.co/600x400/DCDCDC/3A4750?text=No+Image"} 
                    alt={auction.title} 
                    style={styles.image}
                    onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = "https://placehold.co/600x400/DCDCDC/3A4750?text=Image+Failed+to+Load";
                    }}
                />
                <div style={styles.content}>
                    <h3 style={styles.title}>{auction.title}</h3>
                    <p style={{ color: BLUES.softNavy, fontSize: '0.9rem', marginBottom: '1rem' }}>
                        {auction.description ? `${auction.description.substring(0, 50)}${auction.description.length > 50 ? '...' : ''}` : 'No description.'}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <div>
                            <p style={{ fontSize: '0.75rem', color: BLUES.softNavy }}>Current Price</p>
                            <p style={styles.price}>{formatCurrency(auction.currentPrice)}</p>
                        </div>
                        <p style={{ 
                            ...styles.timer,
                            color: isEnded ? SOFT_WARM_SHADES.rust : BLUES.mutedTeal
                        }}>
                            {timerText}
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div style={styles.pageContainer}>
                <h2 style={styles.header}>Current Listings</h2>
                <div style={styles.grid}>
                    {[...Array(6)].map((_, i) => <AuctionCardSkeleton key={i} />)}
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div style={styles.pageContainer}>
                <p style={styles.error}>❌ {error}</p>
            </div>
        );
    }
    
    // Check for an empty array after loading
    if (auctions.length === 0) {
        return (
            <div style={styles.pageContainer}>
                <h2 style={styles.header}>Current Listings</h2>
                <p style={styles.emptyMessage}>
                    No active auctions found. Be the first to list an item!
                </p>
            </div>
        );
    }

    // FINAL RENDER: This is where the old error occurred.
    return (
        <div style={styles.pageContainer}>
            <h2 style={styles.header}>Live Auctions</h2>
            <div style={styles.grid}>
                {/* 🛑 ULTIMATE FIX: Array.isArray() check ensures .map() is ONLY called on an array */}
                {Array.isArray(auctions) ? (
                    auctions.map(auction => (
                        <AuctionCard key={auction.auctionId} auction={auction} />
                    ))
                ) : (
                    <p style={styles.emptyMessage}>
                        Data format error. Please check the backend response.
                    </p>
                )}
            </div>
        </div>
    );
};

export default AuctionList;