const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory data: it resets whenever the server restarts
const users = [{ id: 1, name: "Asha", email: "asha@example.com" }];
const posts = [{ id: 1, author: "Asha", text: "Learning APIs!" }];

// Creates the five REST routes for one resource
function addResource(path, label, fields, items) {
  let nextId = items.length + 1;

  const findIndex = (id) => items.findIndex((item) => item.id === Number(id));
  const notFound = (res) => res.status(404).json({ message: `${label} not found` });

  // Returns an error message, or null if the body is valid
  const validate = (body) => {
    const missing = fields.filter(
      (f) => typeof body[f] !== "string" || body[f].trim() === ""
    );
    if (missing.length) return `Required text fields: ${missing.join(", ")}`;
    if (fields.includes("email") && !/^\S+@\S+\.\S+$/.test(body.email.trim()))
      return "Invalid email address";
    return null;
  };

  // Keeps only the allowed fields, without extra spaces
  const clean = (body) =>
    Object.fromEntries(fields.map((f) => [f, body[f].trim()]));

  app.get(path, (req, res) => res.json(items));

  app.get(`${path}/:id`, (req, res) => {
    const i = findIndex(req.params.id);
    if (i === -1) return notFound(res);
    res.json(items[i]);
  });

  app.post(path, (req, res) => {
    const body = req.body || {};
    const error = validate(body);
    if (error) return res.status(400).json({ message: error });
    const item = { id: nextId++, ...clean(body) };
    items.push(item);
    res.status(201).json(item);
  });

  // PUT replaces the whole resource, so every field is required
  app.put(`${path}/:id`, (req, res) => {
    const i = findIndex(req.params.id);
    if (i === -1) return notFound(res);
    const body = req.body || {};
    const error = validate(body);
    if (error) return res.status(400).json({ message: error });
    items[i] = { id: items[i].id, ...clean(body) };
    res.json(items[i]);
  });

  app.delete(`${path}/:id`, (req, res) => {
    const i = findIndex(req.params.id);
    if (i === -1) return notFound(res);
    items.splice(i, 1);
    res.status(204).send();
  });
}

addResource("/api/users", "User", ["name", "email"], users);
addResource("/api/posts", "Post", ["author", "text"], posts);

// Short documentation served by the API itself
app.get("/api/docs", (req, res) => {
  const describe = (name, body) => [
    { method: "GET", url: `/api/${name}`, success: 200 },
    { method: "GET", url: `/api/${name}/:id`, success: 200 },
    { method: "POST", url: `/api/${name}`, body, success: 201 },
    { method: "PUT", url: `/api/${name}/:id`, body, success: 200 },
    { method: "DELETE", url: `/api/${name}/:id`, success: 204 }
  ];
  res.json({
    title: "Social Media API",
    authentication: "None",
    endpoints: [
      ...describe("users", { name: "string", email: "string" }),
      ...describe("posts", { author: "string", text: "string" })
    ]
  });
});

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = status === 400 ? "Invalid JSON in request body" : "Internal server error";
  if (status === 500) console.error(err);
  res.status(status).json({ message });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
}

module.exports = app;
