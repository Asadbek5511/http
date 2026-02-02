import http from "http";

let products = [
  { id: 1, name: "iPhone 14 Pro", price: 1200, color: "black", brand: "apple" },
  { id: 2, name: "Samsung Galaxy S23", price: 1100, color: "red", brand: "samsung" },
  { id: 3, name: "AirPods Pro", price: 250, color: "white", brand: "apple" },
  { id: 4, name: "Redmi Note 13", price: 300, color: "red", brand: "xiaomi" }
];

let users = [
  { id: 1, name: "Ali", age: 25, username: "ali", password: "1234" }
];

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method;
  const params = url.searchParams;
  const parts = path.split("/").filter(Boolean);

  if (parts[0] === "products") {
    if (method === "GET") {
      let result = [...products];
      const color = params.get("color");
      const brand = params.get("brand");
      if (color) result = result.filter(p => p.color === color);
      if (brand) result = result.filter(p => p.brand === brand);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result));
    }

    else if (method === "POST") {
      let body = "";
      req.on("data", chunk => body += chunk);
      req.on("end", () => {
        let newProduct = JSON.parse(body);
        newProduct.id = products.at(-1)?.id + 1 || 1;
        products.push(newProduct);
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(newProduct));
      });
    }

    else if (method === "PATCH" && parts[1]) {
      const id = +parts[1];
      let body = "";
      req.on("data", chunk => body += chunk);
      req.on("end", () => {
        const index = products.findIndex(p => p.id === id);
        if (index === -1) return res.end("Product not found");
        products[index] = { ...products[index], ...JSON.parse(body) };
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(products[index]));
      });
    }

    else if (method === "DELETE" && parts[1]) {
      const id = +parts[1];
      products = products.filter(p => p.id !== id);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Product deleted" }));
    }

    else {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Invalid product request");
    }
  }

  else if (parts[0] === "users") {
    if (method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(users));
    }

    else if (method === "POST") {
      let body = "";
      req.on("data", chunk => body += chunk);
      req.on("end", () => {
        let newUser = JSON.parse(body);
        newUser.id = users.at(-1)?.id + 1 || 1;
        users.push(newUser);
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(newUser));
      });
    }

    else if (method === "PATCH" && parts[1]) {
      const id = +parts[1];
      let body = "";
      req.on("data", chunk => body += chunk);
      req.on("end", () => {
        const index = users.findIndex(u => u.id === id);
        if (index === -1) return res.end("User not found");
        users[index] = { ...users[index], ...JSON.parse(body) };
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(users[index]));
      });
    }

    else if (method === "DELETE" && parts[1]) {
      const id = +parts[1];
      users = users.filter(u => u.id !== id);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User deleted" }));
    }
  }

  else if (path === "/register" && method === "POST") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const newUser = JSON.parse(body);
      const exists = users.find(u => u.username === newUser.username);
      if (exists) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        return res.end("Username already exists");
      }
      newUser.id = users.at(-1)?.id + 1 || 1;
      users.push(newUser);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify(newUser));
    });
  }

  else if (path === "/login" && method === "POST") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const { username, password } = JSON.parse(body);
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) {
        res.writeHead(401, { "Content-Type": "text/plain" });
        return res.end("Invalid credentials");
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Login successful", user }));
    });
  }

  else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Route not found");
  }
});

server.listen(3000, () => {
  console.log("Server started on port 3000");
});
