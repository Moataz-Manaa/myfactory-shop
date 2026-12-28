package shop.product;

import java.util.List;
import org.springframework.stereotype.Component;

/** The products of the shop. They are fixed: this sample has no database. */
@Component
public class ProductCatalog {

    private final List<Product> products = List.of(
            new Product(1, "Notebook", 350, true),
            new Product(2, "Pencil", 120, true),
            new Product(3, "Desk lamp", 2490, false),
            new Product(4, "Backpack", 4900, true));

    public List<Product> all() {
        return products;
    }

    public List<Product> inStock() {
        return products.stream().filter(Product::inStock).toList();
    }
}
