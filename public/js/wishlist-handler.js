// Wishlist Handler JavaScript

// Toggle wishlist heart icon
async function toggleWishlist(gameId, heartIcon) {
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
                heartIcon.style.color = '#ff4d4d';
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

// Initialize wishlist icons on page load
document.addEventListener('DOMContentLoaded', async function () {
    const heartIcons = document.querySelectorAll('.wishlist-heart');

    // Check wishlist status for all games on the page
    for (const heartIcon of heartIcons) {
        const gameId = heartIcon.dataset.gameId;

        try {
            const response = await fetch(`/wishlist/check/${gameId}`);
            const data = await response.json();

            if (data.inWishlist) {
                heartIcon.classList.add('in-wishlist');
                heartIcon.style.color = '#ff4d4d';
            }
        } catch (error) {
            console.error('Error checking wishlist status:', error);
        }
    }
});
