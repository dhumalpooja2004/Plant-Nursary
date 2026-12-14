const WHATSAPP_NUMBER = "919876543210"; // Replace with your WhatsApp number (91 + 10 digits)

let plants = [];
let cart = JSON.parse(localStorage.getItem("nurseryCart")) || [];

function updateCartBadge() {
    document.querySelectorAll(".cart-count").forEach(badge => {
        badge.innerText = cart.length;
    });
}

function saveCart() {
    localStorage.setItem("nurseryCart", JSON.stringify(cart));
    updateCartBadge();
}

async function loadPlants() {
    try {
        const res = await fetch("api/plants.php");
        const data = await res.json();
        if (data.success) {
            plants = data.plants;
        }
    } catch (err) {
        console.error("Failed to fetch plants from database:", err);
    }
    filterPlants();
    renderAdminPlants();
}

function renderPlants(items) {
    const grid = document.getElementById("plantGrid");
    if (!grid) return;

    grid.innerHTML = "";
    if (items.length === 0) {
        grid.innerHTML = "<p>No plants found matching your search.</p>";
        return;
    }

    items.forEach(plant => {
        const available = Number(plant.in_stock) === 1;
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <div>
                <h3>${escapeHtml(plant.name)}</h3>
                <span class="category">${escapeHtml(plant.category)}</span>
                <span class="stock-badge ${available ? "in-stock" : "out-stock"}">
                    ${available ? "In Stock" : "Out of Stock"}
                </span>
                <p class="plant-desc">${escapeHtml(plant.description || "")}</p>
            </div>
            <div>
                <div class="price">₹${plant.price}</div>
                <button class="btn full-btn" ${!available ? "disabled" : ""} onclick="addToCart(${plant.id})">
                    ${available ? "Add to Cart" : "Out of Stock"}
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function filterPlants() {
    const grid = document.getElementById("plantGrid");
    if (!grid) return;

    const searchText = (document.getElementById("searchInput")?.value || "").toLowerCase().trim();
    const selectedCategory = document.getElementById("categoryFilter")?.value || "All";

    const filtered = plants.filter(plant => {
        const matchesSearch = plant.name.toLowerCase().includes(searchText);
        const matchesCategory = selectedCategory === "All" || plant.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    renderPlants(filtered);
}

function addToCart(plantId) {
    const selected = plants.find(p => Number(p.id) === Number(plantId));
    if (!selected || Number(selected.in_stock) !== 1) return;

    cart.push({
        id: selected.id,
        name: selected.name,
        category: selected.category,
        price: Number(selected.price)
    });
    saveCart();
    renderCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + Number(item.price), 0);
}

function renderCart() {
    const tbody = document.getElementById("cartTableBody");
    const totalEl = document.getElementById("totalPrice");
    if (!tbody || !totalEl) return;

    tbody.innerHTML = "";
    if (cart.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4">Your shopping cart is empty.</td></tr>`;
        totalEl.innerText = "Total: ₹0";
        return;
    }

    cart.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${escapeHtml(item.name)}</td>
            <td>${escapeHtml(item.category)}</td>
            <td>₹${item.price}</td>
            <td><button class="remove-btn" onclick="removeFromCart(${index})">Remove</button></td>
        `;
        tbody.appendChild(tr);
    });

    totalEl.innerText = `Total: ₹${getCartTotal()}`;
}

async function placeOrder(method) {
    const statusEl = document.getElementById("orderStatus");
    if (cart.length === 0) {
        if (statusEl) statusEl.innerText = "Please add at least one plant to your cart.";
        return;
    }

    const customerName = document.getElementById("custName")?.value.trim() || "";
    const phone = document.getElementById("custPhone")?.value.trim() || "";
    const address = document.getElementById("custAddress")?.value.trim() || "";

    if (!customerName || !phone || !address) {
        if (statusEl) statusEl.innerText = "Please enter your Name, Phone, and Delivery Address.";
        return;
    }

    const totalPrice = getCartTotal();

    try {
        const res = await fetch("api/orders.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customer_name: customerName,
                phone: phone,
                address: address,
                items: cart,
                total_price: totalPrice,
                order_method: method
            })
        });
        const data = await res.json();

        if (!data.success) {
            if (statusEl) statusEl.innerText = data.message || "Failed to place order.";
            return;
        }

        if (method === "WhatsApp") {
            const listText = cart.map((item, idx) => `${idx + 1}. ${item.name} (${item.category}) - ₹${item.price}`).join("\n");
            const msg =
                `Hello Green Haven Plant Nursery,\n` +
                `New Order #${data.order_id}:\n\n` +
                `${listText}\n\n` +
                `Total: ₹${totalPrice}\n` +
                `Name: ${customerName}\n` +
                `Phone: ${phone}\n` +
                `Address: ${address}`;
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
        }

        cart = [];
        saveCart();
        renderCart();
        document.getElementById("checkoutForm")?.reset();
        if (statusEl) statusEl.innerText = `Order #${data.order_id} placed and saved in database!`;
    } catch (err) {
        if (statusEl) statusEl.innerText = "Server error. Make sure Apache & MySQL are running.";
    }
}

/* ---------------- ADMIN PANEL ---------------- */

async function addNewPlant(e) {
    e.preventDefault();
    const msgEl = document.getElementById("adminPlantMsg");

    const payload = {
        action: "add",
        name: document.getElementById("newPlantName").value.trim(),
        category: document.getElementById("newPlantCategory").value,
        price: Number(document.getElementById("newPlantPrice").value),
        in_stock: Number(document.getElementById("newPlantStock").value),
        description: document.getElementById("newPlantDesc").value.trim()
    };

    try {
        const res = await fetch("api/plants.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
            if (msgEl) msgEl.innerText = "Plant added to database!";
            e.target.reset();
            await loadPlants();
        } else {
            if (msgEl) msgEl.innerText = data.message || "Error adding plant.";
        }
    } catch (err) {
        if (msgEl) msgEl.innerText = "Server connection error.";
    }
}

async function updatePlant(id) {
    const msgEl = document.getElementById("adminPlantMsg");
    const price = Number(document.getElementById(`price-${id}`).value);
    const inStock = Number(document.getElementById(`stock-${id}`).value);

    try {
        const res = await fetch("api/plants.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "update", id, price, in_stock: inStock })
        });
        const data = await res.json();
        if (data.success) {
            if (msgEl) msgEl.innerText = "Plant updated successfully!";
            await loadPlants();
        } else {
            if (msgEl) msgEl.innerText = data.message || "Update failed.";
        }
    } catch (err) {
        if (msgEl) msgEl.innerText = "Server connection error.";
    }
}

function renderAdminPlants() {
    const tbody = document.getElementById("adminPlantsBody");
    if (!tbody) return;

    tbody.innerHTML = "";
    plants.forEach(plant => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${escapeHtml(plant.name)}</td>
            <td>${escapeHtml(plant.category)}</td>
            <td><input type="number" id="price-${plant.id}" value="${plant.price}" min="1" style="width:90px;"></td>
            <td>
                <select id="stock-${plant.id}" style="width:130px;">
                    <option value="1" ${Number(plant.in_stock) === 1 ? "selected" : ""}>In Stock</option>
                    <option value="0" ${Number(plant.in_stock) === 0 ? "selected" : ""}>Out of Stock</option>
                </select>
            </td>
            <td><button class="btn small-btn" onclick="updatePlant(${plant.id})">Save</button></td>
        `;
        tbody.appendChild(tr);
    });
}

async function loadAdminOrders() {
    const tbody = document.getElementById("adminOrdersBody");
    if (!tbody) return;

    try {
        const res = await fetch("api/orders.php");
        const data = await res.json();
        tbody.innerHTML = "";

        if (!data.success || data.orders.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6">No orders yet.</td></tr>`;
            return;
        }

        data.orders.forEach(order => {
            const plantNames = (order.items || []).map(i => i.name).join(", ");
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>#${order.id}</td>
                <td>${escapeHtml(order.customer_name)}<br><small>${escapeHtml(order.phone)}</small></td>
                <td>${escapeHtml(order.address)}</td>
                <td>${escapeHtml(plantNames)}</td>
                <td>₹${order.total_price} (${escapeHtml(order.order_method)})</td>
                <td>${escapeHtml(order.created_at)}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6">Unable to load orders.</td></tr>`;
    }
}

async function loadAdminInquiries() {
    const tbody = document.getElementById("adminInquiriesBody");
    if (!tbody) return;

    try {
        const res = await fetch("api/inquiries.php");
        const data = await res.json();
        tbody.innerHTML = "";

        if (!data.success || data.inquiries.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4">No inquiries yet.</td></tr>`;
            return;
        }

        data.inquiries.forEach(inq => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${escapeHtml(inq.name)}</td>
                <td>${escapeHtml(inq.phone)}</td>
                <td>${escapeHtml(inq.message)}</td>
                <td>${escapeHtml(inq.created_at)}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="4">Unable to load inquiries.</td></tr>`;
    }
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&")
        .replace(/</g, "<")
        .replace(/>/g, ">")
        .replace(/"/g, """);
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge();
    renderCart();

    if (document.getElementById("plantGrid") || document.getElementById("adminPlantsBody")) {
        loadPlants();
    }
    loadAdminOrders();
    loadAdminInquiries();

    document.getElementById("addPlantForm")?.addEventListener("submit", addNewPlant);
    document.getElementById("checkoutForm")?.addEventListener("submit", e => {
        e.preventDefault();
        placeOrder("Website");
    });
});
