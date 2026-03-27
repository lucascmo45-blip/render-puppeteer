import express from "express";
import puppeteer from "puppeteer";

const app = express();
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.send("OK");
});

app.post("/render", async (req, res) => {
  let browser;

  try {
    const { html, width = 600, height = 600 } = req.body;

    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();

    await page.setViewport({
      width,
      height,
      deviceScaleFactor: 2
    });

    await page.setContent(html, {
      waitUntil: "networkidle0"
    });

    const image = await page.screenshot({
      type: "png"
    });

    res.setHeader("Content-Type", "image/png");
    res.send(image);
  } catch (e) {
    res.status(500).send("erro");
  } finally {
    if (browser) await browser.close();
  }
});

app.listen(process.env.PORT || 3000);
