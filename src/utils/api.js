// export const BASE_URL = 'http://192.168.1.32:4000';
export const BASE_URL = 'https://sos-backend.amptechnology.in';
import { getToken } from './storage'; // Ensure getToken returns a valid token

export const apiCall = async (
  endpoint,
  method = 'GET',
  body = null,
  token = null,
) => {
  const headers = { 'Content-Type': 'application/json' };

  // Fetch token if not provided
  if (!token) {
    token = await getToken();
  }

  // Attach token if present
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Build URL and config
  let url = `${BASE_URL}${endpoint}`;
  const config = { method, headers };

  // Only append body for methods that allow it
  if (body && method !== 'GET' && method !== 'HEAD') {
    config.body = JSON.stringify(body);
  }

  // For GET/HEAD, serialize body as query parameters
  if (body && (method === 'GET' || method === 'HEAD')) {
    const query = new URLSearchParams(body).toString();
    url += url.includes('?') ? `&${query}` : `?${query}`;
  }

  // Debug logs for troubleshooting
  console.log('API URL:', url);
  console.log('API Method:', method);
  console.log('Headers:', headers);
  if (config.body) console.log('Request Body:', config.body);

  try {
    const response = await fetch(url, config);

    // Parse response as JSON
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      // If the response is not valid JSON, handle gracefully
      throw new Error('Received non-JSON response');
    }

    // Handle HTTP errors
    if (!response.ok) {
      // Optionally log error for debugging
      console.log('API Error:', response.status, data);

      // If API provides a message, throw it
      throw new Error(data?.message || `HTTP error ${response.status}`);
    }
    return data;
  } catch (error) {
    // Show error in console for better traceability
    console.log('apiCall error:', error);
    throw error;
  }
};
