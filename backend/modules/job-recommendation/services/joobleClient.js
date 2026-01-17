import axios from 'axios';
import { config } from '../../../config/environment.js';
import logger from '../../../utils/logger.js';

const JOOBLE_BASE_URL = 'https://jooble.org/api';

/**
 * Fetch jobs from Jooble API.
 * @param {Object} params
 * @returns {Promise<Object>}
 */
export async function fetchJobsFromJooble(params = {}) {
  const {
    keywords = '',
    location = '',
    page = 1,
  } = params;

  if (!config.joobleApiKey) {
    logger.warn('Jooble API key not configured');
    return { jobs: [], totalCount: 0 };
  }

  try {
    const url = `${JOOBLE_BASE_URL}/${config.joobleApiKey}`;
    const payload = {
      keywords,
      location,
      page,
    };

    const response = await axios.post(url, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });

    return response.data || { jobs: [], totalCount: 0 };
  } catch (error) {
    logger.error('Jooble API error:', error?.message || error);
    throw error;
  }
}

/**
 * Fetch multiple pages from Jooble to get more jobs
 * @param {Object} params
 * @param {number} maxPages - Maximum number of pages to fetch (default: 5)
 * @returns {Promise<Object>}
 */
export async function fetchMultiplePagesFromJooble(params = {}, maxPages = 5) {
  const {
    keywords = '',
    location = '',
  } = params;

  if (!config.joobleApiKey) {
    logger.warn('Jooble API key not configured');
    return { jobs: [], totalCount: 0 };
  }

  try {
    const allJobs = [];
    let totalCount = 0;

    // Fetch multiple pages in parallel
    const pagePromises = [];
    for (let page = 1; page <= maxPages; page++) {
      pagePromises.push(fetchJobsFromJooble({ keywords, location, page }));
    }

    const results = await Promise.allSettled(pagePromises);
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value.jobs) {
        allJobs.push(...result.value.jobs);
        if (index === 0) {
          totalCount = result.value.totalCount || 0;
        }
      } else {
        logger.warn(`Failed to fetch page ${index + 1}`);
      }
    });

    // Remove duplicates based on job link
    const uniqueJobs = Array.from(
      new Map(allJobs.map(job => [job.link || job.id, job])).values()
    );

    return {
      jobs: uniqueJobs,
      totalCount: Math.max(totalCount, uniqueJobs.length),
    };
  } catch (error) {
    logger.error('Jooble multi-page fetch error:', error?.message || error);
    throw error;
  }
}
