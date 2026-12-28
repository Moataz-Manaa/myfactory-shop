package shop.product;

/** Something the shop sells. The price is in cents, so that sums are exact. */
public record Product(long id, String name, int priceCents, boolean inStock) {}
