import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cookieParser from "cookie-parser";
// import bodyParser from "body-parser";
import connection from "./config/db.js";
import ownerRoutes from "./routes/ownerRoutes.js";
import adminRoutes from "./routes/AdminRoutes.js";
const app = express();
const port = process.env.PORT || 2000;

connection();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// app.use(bodyParser())

app.use("/api/owner", ownerRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.send("server connected");
});

app.listen(port, () => {
  console.log("====================================");
  console.log(`http://localhost:${port}`);
  console.log("====================================");
});
