const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "QF!C~gLPht~74-u",
    database: "ecommerce"
});

db.connect((err) => {
    if (err) {
        console.log("Database Connection Error:");
        console.log(err);
    } else {
        console.log("✅ MySQL Connected");
    }
});

// ===============================
// Test Route
// ===============================
app.get("/test", (req, res) => {
    res.send("Server is working");
});

// ===============================
// Register API
// ===============================
app.post("/register", (req, res) => {

    const { name, email, password } = req.body;

    const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

    db.query(sql, [name, email, password], (err) => {

        if (err) {
            return res.status(500).send("Registration Failed");
        }

        res.send("User Registered Successfully");

    });

});

// ===============================
// Login API
// ===============================
app.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";

    db.query(sql, [email, password], (err, result) => {

        if (err) {
            return res.status(500).send("Server Error");
        }

        if (result.length > 0) {
            res.send("Login Successful");
        } else {
            res.send("Invalid Email or Password");
        }

    });

});

// ===============================
// Add Product API
// ===============================
app.post("/add-product", (req, res) => {

    const { name, description, price, stock, image } = req.body;

    const sql = `
        INSERT INTO products (name, description, price, stock, image)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [name, description, price, stock, image], (err) => {

        if (err) {
            return res.status(500).send("Product Not Added");
        }

        res.send("Product Added Successfully");

    });

});

// ===============================
// View Products API
// ===============================
app.get("/products", (req, res) => {

    db.query("SELECT * FROM products", (err, result) => {

        if (err) {
            return res.status(500).send("Error Fetching Products");
        }

        res.json(result);

    });

});

// ===============================
// Update Product API
// ===============================
app.put("/update-product/:id", (req, res) => {

    const { id } = req.params;
    const { name, description, price, stock, image } = req.body;

    const sql = `
        UPDATE products
        SET name=?, description=?, price=?, stock=?, image=?
        WHERE id=?
    `;

    db.query(sql, [name, description, price, stock, image, id], (err) => {

        if (err) {
            return res.status(500).send("Product Update Failed");
        }

        res.send("Product Updated Successfully");

    });

});

// ===============================
// Delete Product API
// ===============================
app.delete("/delete-product/:id", (req, res) => {

    const id = req.params.id;

    db.query("DELETE FROM products WHERE id=?", [id], (err) => {

        if (err) {
            return res.status(500).send("Product Delete Failed");
        }

        res.send("Product Deleted Successfully");

    });

});

// ===============================
// Add to Cart API
// ===============================
app.post("/add-to-cart", (req, res) => {

    const { user_id, product_id } = req.body;

    const sql = `
        INSERT INTO cart(user_id, product_id, quantity)
        VALUES(?, ?, 1)
    `;

    db.query(sql, [user_id, product_id], (err) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.send("Product Added To Cart Successfully");

    });

});

// ===============================
// View Cart API
// ===============================
app.get("/cart/:user_id", (req, res) => {

    const user_id = req.params.user_id;

    const sql = `
        SELECT
            cart.id,
            products.name,
            products.price,
            products.image,
            cart.quantity
        FROM cart
        INNER JOIN products
        ON cart.product_id = products.id
        WHERE cart.user_id = ?
    `;

    db.query(sql, [user_id], (err, result) => {

        if (err) {
            return res.status(500).send("Error Fetching Cart");
        }

        res.json(result);

    });

});

// ===============================
// Increase Quantity API
// ===============================
app.put("/cart/increase/:id", (req, res) => {

    const id = req.params.id;

    const sql = `
        UPDATE cart
        SET quantity = quantity + 1
        WHERE id = ?
    `;

    db.query(sql, [id], (err) => {

        if (err) {
            return res.status(500).send("Error Increasing Quantity");
        }

        res.send("Quantity Increased Successfully");

    });

});

// ===============================
// Decrease Quantity API
// ===============================
app.put("/cart/decrease/:id", (req, res) => {

    const id = req.params.id;

    const sql = `
        UPDATE cart
        SET quantity = quantity - 1
        WHERE id = ? AND quantity > 1
    `;

    db.query(sql, [id], (err) => {

        if (err) {
            return res.status(500).send("Error Decreasing Quantity");
        }

        res.send("Quantity Decreased Successfully");

    });

});

// ===============================
// Remove Item From Cart API
// ===============================
app.delete("/cart/remove/:id", (req, res) => {

    const id = req.params.id;

    const sql = `
        DELETE FROM cart
        WHERE id = ?
    `;

    db.query(sql, [id], (err) => {

        if (err) {
            return res.status(500).send("Error Removing Item");
        }

        res.send("Item Removed From Cart Successfully");

    });

});

// ===============================
// CHECKOUT API
// ===============================
app.post("/checkout", (req, res) => {

    const { user_id } = req.body;

    const getCart = "SELECT * FROM cart WHERE user_id = ?";

    db.query(getCart, [user_id], (err, cartItems) => {

        if (err) {
            return res.status(500).json(err);
        }

        if (cartItems.length === 0) {
            return res.send("Cart is empty");
        }

        const orders = cartItems.map(item => [
            user_id,
            item.product_id,
            item.quantity
        ]);

        const insertOrder = `
            INSERT INTO orders (user_id, product_id, quantity)
            VALUES ?
        `;

        db.query(insertOrder, [orders], (err2) => {

            if (err2) {
                return res.status(500).json(err2);
            }

            const clearCart = "DELETE FROM cart WHERE user_id = ?";

            db.query(clearCart, [user_id], (err3) => {

                if (err3) {
                    return res.status(500).json(err3);
                }

                res.send("Order placed and cart cleared successfully");

            });

        });

    });

});

// ===============================
// STEP 41: VIEW USER ORDERS
// ===============================
app.get("/orders/:user_id", (req, res) => {

    const user_id = req.params.user_id;

    const sql = `
        SELECT
            orders.id,
            products.name,
            products.price,
            orders.quantity
        FROM orders
        INNER JOIN products
        ON orders.product_id = products.id
        WHERE orders.user_id = ?
    `;

    db.query(sql, [user_id], (err, result) => {

        if (err) {
            return res.status(500).send("Error Fetching Orders");
        }

        res.json(result);

    });

});

// ===============================
// STEP 42: ADMIN - VIEW ALL ORDERS
// ===============================
app.get("/orders", (req, res) => {

    const sql = `
        SELECT
            orders.id,
            users.name AS customer_name,
            products.name AS product_name,
            products.price,
            orders.quantity
        FROM orders
        INNER JOIN users
        ON orders.user_id = users.id
        INNER JOIN products
        ON orders.product_id = products.id
    `;

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).send("Error Fetching Orders");
        }

        res.json(result);

    });

});

// ===============================
// Start Server
// ===============================
const PORT = 5001;

app.listen(PORT, () => {
    console.log("=================================");
    console.log(`🚀 Server running on port ${PORT}`);
    console.log("=================================");
});