// Conexión WebSocket con Socket.io
const socket = io();

// Escuchar actualización de productos en tiempo real
socket.on("updatedProducts", (products) => {
    const grid = document.getElementById("products-grid");
    if (!grid) return;

    if (products.length === 0) {
        grid.innerHTML = "<p>No hay productos disponibles.</p>";
        return;
    }

    grid.innerHTML = products.map(p => `
        <div class="product-card">
            <span class="category">${p.category}</span>
            <h3>${p.title}</h3>
            <p style="font-size:0.85rem;color:#666">${p.description}</p>
            <div class="price">$${p.price.toLocaleString("es-AR")}</div>
            ${p.stock > 0
                ? `<div class="stock">Stock: ${p.stock}</div>`
                : `<div class="stock stock-unavailable">Sin stock</div>`
            }
            <div class="actions">
                <a href="/products/${p._id}" class="btn btn-secondary">Ver detalle</a>
            </div>
        </div>
    `).join("");

    const status = document.getElementById("realtime-status");
    if (status) {
        status.textContent = "● Actualizado";
        setTimeout(() => status.textContent = "● En vivo", 2000);
    }
});

// Formulario de agregar producto (vista /products/create)
const form = document.getElementById("product-form");
if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const body = Object.fromEntries(formData.entries());

        const res = await fetch("/api/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        const data = await res.json();
        if (data.status === "success") {
            alert("Producto creado correctamente");
            form.reset();
        } else {
            alert("Error al crear producto");
        }
    });
}
