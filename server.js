const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.static(path.join(__dirname, "../public")));

let sightings = [];

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.get("/api/health", (req, res) => {
  res.json({ message: "Backend is running" });
});

app.get("/api/sightings", (req, res) => {
  res.json(sightings);
});

app.post("/api/sightings", (req, res) => {
  const { title, location, category, description, image } = req.body;

  if (!title || !location || !category || !description) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  const newSighting = {
    id: Date.now(),
    title,
    location,
    category,
    description,
    image: image || null,
    date: new Date().toLocaleString(),
    likes: 0,
    comments: []
  };

  sightings.unshift(newSighting);
  res.status(201).json(newSighting);
});

app.put("/api/sightings/:id", (req, res) => {
  const sightingId = Number(req.params.id);
  const { title, location, category, description, image } = req.body;

  const sighting = sightings.find((item) => item.id === sightingId);

  if (!sighting) {
    return res.status(404).json({ error: "Sighting not found." });
  }

  sighting.title = title ?? sighting.title;
  sighting.location = location ?? sighting.location;
  sighting.category = category ?? sighting.category;
  sighting.description = description ?? sighting.description;

  if (image !== "__KEEP_EXISTING__") {
    sighting.image = image || null;
  }

  res.json(sighting);
});

app.delete("/api/sightings/:id", (req, res) => {
  const sightingId = Number(req.params.id);
  const index = sightings.findIndex((item) => item.id === sightingId);

  if (index === -1) {
    return res.status(404).json({ error: "Sighting not found." });
  }

  sightings.splice(index, 1);
  res.json({ message: "Sighting deleted." });
});

app.post("/api/sightings/:id/like", (req, res) => {
  const sightingId = Number(req.params.id);
  const sighting = sightings.find((item) => item.id === sightingId);

  if (!sighting) {
    return res.status(404).json({ error: "Sighting not found." });
  }

  sighting.likes += 1;
  res.json(sighting);
});

app.post("/api/sightings/:id/comments", (req, res) => {
  const sightingId = Number(req.params.id);
  const { comment } = req.body;

  const sighting = sightings.find((item) => item.id === sightingId);

  if (!sighting) {
    return res.status(404).json({ error: "Sighting not found." });
  }

  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: "Comment cannot be empty." });
  }

  sighting.comments.push(comment.trim());
  res.json(sighting);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});