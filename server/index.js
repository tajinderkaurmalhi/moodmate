const express = require("express");
const cors = require("cors");
require("dotenv").config();

const jokeRoutes = require("./routes/jokeRoutes"); // add this

const app = express();
app.use(cors());
app.use(express.json());

// Mount route
app.use("/api", jokeRoutes); // ✅ Now /api/joke exists

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
