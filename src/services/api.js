
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function getPopularMovies() {
    const response = await fetch(`${API_BASE_URL}/api/movies/popular`);

    if (!response.ok) {
        throw new Error('Unable to fetch movies');
    }

    return await response.json();
}

export async function getBooks() {
    const response = await fetch(`${API_BASE_URL}/api/books`);

    if (!response.ok) {
        throw new Error('Unable to fetch books');
    }

    return await response.json();
}

export async function getPopularMusic() {
    const response = await fetch(`${API_BASE_URL}/api/music`);

    if (!response.ok) {
        throw new Error('Unable to fetch music');
    }

    return await response.json();
}

// Register a new user
export async function registerUser(userData) {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
    }

    return data;
}

// Login an existing user
export async function loginUser(userData) {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Login failed');
    }

    return data;
}

// Add an item to the user's archive
export async function addMediaToArchive(mediaData) {
    const response = await fetch(`${API_BASE_URL}/api/archive`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(mediaData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Unable to add item to archive');
    }

    return data;
}

export async function getUserArchive(userId) {
    const response = await fetch(`${API_BASE_URL}/api/archive/${userId}`);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch archive');
    }

    return data;
}

export async function removeMediaFromArchive(userId, mediaId) {
    const response = await fetch(
        `${API_BASE_URL}/api/archive/${userId}/${mediaId}`,
        {
            method: 'DELETE',
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Unable to remove item from archive');
    }

    return data;
}

export default API_BASE_URL;

export async function submitReview(reviewData) {
    const response = await fetch(`${API_BASE_URL}/api/reviews`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Unable to submit review');
    }

    return data;
}

export async function getReviews() {
    const response = await fetch(`${API_BASE_URL}/api/reviews`);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch reviews');
    }

    return data;
}

export async function deleteReview(reviewId, userId) {
    const response = await fetch(
        `${API_BASE_URL}/api/reviews/${reviewId}/${userId}`,
        {
            method: 'DELETE',
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Unable to delete review');
    }

    return data;
}
