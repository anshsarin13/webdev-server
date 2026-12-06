import mongoose from "mongoose";
import schema from "./schema";

// The model is what the DAO uses to talk to the "users" collection.
const model = mongoose.model("UserModel", schema);
export default model;
