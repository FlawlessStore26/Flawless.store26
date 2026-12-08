export default async (request) => {
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) return Response.json({ error: "ยังไม่ได้ตั้งค่า REPLICATE_API_TOKEN ใน Netlify" }, { status: 503 });
  try {
    const form = await request.formData();
    const image = form.get("image");
    const scale = form.get("scale") === "x4" ? "x4" : "x2";
    if (!(image instanceof File)) return Response.json({ error: "กรุณาเลือกไฟล์ภาพ" }, { status: 400 });
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) return Response.json({ error: "รองรับเฉพาะ JPG, PNG และ WEBP" }, { status: 400 });
    if (image.size > 4 * 1024 * 1024) return Response.json({ error: "ไฟล์ต้องมีขนาดไม่เกิน 4 MB" }, { status: 413 });
    const upload = new FormData(); upload.append("content", image, image.name || "customer-image.png");
    const uploaded = await fetch("https://api.replicate.com/v1/files", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: upload });
    const fileData = await uploaded.json();
    if (!uploaded.ok) return Response.json({ error: fileData.detail || "อัปโหลดภาพไปยังผู้ให้บริการ AI ไม่สำเร็จ" }, { status: 502 });
    const inputUrl = fileData.urls?.get || fileData.url;
    if (!inputUrl) return Response.json({ error: "ผู้ให้บริการไม่ส่ง URL ของไฟล์กลับมา" }, { status: 502 });
    const predictionResponse = await fetch("https://api.replicate.com/v1/models/google/upscaler/predictions", {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "wait=55" },
      body: JSON.stringify({ input: { image: inputUrl, upscale_factor: scale, compression_quality: 100 } })
    });
    const prediction = await predictionResponse.json();
    if (!predictionResponse.ok) return Response.json({ error: prediction.detail || prediction.error || "AI ไม่สามารถประมวลผลภาพได้" }, { status: 502 });
    if (prediction.status !== "succeeded" || !prediction.output) return Response.json({ error: "AI ใช้เวลานานกว่าที่กำหนด กรุณาลองใหม่อีกครั้ง" }, { status: 504 });
    return Response.json({ output: prediction.output, status: prediction.status, predictionId: prediction.id });
  } catch (error) {
    return Response.json({ error: "เกิดข้อผิดพลาดระหว่างประมวลผล กรุณาลองใหม่อีกครั้ง" }, { status: 500 });
  }
};
