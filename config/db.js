import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";

const connection = async() => {
  await mongoose
    .connect(process.env.MONGOURL)
    .then(() => {
      console.log("connected");
    })
    .catch((error) => {
      console.log(error);
    });
};

export default connection