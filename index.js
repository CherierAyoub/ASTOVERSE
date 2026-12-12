import express from 'express';
import { createApp } from './backend/src/app.js';

// Vercel detects this Express entry point and runs it as a serverless function.
const app = createApp();

if (typeof app !== 'function' || typeof express !== 'function') {
  throw new Error('Failed to initialize the ASTRODETECTIVE Express application.');
}

export default app;
