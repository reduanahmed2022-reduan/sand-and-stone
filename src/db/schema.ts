import { boolean, index, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const ORDER_STATUSES = ["new", "confirmed", "dispatched", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

export const products = pgTable("products", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  nameBn: text("name_bn"),
  description: text("description").notNull(),
  /** BDT per CFT. null = "contact for today's price" */
  pricePerCft: integer("price_per_cft"),
  enabled: boolean("enabled").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const productSizes = pgTable(
  "product_sizes",
  {
    id: id(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    description: text("description"),
    /** Overrides the product price when set */
    pricePerCft: integer("price_per_cft"),
    enabled: boolean("enabled").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("product_sizes_product_label_uq").on(t.productId, t.label)],
);

export const orders = pgTable(
  "orders",
  {
    id: id(),
    orderNumber: text("order_number").notNull().unique(),
    customerName: text("customer_name").notNull(),
    /** normalized 01XXXXXXXXX */
    phone: text("phone").notNull(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    sizeId: text("size_id").references(() => productSizes.id),
    /** snapshots at order time, so later product edits don't change history */
    productName: text("product_name").notNull(),
    sizeLabel: text("size_label"),
    quantityCft: integer("quantity_cft").notNull(),
    /** "cft" = customer entered CFT; "truck" = ordered by truckload (quantityCft = truckSizeCft × truckCount, computed on server) */
    orderUnit: text("order_unit").$type<"cft" | "truck">().notNull().default("cft"),
    truckSizeCft: integer("truck_size_cft"),
    truckCount: integer("truck_count"),
    unitPrice: integer("unit_price"),
    estimatedTotal: integer("estimated_total"),
    deliveryAddress: text("delivery_address").notNull(),
    preferredDate: text("preferred_date"), // YYYY-MM-DD
    customerNote: text("customer_note"),
    status: text("status").$type<OrderStatus>().notNull().default("new"),
    internalNotes: text("internal_notes"),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_status_idx").on(t.status),
    index("orders_created_idx").on(t.createdAt),
    index("orders_phone_idx").on(t.phone),
  ],
);

export const orderStatusLog = pgTable(
  "order_status_log",
  {
    id: id(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: text("status").$type<OrderStatus>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("order_status_log_order_idx").on(t.orderId)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const productsRelations = relations(products, ({ many }) => ({ sizes: many(productSizes) }));
export const productSizesRelations = relations(productSizes, ({ one }) => ({
  product: one(products, { fields: [productSizes.productId], references: [products.id] }),
}));
export const ordersRelations = relations(orders, ({ many }) => ({ history: many(orderStatusLog) }));
export const orderStatusLogRelations = relations(orderStatusLog, ({ one }) => ({
  order: one(orders, { fields: [orderStatusLog.orderId], references: [orders.id] }),
}));

export type Product = typeof products.$inferSelect;
export type ProductSize = typeof productSizes.$inferSelect;
export type Order = typeof orders.$inferSelect;
