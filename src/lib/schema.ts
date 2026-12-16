import { pgTable, text, integer, jsonb, timestamp, boolean } from 'drizzle-orm/pg-core';
import type { Catalogue, Quote } from './catalog';
export const products=pgTable('clt_products',{id:text('id').primaryKey(),kind:text('kind').notNull(),data:jsonb('data').$type<Catalogue['cases'][number] | Catalogue['perfumes'][number]>().notNull(),stock:integer('stock').notNull()});
export type Customer = { name:string; email:string; phone:string; address:string; city:string; state:string; pincode:string; whatsapp:boolean };
export const orders=pgTable('clt_orders',{
 id:text('id').primaryKey(),tokenHash:text('token_hash').notNull(),idempotency:text('idempotency').notNull().unique(),requestHash:text('request_hash').notNull(),customer:jsonb('customer').$type<Customer>().notNull(),quote:jsonb('quote').$type<Quote>().notNull(),mode:text('mode').notNull(),status:text('status').notNull().default('pending'),razorpayOrderId:text('razorpay_order_id').unique(),paymentId:text('payment_id').unique(),lastPaymentFailure:text('last_payment_failure'),stockHeld:boolean('stock_held').notNull().default(true),tracking:text('tracking'),fulfilment:text('fulfilment').notNull().default('unfulfilled'),createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),expiresAt:timestamp('expires_at',{withTimezone:true}).notNull(),paidAt:timestamp('paid_at',{withTimezone:true})
});
export const events=pgTable('clt_payment_events',{id:text('id').primaryKey(),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow().notNull()});
export const notifications=pgTable('clt_notifications',{id:text('id').primaryKey(),orderId:text('order_id').notNull().references(()=>orders.id),channel:text('channel').notNull(),status:text('status').notNull().default('pending'),attempts:integer('attempts').notNull().default(0),lastError:text('last_error'),nextAttempt:timestamp('next_attempt',{withTimezone:true}).notNull().defaultNow()});
export const rateLimits=pgTable('clt_rate_limits',{key:text('key').primaryKey(),count:integer('count').notNull(),expiresAt:timestamp('expires_at',{withTimezone:true}).notNull()});

export const coupons=pgTable('clt_coupons',{
 code:text('code').primaryKey(),
 amount:integer('amount').notNull(),
 enabled:boolean('enabled').notNull().default(true),
});
