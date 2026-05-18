// ================= IMPORTS =================
const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");

// ================= APP SETUP =================
const app = express();
const PORT = 5000;

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= DATABASE CONNECTION =================
mongoose.connect("mongodb://127.0.0.1:27017/StudyVizDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("DB Error:", err));

// ================= SCHEMAS =================

const dsSchema = new mongoose.Schema({
  name: String,
  description: String,
  funFact: String,
  detailedExplanation: String,
  timeComplexity: Object,
  spaceComplexity: String,
  useCases: [String],
  advantages: [String],
  disadvantages: [String]
});

const algoSchema = new mongoose.Schema({
  name: String,
  description: String,
  funFact: String,
  detailedExplanation: String,
  timeComplexity: Object,
  spaceComplexity: String,
  useCases: [String],
  advantages: [String],
  disadvantages: [String]
});

const querySchema = new mongoose.Schema({
  username: String,
  query: String,
  createdAt: Date,
  replies: [
    {
      username: String,
      reply: String,
      createdAt: Date
    }
  ]
});


// ================= MODELS =================

const DataStructure = mongoose.model("DataStructure", dsSchema, "data_structures");
const Algorithm = mongoose.model("Algorithm", algoSchema, "algorithms");
const UserQuery = mongoose.model("UserQuery", querySchema, "user_queries");

// ================= ROUTES =================

// Root route (test)
app.get("/", (req, res) => {
  res.send("StudyViz API Running...");
});

// Get all Data Structures
app.get("/api/ds", async (req, res) => {
  try {
    const data = await DataStructure.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all Algorithms
app.get("/api/algo", async (req, res) => {
  try {
    const data = await Algorithm.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get All Queries
app.get("/api/queries", async (req, res) => {
  try {
    const queries = await UserQuery.find().sort({ createdAt: -1 });
    res.json(queries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post New Query
app.post("/api/queries", async (req, res) => {
  try {
    const { username, query } = req.body;

    const newQuery = new UserQuery({
      username,
      query,
      replies: []
    });

    await newQuery.save();
    res.json(newQuery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add Reply to Query
app.post("/api/queries/:id/reply", async (req, res) => {
  try {
    const { username, reply } = req.body;

    const updatedQuery = await UserQuery.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          replies: {
            username,
            reply
          }
        }
      },
      { new: true }
    );

    res.json(updatedQuery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= SERVER START =================
app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
