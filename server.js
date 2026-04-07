const express = require("express");
const router = express.Router();
const fs = require("fs");

const FILE = "./products.json";

// helper to read/write
const getData = () => JSON.parse(fs.readFileSync(FILE));
const saveData = (data) => fs.writeFileSync(FILE, JSON.stringify(data, null, 2));

/* GET all products */
router.get("/", (req, res) => {
  try {
    res.status(200).json(getData());
  } catch {
    res.status(500).json({ message: "Error reading file" });
  }
});

/* ADD new product */
router.post("/", (req, res) => {
  const { product_id, name, price, quantity, image } = req.body;
  if (!product_id || !name || !price || !quantity || !image)
    return res.status(400).json({ message: "All fields required" });

  const data = getData();
  if (data.find(p => p.product_id == product_id))
    return res.status(400).json({ message: "Product ID already exists" });

  const newProduct = { product_id, name, price, quantity, image };
  data.push(newProduct);
  saveData(data);

  res.status(201).json(newProduct);
});

/* UPDATE product */
router.put("/:id", (req, res) => {
  const data = getData();
  const index = data.findIndex(p => p.product_id == req.params.id);
  if (index === -1) return res.status(404).json({ message: "Not found" });

  data[index] = { ...data[index], ...req.body };
  saveData(data);
  res.status(200).json(data[index]);
});

/* DELETE product */
router.delete("/:id", (req, res) => {
  const data = getData();
  const newData = data.filter(p => p.product_id != req.params.id);
  if (data.length === newData.length) return res.status(404).json({ message: "Not found" });

  saveData(newData);
  res.status(200).json({ message: "Deleted" });
});

module.exports = router;