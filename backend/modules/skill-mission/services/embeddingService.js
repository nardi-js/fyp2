import OpenAI from 'openai';
import logger from '../../../utils/logger.js';

export const EMBEDDING_MODEL = 'text-embedding-3-small';
const DEFAULT_BATCH_SIZE = 100;
let client = null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryable = (error) => {
  const status = error?.status || error?.response?.status;
  if (status === 429 || (status >= 500 && status < 600)) {
    return true;
  }

  const code = error?.code;
  return code === 'ETIMEDOUT' || code === 'ECONNRESET' || code === 'EAI_AGAIN';
};

const withRetries = async (fn, options = {}) => {
  const retries = options.retries ?? 3;
  const baseDelayMs = options.baseDelayMs ?? 500;

  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      attempt += 1;
      if (!isRetryable(error) || attempt > retries) {
        throw error;
      }

      const waitMs = baseDelayMs * Math.pow(2, attempt - 1);
      logger.warn(`OpenAI embedding retry ${attempt}/${retries} after ${waitMs}ms`);
      await sleep(waitMs);
    }
  }
};

const validateApiKey = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set');
  }
};

const getClient = () => {
  validateApiKey();
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
};

export const embedText = async (text, options = {}) => {
  validateApiKey();

  const input = typeof text === 'string' ? text.trim() : '';
  if (!input) {
    return [];
  }

  const requestId = options.requestId || 'embedding-single';

  try {
    return await withRetries(async () => {
      const response = await getClient().embeddings.create({
        model: EMBEDDING_MODEL,
        input
      });

      const embedding = response?.data?.[0]?.embedding;
      if (!embedding) {
        throw new Error('Embedding response was empty');
      }

      return embedding;
    });
  } catch (error) {
    logger.error(`Embedding failed for ${requestId} (length=${input.length})`, error.message);
    throw error;
  }
};

export const embedBatch = async (texts, options = {}) => {
  validateApiKey();

  const inputTexts = Array.isArray(texts) ? texts.map((text) => (text || '').trim()) : [];
  if (inputTexts.length === 0) {
    return [];
  }

  const batchSize = options.batchSize || DEFAULT_BATCH_SIZE;
  const requestId = options.requestId || 'embedding-batch';
  const results = [];

  for (let i = 0; i < inputTexts.length; i += batchSize) {
    const batch = inputTexts.slice(i, i + batchSize);

    try {
      const embeddings = await withRetries(async () => {
        const response = await getClient().embeddings.create({
          model: EMBEDDING_MODEL,
          input: batch
        });

        const data = response?.data || [];
        return data.map((item) => item.embedding || []);
      });

      results.push(...embeddings);
    } catch (error) {
      logger.error(`Batch embedding failed for ${requestId} (batch size=${batch.length})`, error.message);
      throw error;
    }

    if (i + batchSize < inputTexts.length) {
      await sleep(200);
    }
  }

  return results;
};

export default {
  embedText,
  embedBatch,
  EMBEDDING_MODEL
};
