import axios from 'axios';

const ALADHAN_BASE_URL = 'http://api.aladhan.com/v1';

/**
 * Fetches prayer timings for a given date.
 * If date is not provided, defaults to today.
 *
 * @param {string} city
 * @param {string} country
 * @param {number} method - Calculation method
 * @param {string} [date] - DD-MM-YYYY format
 */
export async function fetchTimings(city, country, method = 2, date = null) {
    try {
        const endpoint = date
            ? `${ALADHAN_BASE_URL}/timingsByCity/${date}`
            : `${ALADHAN_BASE_URL}/timingsByCity`;

        const params = {
            city,
            country,
            method,
        };

        const response = await axios.get(endpoint, { params });
        if (response.data && response.data.code === 200) {
            return response.data;
        } else {
            throw new Error('Invalid response from Aladhan API');
        }
    } catch (error) {
        if (error.response && error.response.data && error.response.data.data) {
            throw new Error(`API Error: ${error.response.data.data}`);
        }
        throw new Error(`Failed to fetch timings: ${error.message}`);
    }
}
