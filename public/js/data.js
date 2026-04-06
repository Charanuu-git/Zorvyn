'use strict';

// ── CATEGORY DEFINITIONS ──────────────────────────────────────────────────
const CATEGORIES = {
  income:  ['Salary','Freelance','Investments','Rental','Bonus','Other Income'],
  expense: ['Housing','Food & Dining','Transport','Entertainment','Healthcare',
            'Shopping','Utilities','Education','Travel','Subscriptions','Other'],
};

const CAT_META = {
  'Salary':        { icon:'work',           color:'#10b981' },
  'Freelance':     { icon:'computer',        color:'#06b6d4' },
  'Investments':   { icon:'trending_up',     color:'#8b5cf6' },
  'Rental':        { icon:'home',            color:'#f59e0b' },
  'Bonus':         { icon:'card_giftcard',   color:'#ec4899' },
  'Other Income':  { icon:'payments',        color:'#10b981' },
  'Housing':       { icon:'house',           color:'#6366f1' },
  'Food & Dining': { icon:'restaurant',      color:'#f59e0b' },
  'Transport':     { icon:'directions_car',  color:'#3b82f6' },
  'Entertainment': { icon:'movie',           color:'#ec4899' },
  'Healthcare':    { icon:'favorite',        color:'#ef4444' },
  'Shopping':      { icon:'shopping_cart',   color:'#8b5cf6' },
  'Utilities':     { icon:'bolt',            color:'#06b6d4' },
  'Education':     { icon:'school',          color:'#10b981' },
  'Travel':        { icon:'flight',          color:'#f59e0b' },
  'Subscriptions': { icon:'autorenew',       color:'#6366f1' },
  'Other':         { icon:'inventory_2',     color:'#4a566d' },
};

const DONUT_COLORS = [
  '#ff535b', // red       – Housing
  '#3b82f6', // blue      – Food & Dining
  '#10b981', // emerald   – Transport
  '#f59e0b', // amber     – Shopping
  '#8b5cf6', // violet    – Entertainment
  '#06b6d4', // cyan      – Utilities
  '#ec4899', // pink      – Healthcare
  '#84cc16', // lime      – Travel
  '#f97316', // orange    – Subscriptions
  '#6366f1', // indigo    – Education
];

// ── SEED TRANSACTIONS ─────────────────────────────────────────────────────
const SEED = [
  { id:'t1',  date:'2026-04-01', description:'Monthly Salary (TCS)',        category:'Salary',        type:'income',  amount:5500 },
  { id:'t2',  date:'2026-04-02', description:'Disney+ Hotstar',             category:'Subscriptions', type:'expense', amount:15.99 },
  { id:'t3',  date:'2026-04-03', description:'BigBasket Groceries',         category:'Food & Dining', type:'expense', amount:87.50 },
  { id:'t4',  date:'2026-04-04', description:'Freelance App Dev',           category:'Freelance',     type:'income',  amount:1200 },
  { id:'t5',  date:'2026-04-05', description:'BESCOM Electricity Bill',     category:'Utilities',     type:'expense', amount:95.00 },
  { id:'t6',  date:'2026-04-06', description:'Cult.fit Membership',         category:'Healthcare',    type:'expense', amount:49.99 },
  { id:'t7',  date:'2026-04-07', description:'Ola Cabs',                    category:'Transport',     type:'expense', amount:32.00 },
  { id:'t8',  date:'2026-04-08', description:'Flipkart Big Billion Days',   category:'Shopping',      type:'expense', amount:145.00 },
  { id:'t9',  date:'2026-04-09', description:'Reliance Industries Dividend',category:'Investments',   type:'income',  amount:320 },
  { id:'t10', date:'2026-04-10', description:'Dinner at Punjabi Dhaba',     category:'Food & Dining', type:'expense', amount:68.00 },
  { id:'t11', date:'2026-03-01', description:'March Salary',                category:'Salary',        type:'income',  amount:5500 },
  { id:'t12', date:'2026-03-05', description:'Rent (Bangalore Flat)',       category:'Housing',       type:'expense', amount:1800 },
  { id:'t13', date:'2026-03-08', description:'PVR Cinemas',                 category:'Entertainment', type:'expense', amount:42.00 },
  { id:'t14', date:'2026-03-12', description:'Freelance Design',            category:'Freelance',     type:'income',  amount:850 },
  { id:'t15', date:'2026-03-15', description:'IndiGo Flight Ticket',        category:'Travel',        type:'expense', amount:380 },
  { id:'t16', date:'2026-03-20', description:'IIT Madras Certification',    category:'Education',     type:'expense', amount:199 },
  { id:'t17', date:'2026-03-25', description:'Diwali Bonus',                category:'Bonus',         type:'income',  amount:2000 },
  { id:'t18', date:'2026-03-28', description:'Apollo Pharmacy',             category:'Healthcare',    type:'expense', amount:54.30 },
  { id:'t19', date:'2026-02-01', description:'February Salary',             category:'Salary',        type:'income',  amount:5500 },
  { id:'t20', date:'2026-02-03', description:'Rent Payment',                category:'Housing',       type:'expense', amount:1800 },
  { id:'t21', date:'2026-02-10', description:'Cafe Coffee Day',             category:'Food & Dining', type:'expense', amount:55.00 },
  { id:'t22', date:'2026-02-14', description:'Valentine Gift (Nykaa)',      category:'Shopping',      type:'expense', amount:120.00 },
  { id:'t23', date:'2026-02-18', description:'Rental Income (Pune)',        category:'Rental',        type:'income',  amount:700 },
  { id:'t24', date:'2026-02-22', description:'JioSaavn Pro',                category:'Subscriptions', type:'expense', amount:24.98 },
  { id:'t25', date:'2026-01-01', description:'January Salary',              category:'Salary',        type:'income',  amount:5500 },
  { id:'t26', date:'2026-01-05', description:'Makar Sankranti Shopping',    category:'Shopping',      type:'expense', amount:230 },
  { id:'t27', date:'2026-01-12', description:'JioFiber Broadband',          category:'Utilities',     type:'expense', amount:60.00 },
  { id:'t28', date:'2026-01-20', description:'Swiggy Delivery',             category:'Freelance',     type:'income',  amount:600 },
];
