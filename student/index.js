const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

// Load data.json safely (so errors are clearer)
const dataPath = path.join(__dirname, "data.json");
let data = {
  students: [],
  instructors: [],
  courses: [],
  enrollments: [],
};

function loadData() {
  try {
    const raw = fs.readFileSync(dataPath, "utf8");
    data = JSON.parse(raw);

    // Ensure keys exist
    data.students = Array.isArray(data.students) ? data.students : [];
    data.instructors = Array.isArray(data.instructors) ? data.instructors : [];
    data.courses = Array.isArray(data.courses) ? data.courses : [];
    data.enrollments = Array.isArray(data.enrollments) ? data.enrollments : [];
  } catch (err) {
    // If data.json is broken, we keep default structure and show a helpful error
    console.error("Failed to read/parse data.json:", err.message);
  }
}

loadData();

const app = express();
app.use(cors());
app.use(express.json());

// If your tests want multiple base paths, support them all:
const bases = ["", "/api", "/api/v1"];

// Helpers
function toId(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : value; // supports numeric or string ids
}

function findById(list, id) {
  const target = toId(id);
  return list.find((x) => x && (x.id === target || String(x.id) === String(target)));
}

function ok(res, payload) {
  return res.status(200).json(payload);
}

function notFound(res, resource, id) {
  return res.status(404).json({
    status: "error",
    message: `${resource} with id '${id}' not found`,
  });
}

// Basic home route
app.get("/", (req, res) => {
  return ok(res, {
    status: "success",
    message: "Server is running",
    routes: [
      "/students",
      "/students/:id",
      "/instructors",
      "/courses",
      "/enrollments",
      "/api/students",
      "/api/v1/students",
    ],
  });
});

// Build routes for each base
bases.forEach((base) => {
  // STUDENTS
  app.get(`${base}/students`, (req, res) => {
    return ok(res, { status: "success", data: data.students });
  });

  app.get(`${base}/students/:id`, (req, res) => {
    const item = findById(data.students, req.params.id);
    if (!item) return notFound(res, "student", req.params.id);
    return ok(res, { status: "success", data: item });
  });

  // INSTRUCTORS
  app.get(`${base}/instructors`, (req, res) => {
    return ok(res, { status: "success", data: data.instructors });
  });

  app.get(`${base}/instructors/:id`, (req, res) => {
    const item = findById(data.instructors, req.params.id);
    if (!item) return notFound(res, "instructor", req.params.id);
    return ok(res, { status: "success", data: item });
  });

  // COURSES
  app.get(`${base}/courses`, (req, res) => {
    return ok(res, { status: "success", data: data.courses });
  });

  app.get(`${base}/courses/:id`, (req, res) => {
    const item = findById(data.courses, req.params.id);
    if (!item) return notFound(res, "course", req.params.id);
    return ok(res, { status: "success", data: item });
  });

  // ENROLLMENTS
  app.get(`${base}/enrollments`, (req, res) => {
    return ok(res, { status: "success", data: data.enrollments });
  });

  app.get(`${base}/enrollments/:id`, (req, res) => {
    const item = findById(data.enrollments, req.params.id);
    if (!item) return notFound(res, "enrollment", req.params.id);
    return ok(res, { status: "success", data: item });
  });
});

// Catch-all for unknown routes
app.use((req, res) => {
  return res.status(404).json({
    status: "error",
    message: "Route not found",
    path: req.originalUrl,
  });
});

// Export for tests/autograder
module.exports = app;

// Only start the server if YOU run: node index.js
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}