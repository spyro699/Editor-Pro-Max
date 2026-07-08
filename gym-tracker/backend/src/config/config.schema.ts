import * as Joi from 'joi';

// Config validada al arrancar: un secreto ausente impide el boot,
// nunca falla silenciosamente en runtime.
export const configSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().default(3000),
  DATABASE_URL: Joi.string().uri().required(),
  REDIS_URL: Joi.string().uri().required(),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_TTL: Joi.string().default('15m'),
  JWT_REFRESH_TTL_DAYS: Joi.number().default(30),
  ANTHROPIC_API_KEY: Joi.string().required(),
  AI_MODEL: Joi.string().default('claude-sonnet-5'),
  S3_BUCKET: Joi.string().required(),
  S3_REGION: Joi.string().default('eu-west-1'),
  FCM_SERVICE_ACCOUNT_JSON: Joi.string().optional(),
  CORS_ORIGINS: Joi.string().optional(),
});
