import React, { useState } from 'react';

// --- MOCK DEPENDENCIES FOR SINGLE FILE EXECUTION ---
// Define color constants based on user's original code
const BLUES = { softNavy: '#3A4750', mutedTeal: '#638A88' };
const SOFT_WARM_SHADES = { rust: '#C8553D', lightCoral: '#F28F79' };
const NEUTRALS = { ivory: '#FAF3E0', warmBeige: '#DCDCDC' };

// Mock useNavigate and getAuthStatus for self-contained file
const useNavigate = () => (path) => console.log('Navigating to:', path);
const getAuthStatus = () => ({ isLoggedIn: true, role: 'Seller' });
// --- END MOCK DEPENDENCIES ---


// Styling configuration for the form (using original styles)
const containerStyle = {
    padding: '40px',
    backgroundColor: NEUTRALS.ivory,
    minHeight: '80vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    fontFamily: 'Inter, sans-serif'
};

const formCardStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
    padding: '40px',
    maxWidth: '600px',
    width: '100%',
};

const inputGroupStyle = {
    marginBottom: '20px',
};

const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: BLUES.softNavy,
};

const inputStyle = {
    width: '100%',
    padding: '12px',
    border: `1px solid ${NEUTRALS.warmBeige}`,
    borderRadius: '8px',
    boxSizing: 'border-box',
    fontSize: '1rem',
};

const buttonStyle = {
    width: '100%',
    padding: '15px',
    backgroundColor: SOFT_WARM_SHADES.rust,
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
};


const CreateAuction = () => {
    const navigate = useNavigate();
    const auth = getAuthStatus();
    
    // State to hold form text data
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        imageUrl: '', // State for Image URL
        startingBid: '', // Maps to StartPrice in DTO
        endDate: '',     // Maps to EndTime in DTO
    });

    // NEW STATE: To hold the selected file object
    const [imageFile, setImageFile] = useState(null);
    
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Redirect non-sellers or logged-out users (Client-side protection)
    if (!auth.isLoggedIn || auth.role !== 'Seller') {
        setTimeout(() => navigate('/login'), 100);
        return <div style={containerStyle}><p>Redirecting to login...</p></div>;
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // NEW: Handler for file input change
    const handleFileChange = (e) => {
        // Only take the first file selected
        setImageFile(e.target.files[0]); 
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        // --- IMPORTANT: Use FormData for file uploads (multipart/form-data) ---
        const data = new FormData();
        
        // Append all text fields
        data.append('Title', formData.title);
        data.append('Description', formData.description);
        data.append('StartPrice', parseFloat(formData.startingBid));
        data.append('EndTime', formData.endDate);

        // Append the file if selected. Name MUST be 'ImageFile' to match C# DTO.
        if (imageFile) {
            data.append('ImageFile', imageFile);
        }
        
        // Append ImageUrl only if no file is selected.
        if (formData.imageUrl && !imageFile) {
            data.append('ImageUrl', formData.imageUrl);
        }
        
        // Get the JWT token from storage
        const token = localStorage.getItem('token');
        if (!token) {
            setMessage('Authentication error: Please log in again.');
            setLoading(false);
            return;
        }

        try {
            // --- START ACTUAL FETCH LOGIC ---
            // NOTE: When using FormData, DO NOT set the 'Content-Type' header.
            const response = await fetch('https://localhost:7077/api/auctions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`, 
                },
                body: data, // Send the FormData object
            });
            
            const result = await response.json();

            if (response.ok) {
                setMessage(`✅ Auction created successfully! ID: ${result.auctionId || result.AuctionId}`);
                // Clear the form
                setFormData({ title: '', description: '', imageUrl: '', startingBid: '', endDate: '' });
                setImageFile(null); // Clear the file state
                
                // Navigate to the list or detail page after a delay
                setTimeout(() => navigate('/auctions'), 1500); 

            } else {
                setMessage(`❌ Failed to create auction: ${result.message || 'Unknown error'}`);
            }

        } catch (error) {
            console.error('Network or server error:', error);
            setMessage('❌ Network error. Check if the backend is running and reachable.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            <div style={formCardStyle}>
                <h2 style={{ color: SOFT_WARM_SHADES.rust, textAlign: 'center', marginBottom: '30px' }}>
                    Create New Auction Listing
                </h2>
                
                <form onSubmit={handleSubmit}>
                    
                    <div style={inputGroupStyle}>
                        <label style={labelStyle} htmlFor="title">Item Title</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            style={inputStyle}
                            required
                        />
                    </div>

                    <div style={inputGroupStyle}>
                        <label style={labelStyle} htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            style={{ ...inputStyle, minHeight: '100px' }}
                            required
                        />
                    </div>

                    {/* --- NEW: File Upload Input Field --- */}
                    <div style={inputGroupStyle}>
                        <label style={labelStyle} htmlFor="imageFile">Upload Image File (Optional)</label>
                        <input
                            type="file"
                            id="imageFile"
                            name="imageFile"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={inputStyle}
                        />
                        {imageFile && (
                            <p style={{ marginTop: '5px', fontSize: '0.9rem', color: BLUES.mutedTeal }}>
                                Selected: {imageFile.name}
                            </p>
                        )}
                    </div>
                    {/* --- END NEW FIELD --- */}

                    {/* --- EXISTING: Image URL Input Field (Now exclusive with file) --- */}
                    <div style={{ ...inputGroupStyle, opacity: imageFile ? 0.5 : 1 }}>
                        <label style={labelStyle} htmlFor="imageUrl">
                            OR Enter Image URL (Optional)
                        </label>
                        <input
                            type="url"
                            id="imageUrl"
                            name="imageUrl"
                            placeholder="e.g., https://example.com/item.jpg"
                            value={formData.imageUrl}
                            onChange={handleChange}
                            style={inputStyle}
                            // Disable if a file is selected to encourage one method
                            disabled={!!imageFile} 
                        />
                        <p style={{ fontSize: '0.85rem', color: BLUES.softNavy, marginTop: '5px' }}>
                            If a file is uploaded, the URL field is ignored.
                        </p>
                    </div>
                    {/* --- END EXISTING FIELD --- */}

                    <div style={inputGroupStyle}>
                        <label style={labelStyle} htmlFor="startingBid">Starting Bid ($)</label>
                        <input
                            type="number"
                            id="startingBid"
                            name="startingBid"
                            value={formData.startingBid}
                            onChange={handleChange}
                            style={inputStyle}
                            step="0.01"
                            min="0.01"
                            required
                        />
                    </div>

                    <div style={inputGroupStyle}>
                        <label style={labelStyle} htmlFor="endDate">Auction End Time</label>
                        <input
                            type="datetime-local"
                            id="endDate"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            style={inputStyle}
                            required
                        />
                    </div>

                    <button type="submit" style={buttonStyle} disabled={loading}>
                        {loading ? 'Submitting...' : 'Create Auction'}
                    </button>
                </form>
                
                {message && (
                    <p style={{ 
                        marginTop: '20px', 
                        textAlign: 'center', 
                        color: message.includes('✅') ? BLUES.mutedTeal : SOFT_WARM_SHADES.rust,
                        fontWeight: 'bold',
                    }}>
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
};

export default CreateAuction;
