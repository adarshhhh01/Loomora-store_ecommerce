import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import mongoose from 'mongoose';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import automationRoutes from './routes/automationRoutes.js';
import cron from 'node-cron';
import { syncProducts } from './services/productSync.js';
dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' })); app.use(morgan('dev'));
app.get('/api/health', (_req,res)=>res.json({ok:true,service:'Loomora API',mode:process.env.CASHFREE_APP_ID?'gateway-configured':'demo'}));
app.use('/api/automation', automationRoutes);
app.use('/api/products', productRoutes); app.use('/api/orders', orderRoutes); app.use('/api/payments', paymentRoutes);
app.use((err,_req,res,_next)=>{ console.error(err); res.status(err.status||500).json({message:err.message||'Something went wrong'}); });
const port = Number(process.env.PORT) || 5000;
if(process.env.MONGO_URI){ mongoose.connect(process.env.MONGO_URI).then(()=>{ console.log('MongoDB connected'); if(process.env.SHEETS_CSV_URL && process.env.SHEETS_SYNC_CRON){ cron.schedule(process.env.SHEETS_SYNC_CRON, async()=>{ try{ const response=await fetch(process.env.SHEETS_CSV_URL); if(!response.ok)throw new Error(`Sheet fetch failed: ${response.status}`); await syncProducts({csvText:await response.text()}); console.log('Scheduled product sync complete'); }catch(e){console.error('Scheduled product sync failed:',e.message);} }); console.log('Scheduled Sheets sync enabled'); } }).catch(e=>console.error('MongoDB connection failed:',e.message)); }
const server=app.listen(port,()=>console.log(`Loomora API running on http://localhost:${port}`));
server.on('error',error=>{
 if(error.code==='EADDRINUSE'){
  console.error(`Port ${port} is already in use. Stop the other process or set PORT to an available port.`);
  process.exitCode=1;
  return;
 }
 console.error('The API server could not start:',error.message);
 process.exitCode=1;
});
