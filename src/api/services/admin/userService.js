// src/api/services/admin/menuService.js

import { apiService } from './apiService';
import { API_BASE_URL, API_VERSION } from '@/api/config';
import { getAuthToken } from './authService';

class UserService {
  constructor() {
    this.baseEndpoint = `admin/${API_VERSION}`;
  }

  /**
   * Get users with pagination and optional name filter
   * @param {Object} params - Query parameters
   * @param {number} [params.current_page=1] - Current page number
   * @param {number} [params.per_page=10] - Items per page
   * @param {string} [params.name] - Optional name filter
   * @returns {Promise<Object>} - Users data with pagination
   */
  async getUsers(params = {}) {
    try {
      if (!getAuthToken()) {
        throw new Error('Authentication required. Please log in.');
      }

      // Set default values
      const queryParams = {
        current_page: 1,
        per_page: 10,
        ...params,
      };

      // Build query string
      const queryString = new URLSearchParams();
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryString.append(key, value);
        }
      });

      const endpoint = `/${this.baseEndpoint}/users${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      console.log('Fetching users with endpoint:', endpoint); // Debug log

      const response = await apiService.get(endpoint);
      return response;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  /**
   * Download a CSV of all users matching the filters
   * @param {Object} params - Optional filters: name, donation_status (all | donors | non-donors)
   * @returns {Promise<Blob>} - The CSV file
   */
  async exportUsers(params = {}) {
    if (!getAuthToken()) {
      throw new Error('Authentication required. Please log in.');
    }

    const queryString = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryString.append(key, value);
      }
    });

    const endpoint = `/${this.baseEndpoint}/users/export${queryString.toString() ? `?${queryString.toString()}` : ''}`;

    // Keep the default JSON Accept header so errors (401, 422) come back as JSON
    return apiService.get(endpoint, { responseType: 'blob' });
  }

  /**
   * Get user details by ID
   * @param {number} userId - User ID
   * @returns {Promise<Object>} - User details
   */
  async getUserDetails(userId) {
    if (!getAuthToken()) {
      throw new Error('Authentication required. Please log in.');
    }

    if (!userId) {
      throw new Error('User ID is required');
    }

    try {
      const endpoint = `/${this.baseEndpoint}/users/details/${userId}`;
      const response = await apiService.get(endpoint);
      return response;
    } catch (error) {
      console.error(`Error fetching user details for ID ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Reset user password
   * @param {number} userId - User ID
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} - Response from API
   */
  async resetUserPassword(userId, newPassword) {
    if (!getAuthToken()) {
      throw new Error('Authentication required. Please log in.');
    }

    if (!userId) {
      throw new Error('User ID is required');
    }

    if (!newPassword || newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long');
    }

    try {
      const endpoint = `/${this.baseEndpoint}/users/reset-password`;
      const response = await apiService.patch(endpoint, {
        user_id: userId,
        password: newPassword,
      });
      return response;
    } catch (error) {
      console.error(`Error resetting password for user ID ${userId}:`, error);
      throw error;
    }
  }
}

export const userService = new UserService();
