import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import pdf from "pdf-poppler";

const app = express();
const port = 3000;

app.use("/output", express.static("output"));
const upload = multer({ dest: "uploads/" });

app.use(express.json());

app.post("/api/pdf-to-images", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const pdfPath = req.file.path;
    const baseName = path.parse(req.file.originalname).name;
    const outputDir = path.join("output", baseName);

    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    // Poppler options
    const options = {
      format: "png",
      out_dir: outputDir,
      out_prefix: "page",
      page: null,
      scale: 1000,
    };

    await pdf.convert(pdfPath, options);

    const files = fs.readdirSync(outputDir).filter((f) => f.endsWith(".png"));
    const urls = files.map(
      (f) => `${req.protocol}://${req.get("host")}/output/${baseName}/${f}`
    );

    fs.unlinkSync(pdfPath);

    res.json({
      message: "PDF converted successfully",
      images: urls,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Conversion failed" });
  }
});

app.post("/api/slice-image", (req, res) => {
  const { imageUrl } = req.body;

  // if (!imageUrl) {
  //   return res.status(400).json({ error: "imageUrl is required" });
  // }

  const urls = ['1', '2', '3', '4', '5', '6'].map(
    (f) => `${req.protocol}://${req.get("host")}/output/1_slice/${f}.png`
  );

  res.json({
    message: "Image sliced successfully (mock)",
    slices: urls,
  });
});

app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});
