const mongoose = require("mongoose");

const branchSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "Branch name is required."], 
    unique: true 
  },
  address: { 
    type: String, 
    required: [true, "Branch address is required."] 
  },
});

module.exports = mongoose.model("Branch", branchSchema);
