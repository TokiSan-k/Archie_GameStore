// Wishlist Handler JavaScript

// Toggle wishlist heart icon
async function toggleWishlist(event, gameId, heartIcon) {
    // Prevent the card's onclick from firing
    event.stopPropagation();
    event.preventDefault();

    try {
        // Check if already in wishlist
        const isInWishlist = heartIcon.classList.contains('in-wishlist');

        const endpoint = isInWishlist ? '/wishlist/remove' : '/wishlist/add';

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gameId })
        });

        const data = await response.json();

        // Check if user needs to login
        if (response.status === 401) {
            // Redirect to login
            window.location.href = '/auth/login?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
            return;
        }

        if (data.success) {
            // Toggle visual state
            if (data.inWishlist) {
                heartIcon.classList.add('in-wishlist');
                heartIcon.style.color = '#fc0000ff';
                heartIcon.style.text = 'Added to Wishlist';
            } else {
                heartIcon.classList.remove('in-wishlist');
                heartIcon.style.color = '';
            }
        } else {
            console.error('Error:', data.message);
        }
    } catch (error) {
        console.error('Error toggling wishlist:', error);
    }
}

// Initialize wishlist state on page load
document.addEventListener('DOMContentLoaded', async function () {
    try {
        // Fetch user's wishlist once
        const response = await fetch('/wishlist/api/items');
        if (!response.ok) return; // User not logged in or error

        const data = await response.json();
        const wishlistIds = data.wishlist || [];

        // Update all heart icons on game cards
        document.querySelectorAll('.wishlist-heart').forEach(heart => {
            const gameId = parseInt(heart.dataset.gameId);
            if (wishlistIds.includes(gameId)) {
                heart.classList.add('in-wishlist');
                heart.style.color = '#fc0000ff';
            }
        });

        // Update Add to Wishlist button on game details page if present
        const addToWishlistBtn = document.querySelector('.btn-primary[onclick*="toggleWishlist"]');
        if (addToWishlistBtn) {
            // Extract game ID from onclick attribute
            const onclickAttr = addToWishlistBtn.getAttribute('onclick');
            const gameIdMatch = onclickAttr.match(/toggleWishlist\((\d+),/);

            if (gameIdMatch) {
                const gameId = parseInt(gameIdMatch[1]);
                if (wishlistIds.includes(gameId)) {
                    addToWishlistBtn.style.backgroundColor = '#fc0000ff';
                    addToWishlistBtn.innerHTML = '<i class="fas fa-heart"></i> In Wishlist';
                    addToWishlistBtn.classList.add('in-wishlist');
                }
            }
        }
    } catch (error) {
        console.error('Error initializing wishlist state:', error);
    }
});
