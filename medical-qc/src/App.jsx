import { useState, useEffect } from "react";

// ====== DATA ======
const DISPLAY_TYPES = [
  { id: "diagnostic", label: "Diagnostic", sublabel: "จอวินิจฉัยทางการแพทย์", icon: "🖥" },
  { id: "modality", label: "Modality", sublabel: "จอแสดงผลทางการแพทย์", icon: "📡" },
  { id: "clinical", label: "Clinical / EHR", sublabel: "จอตรวจทานและเวชระเบียน", icon: "📋" },
];

const FREQ_MAP = {
  diagnostic: ["monthly", "quarterly"],
  modality: ["monthly", "quarterly", "annual"],
  clinical: ["annual"],
};

const FREQ_LABELS = {
  monthly: { th: "ประจำเดือน", en: "Monthly" },
  quarterly: { th: "ราย 3 เดือน", en: "Quarterly" },
  annual: { th: "ประจำปี", en: "Annual" },
};

// Test items per display/frequency
const TESTS = {
  diagnostic_monthly: [
    {
      id: "lum_patches",
      title: "Luminance Patches",
      subtitle: "การประเมินความส่องสว่างด้วย Luminance patches",
      desc: "สามารถมองเห็นเฉดสีของช่องทั้ง 18 ช่องเพิ่มขึ้นตามลำดับ และเห็นความแตกต่างกับช่องใกล้เคียงได้อย่างชัดเจน",
      type: "yesno",
      pattern: "patches",
    },
    {
      id: "lum_linepairs",
      title: "Luminance Line Pairs",
      subtitle: "การประเมินความส่องสว่างด้วยกลุ่มเส้นคู่",
      desc: "สามารถมองเห็นกลุ่มเส้นคู่ (line pairs) บริเวณมุมซ้ายบนและมุมขวาล่างในแต่ละช่องอย่างชัดเจนทั้ง 18 ช่อง",
      type: "yesno_count",
      countLabel: "ระบุจำนวนช่องที่ไม่สามารถมองเห็นกลุ่มเส้นคู่ได้",
      countMax: 18,
      pattern: "linepairs",
    },
    {
      id: "spatial",
      title: "Spatial Resolution",
      subtitle: "การประเมินคุณภาพด้านความสามารถในการแยกวัตถุ",
      desc: "สามารถแยกกลุ่มเส้นคู่ (line pairs) ได้ทั้งหมดเมื่อใช้แว่นขยายดู",
      type: "yesno",
      pattern: "spatial",
    },
  ],
  diagnostic_quarterly: [
    {
      id: "ambient_lum",
      title: "Ambient Luminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (ปิดไฟ)",
      desc: "เมื่อทำการปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ที่อยู่บริเวณมุมซ้ายบนและมุมขวาล่างได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "ambient_illum",
      title: "Ambient Illuminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (เปิดไฟ)",
      desc: "เมื่อทำการเปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ที่อยู่บริเวณมุมซ้ายบนและมุมขวาล่างได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "grayscale",
      title: "Grayscale Gradient",
      subtitle: "การประเมินความส่องสว่างด้วย Continuous grayscale",
      desc: "สามารถมองเห็นเฉดสีเทาได้อย่างต่อเนื่อง โดยไม่มีเส้นขอบมาแทรกระหว่างเฉดสี",
      type: "yesno",
      pattern: "grayscale",
    },
    {
      id: "lum_bars",
      title: "Luminance Bars",
      subtitle: "การประเมินความส่องสว่างด้วย Luminance bars",
      desc: "สามารถมองเห็นเฉดสีของแถวทั้ง 18 แถวเพิ่มขึ้นตามลำดับ และเห็นความแตกต่างกับแถวใกล้เคียงอย่างชัดเจน",
      type: "passno",
      pattern: "bars",
    },
    {
      id: "lum_linepairs_q",
      title: "Line Pairs (Luminance)",
      subtitle: "การประเมินความส่องสว่างด้วยกลุ่มเส้นคู่",
      desc: "สามารถมองเห็นกลุ่มเส้นคู่ (line pairs) ในแต่ละระดับความหนาของเส้นคู่ทั้งในแนวตั้งและแนวนอนอย่างชัดเจนทั้ง18 แถว",
      type: "passno_count",
      countLabel: "ระบุจำนวนแถวที่ไม่สามารถมองเห็นกลุ่มเส้นคู่ได้",
      countMax: 18,
      pattern: "linepairs2",
    },
    {
      id: "spatial_dark",
      title: "Spatial Resolution (Dark)",
      subtitle: "ความสามารถในการแยกวัตถุ — โทนมืด",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนมืดได้ทั้งหมดเมื่อใช้แว่นขยายดู",
      type: "passno_count",
      countLabel: "ระบุจำนวนกลุ่มที่ไม่สามารถมองเห็นได้",
      countMax: 6,
      pattern: "spatial_dark",
    },
    {
      id: "spatial_bright",
      title: "Spatial Resolution (Bright)",
      subtitle: "ความสามารถในการแยกวัตถุ — โทนสว่าง",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนสว่างได้ทั้งหมดเมื่อใช้แว่นขยายดู",
      type: "passno_count",
      countLabel: "ระบุจำนวนกลุ่มที่ไม่สามารถมองเห็นได้",
      countMax: 6,
      pattern: "spatial_bright",
    },
    {
      id: "uniformity",
      title: "Pixel Uniformity",
      subtitle: "การประเมินความสม่ำเสมอของค่า pixel",
      desc: "มองเห็น/ไม่เห็นจุดที่ไม่สม่ำเสมอหรือจุดด่างในแต่ละระดับค่า pixel ที่แสดง (0–255)",
      type: "uniformity",
      pattern: "uniformity",
    },
  ],
  modality_monthly: [
    {
      id: "ambient_lum",
      title: "Ambient Luminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (ปิดไฟ)",
      desc: "เมื่อทำการปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ที่อยู่บริเวณมุมซ้ายบนและมุมขวาล่างได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "ambient_illum",
      title: "Ambient Illuminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (เปิดไฟ)",
      desc: "เมื่อทำการเปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ที่อยู่บริเวณมุมซ้ายบนและมุมขวาล่างได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "spatial_dark",
      title: "Spatial Resolution (Dark)",
      subtitle: "ความสามารถในการแยกวัตถุ — โทนมืด",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนมืดได้ทั้งหมดเมื่อใช้แว่นขยายดู",
      type: "passno_count",
      countLabel: "ระบุจำนวนกลุ่มที่ไม่สามารถมองเห็นได้",
      countMax: 6,
      pattern: "spatial_dark",
    },
    {
      id: "spatial_bright",
      title: "Spatial Resolution (Bright)",
      subtitle: "ความสามารถในการแยกวัตถุ — โทนสว่าง",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนสว่างได้ทั้งหมดเมื่อใช้แว่นขยายดู",
      type: "passno_count",
      countLabel: "ระบุจำนวนกลุ่มที่ไม่สามารถมองเห็นได้",
      countMax: 6,
      pattern: "spatial_bright",
    },
    {
      id: "uniformity",
      title: "Pixel Uniformity",
      subtitle: "การประเมินความสม่ำเสมอของค่า pixel",
      desc: "มองเห็น/ไม่เห็นจุดที่ไม่สม่ำเสมอหรือจุดด่างในแต่ละระดับค่า pixel ที่แสดง (0–255)",
      type: "uniformity",
      pattern: "uniformity",
    },
  ],
  modality_quarterly: [
    {
      id: "grayscale",
      title: "Grayscale Gradient",
      subtitle: "การประเมินความส่องสว่างด้วย Continuous grayscale",
      desc: "สามารถมองเห็นเฉดสีเทาได้อย่างต่อเนื่อง โดยไม่มีเส้นขอบมาแทรกระหว่างเฉดสี",
      type: "yesno",
      pattern: "grayscale",
    },
    {
      id: "lum_bars",
      title: "Luminance Bars",
      subtitle: "การประเมินความส่องสว่างด้วย Luminance bars",
      desc: "สามารถมองเห็นเฉดสีของแถวทั้ง 18 แถวเพิ่มขึ้นตามลำดับ",
      type: "passno",
      pattern: "bars",
    },
    {
      id: "lum_linepairs_q",
      title: "Line Pairs (Luminance)",
      subtitle: "การประเมินความส่องสว่างด้วยกลุ่มเส้นคู่",
      desc: "สามารถมองเห็นกลุ่มเส้นคู่ได้อย่างชัดเจนทั้ง 18 แถว",
      type: "passno_count",
      countLabel: "ระบุจำนวนแถวที่ไม่สามารถมองเห็นกลุ่มเส้นคู่ได้",
      countMax: 18,
      pattern: "linepairs2",
    },
  ],
  modality_annual: [
    {
      id: "ambient_lum",
      title: "Ambient Luminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (ปิดไฟ)",
      desc: "เมื่อทำการปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "ambient_illum",
      title: "Ambient Illuminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (เปิดไฟ)",
      desc: "เมื่อทำการเปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "grayscale",
      title: "Grayscale Gradient",
      subtitle: "การประเมินความส่องสว่างด้วย Continuous grayscale",
      desc: "สามารถมองเห็นเฉดสีเทาได้อย่างต่อเนื่อง",
      type: "yesno",
      pattern: "grayscale",
    },
    {
      id: "lum_bars",
      title: "Luminance Bars",
      subtitle: "Luminance bars ทั้ง 18 แถว",
      desc: "สามารถมองเห็นเฉดสีของแถวทั้ง 18 แถวเพิ่มขึ้นตามลำดับ",
      type: "passno",
      pattern: "bars",
    },
    {
      id: "lum_linepairs_q",
      title: "Line Pairs (Luminance)",
      subtitle: "กลุ่มเส้นคู่ทั้ง 18 แถว",
      desc: "สามารถมองเห็นกลุ่มเส้นคู่ได้อย่างชัดเจนทั้ง 18 แถว",
      type: "passno_count",
      countLabel: "ระบุจำนวนแถวที่ไม่สามารถมองเห็นได้",
      countMax: 18,
      pattern: "linepairs2",
    },
    {
      id: "spatial_dark",
      title: "Spatial Resolution (Dark)",
      subtitle: "โทนมืด",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนมืดได้ทั้งหมด",
      type: "passno_count",
      countLabel: "จำนวนกลุ่มที่ไม่เห็น",
      countMax: 6,
      pattern: "spatial_dark",
    },
    {
      id: "spatial_bright",
      title: "Spatial Resolution (Bright)",
      subtitle: "โทนสว่าง",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนสว่างได้ทั้งหมด",
      type: "passno_count",
      countLabel: "จำนวนกลุ่มที่ไม่เห็น",
      countMax: 6,
      pattern: "spatial_bright",
    },
    {
      id: "uniformity",
      title: "Pixel Uniformity",
      subtitle: "ความสม่ำเสมอของค่า pixel (0–255)",
      desc: "มองเห็น/ไม่เห็นจุดที่ไม่สม่ำเสมอในแต่ละระดับค่า pixel",
      type: "uniformity",
      pattern: "uniformity",
    },
  ],
  clinical_annual: [
    {
      id: "ambient_lum",
      title: "Ambient Luminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (ปิดไฟ)",
      desc: "เมื่อทำการปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "ambient_illum",
      title: "Ambient Illuminance",
      subtitle: "การประเมินแสงสว่างโดยรอบ (เปิดไฟ)",
      desc: "เมื่อทำการเปิดไฟสามารถมองเห็นกลุ่มเส้นคู่ได้",
      type: "yesno",
      pattern: "ambient",
    },
    {
      id: "grayscale",
      title: "Grayscale Gradient",
      subtitle: "Continuous grayscale gradient",
      desc: "สามารถมองเห็นเฉดสีเทาได้อย่างต่อเนื่อง",
      type: "yesno",
      pattern: "grayscale",
    },
    {
      id: "lum_bars",
      title: "Luminance Bars",
      subtitle: "Luminance bars ทั้ง 18 แถว",
      desc: "สามารถมองเห็นเฉดสีของแถวทั้ง 18 แถวเพิ่มขึ้นตามลำดับ",
      type: "passno",
      pattern: "bars",
    },
    {
      id: "lum_linepairs_q",
      title: "Line Pairs (Luminance)",
      subtitle: "กลุ่มเส้นคู่ทั้ง 18 แถว",
      desc: "สามารถมองเห็นกลุ่มเส้นคู่ได้อย่างชัดเจนทั้ง 18 แถว",
      type: "passno_count",
      countLabel: "ระบุจำนวนแถวที่ไม่สามารถมองเห็นได้",
      countMax: 18,
      pattern: "linepairs2",
    },
    {
      id: "spatial_dark",
      title: "Spatial Resolution (Dark)",
      subtitle: "โทนมืด",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนมืดได้ทั้งหมด",
      type: "passno_count",
      countLabel: "จำนวนกลุ่มที่ไม่เห็น",
      countMax: 6,
      pattern: "spatial_dark",
    },
    {
      id: "spatial_bright",
      title: "Spatial Resolution (Bright)",
      subtitle: "โทนสว่าง",
      desc: "สามารถแยกกลุ่มเส้นคู่ในโทนสว่างได้ทั้งหมด",
      type: "passno_count",
      countLabel: "จำนวนกลุ่มที่ไม่เห็น",
      countMax: 6,
      pattern: "spatial_bright",
    },
    {
      id: "uniformity",
      title: "Pixel Uniformity",
      subtitle: "ความสม่ำเสมอของค่า pixel (0–255)",
      desc: "มองเห็น/ไม่เห็นจุดที่ไม่สม่ำเสมอในแต่ละระดับค่า pixel",
      type: "uniformity",
      pattern: "uniformity",
    },
  ],
};

// ====== PATTERN VISUALIZATIONS ======
function TestPattern({ type }) {
  const base = {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "monospace",
    fontSize: 11,
  };

  if (type === "patches" || type === "ambient") {
    const patches = Array.from({ length: 18 }, (_, i) => {
      const v = Math.round((i / 17) * 220);
      return `rgb(${v},${v},${v})`;
    });
    return (
      <div style={{ ...base, flexDirection: "column", gap: 2, padding: 8 }}>
        <div style={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
          {patches.map((c, i) => (
            <div key={i} style={{
              width: 36, height: 36, background: c,
              border: "1px solid #333",
              position: "relative",
              display: "flex", alignItems: "flex-end", justifyContent: "center"
            }}>
              <span style={{ fontSize: 8, color: i < 9 ? "#fff" : "#000", paddingBottom: 2 }}>{i + 1}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 2, marginTop: 4 }}>
          <div style={{ width: 60, height: 40, background: "#000", border: "1px solid #444" }} />
          <div style={{ flex: 1, height: 40, background: "linear-gradient(to right, #000, #fff)", border: "1px solid #444" }} />
          <div style={{ width: 60, height: 40, background: "#fff", border: "1px solid #444" }} />
        </div>
      </div>
    );
  }

  if (type === "grayscale") {
    return (
      <div style={{ ...base, flexDirection: "column", padding: 8, gap: 6 }}>
        <div style={{
          width: "100%", height: 80,
          background: "linear-gradient(to right, #000 0%, #fff 100%)",
          border: "1px solid #333", borderRadius: 4
        }} />
        <div style={{ display: "flex", gap: 2 }}>
          {Array.from({ length: 6 }, (_, i) => {
            const v = Math.round((i / 5) * 255);
            return <div key={i} style={{ flex: 1, height: 30, background: `rgb(${v},${v},${v})`, border: "1px solid #333" }} />;
          })}
        </div>
      </div>
    );
  }

  if (type === "bars" || type === "linepairs2") {
    return (
      <div style={{ ...base, padding: 6, gap: 1, flexDirection: "column" }}>
        {Array.from({ length: 18 }, (_, i) => {
          const v = Math.round((i / 17) * 220);
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 4, width: "100%"
            }}>
              <span style={{ color: "#4a9eff", fontSize: 9, width: 14, textAlign: "right" }}>{i + 1}</span>
              <div style={{ flex: 1, height: 10, background: `rgb(${v},${v},${v})`, border: "1px solid #222" }}>
                {type === "linepairs2" && (
                  <div style={{ display: "flex", height: "100%" }}>
                    {Array.from({ length: 8 }, (_, j) => (
                      <div key={j} style={{ flex: 1, background: j % 2 === 0 ? `rgb(${v},${v},${v})` : `rgb(${Math.max(0, v - 40)},${Math.max(0, v - 40)},${Math.max(0, v - 40)})` }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "linepairs") {
    return (
      <div style={{ ...base, padding: 8, flexDirection: "column", gap: 4 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 3, width: "100%" }}>
          {Array.from({ length: 18 }, (_, i) => {
            const v = Math.round((i / 17) * 200);
            return (
              <div key={i} style={{
                background: `rgb(${v},${v},${v})`, border: "1px solid #333",
                height: 32, position: "relative", overflow: "hidden"
              }}>
                <div style={{
                  position: "absolute", top: 2, left: 2, width: 8, height: 8,
                  background: "repeating-linear-gradient(90deg,#000 0px,#000 1px,transparent 1px,transparent 2px)"
                }} />
                <div style={{
                  position: "absolute", bottom: 2, right: 2, width: 8, height: 8,
                  background: "repeating-linear-gradient(90deg,#fff 0px,#fff 1px,transparent 1px,transparent 2px)"
                }} />
                <span style={{ fontSize: 8, color: i < 9 ? "#ccc" : "#333", position: "absolute", bottom: 1, left: 2 }}>{i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "spatial_dark" || type === "spatial_bright") {
    const isDark = type === "spatial_dark";
    const bg = isDark ? "#111" : "#eee";
    const line = isDark ? "#fff" : "#000";
    return (
      <div style={{ ...base, background: bg, padding: 12, gap: 8 }}>
        {Array.from({ length: 6 }, (_, i) => {
          const lineW = (i + 1) * 0.5;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <div style={{ display: "flex", gap: lineW / 2 }}>
                {Array.from({ length: 4 }, (_, j) => (
                  <div key={j} style={{ width: lineW * 4, height: 28, background: line, opacity: 0.9 }} />
                ))}
              </div>
              <span style={{ fontSize: 8, color: line, opacity: 0.6 }}>{i + 1}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "uniformity") {
    return (
      <div style={{ ...base, flexDirection: "column", padding: 8, gap: 2 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 2, width: "100%" }}>
          {[64, 128, 192, 96, 160, 224, 32, 128, 220].map((v, i) => (
            <div key={i} style={{
              background: `rgb(${v},${v},${v})`,
              height: 40, border: "1px solid #222", borderRadius: 2
            }} />
          ))}
        </div>
        <div style={{ width: "100%", height: 12, background: "linear-gradient(to right,#000,#fff)", borderRadius: 2, marginTop: 4 }} />
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
          <span style={{ color: "#666", fontSize: 9 }}>0</span>
          <span style={{ color: "#666", fontSize: 9 }}>pixel value →</span>
          <span style={{ color: "#666", fontSize: 9 }}>255</span>
        </div>
      </div>
    );
  }

  return <div style={{ ...base, color: "#555", fontSize: 13 }}>Pattern: {type}</div>;
}

// ====== COMPONENTS ======
function StepDots({ total, current }) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={{
          width: i === current ? 20 : 8,
          height: 8,
          borderRadius: 4,
          background: i < current ? "#22c55e" : i === current ? "#3b82f6" : "#1e293b",
          transition: "all 0.3s ease",
        }} />
      ))}
    </div>
  );
}

function ResultBadge({ result }) {
  if (result === "pass" || result === "yes") {
    return <span style={{ background: "#166534", color: "#4ade80", padding: "2px 10px", borderRadius: 99, fontSize: 12, fontWeight: 700 }}>ผ่าน ✓</span>;
  }
  return <span style={{ background: "#7f1d1d", color: "#f87171", padding: "2px 10px", borderRadius: 99, fontSize: 12, fontWeight: 700 }}>ไม่ผ่าน ✗</span>;
}

// ====== MAIN APP ======
export default function App() {
  const [screen, setScreen] = useState("home"); // home | info | tips | test | result
  const [displayType, setDisplayType] = useState(null);
  const [frequency, setFrequency] = useState(null);
  const [info, setInfo] = useState({ hospital: "", name: "", model: "", date: "" });
  const [testIndex, setTestIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [notes, setNotes] = useState({});
  const [animating, setAnimating] = useState(false);

  const tests = TESTS[`${displayType}_${frequency}`] || [];
  const currentTest = tests[testIndex];

  useEffect(() => {
    const now = new Date();
    setInfo(p => ({
      ...p,
      date: now.toLocaleString("th-TH", { dateStyle: "full", timeStyle: "short" })
    }));
  }, []);

  const go = (next) => {
    setAnimating(true);
    setTimeout(() => { setScreen(next); setAnimating(false); }, 200);
  };

  const handleAnswer = (val, extra) => {
    setAnswers(p => ({ ...p, [currentTest.id]: { value: val, extra } }));
  };

  const handleNote = (v) => {
    setNotes(p => ({ ...p, [currentTest.id]: v }));
  };

  const nextTest = () => {
    if (testIndex < tests.length - 1) {
      setAnimating(true);
      setTimeout(() => { setTestIndex(i => i + 1); setAnimating(false); }, 200);
    } else {
      go("result");
    }
  };

  const prevTest = () => {
    if (testIndex > 0) {
      setAnimating(true);
      setTimeout(() => { setTestIndex(i => i - 1); setAnimating(false); }, 200);
    }
  };

  const resetAll = () => {
    setScreen("home");
    setDisplayType(null);
    setFrequency(null);
    setTestIndex(0);
    setAnswers({});
    setNotes({});
  };

  const passCount = Object.values(answers).filter(a => a.value === "pass" || a.value === "yes").length;

  // ====== SCREENS ======
  const styles = {
    container: {
      minHeight: "100vh",
      background: "#030712",
      color: "#e2e8f0",
      fontFamily: "'IBM Plex Sans Thai', 'IBM Plex Sans', sans-serif",
      display: "flex",
      flexDirection: "column",
    },
    header: {
      background: "rgba(15,23,42,0.95)",
      borderBottom: "1px solid #1e293b",
      padding: "14px 20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      backdropFilter: "blur(12px)",
      position: "sticky",
      top: 0,
      zIndex: 50,
    },
    logo: { display: "flex", alignItems: "center", gap: 10 },
    logoIcon: {
      width: 32, height: 32, background: "linear-gradient(135deg,#3b82f6,#06b6d4)",
      borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
    },
    logoText: { fontSize: 15, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.3px" },
    logoSub: { fontSize: 11, color: "#64748b", marginTop: -2 },
    main: { flex: 1, padding: "24px 20px", maxWidth: 560, margin: "0 auto", width: "100%" },
    card: {
      background: "#0f172a",
      border: "1px solid #1e293b",
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
    },
    btn: {
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "13px 20px", borderRadius: 12, border: "none",
      cursor: "pointer", fontSize: 14, fontWeight: 600,
      transition: "all 0.2s", width: "100%",
    },
    btnPrimary: {
      background: "linear-gradient(135deg,#3b82f6,#06b6d4)",
      color: "#fff",
      boxShadow: "0 4px 20px rgba(59,130,246,0.3)",
    },
    btnSecondary: {
      background: "#1e293b", color: "#94a3b8",
      border: "1px solid #334155",
    },
    btnGreen: {
      background: "linear-gradient(135deg,#22c55e,#16a34a)",
      color: "#fff",
      boxShadow: "0 4px 16px rgba(34,197,94,0.3)",
    },
    label: { fontSize: 12, color: "#64748b", marginBottom: 6, display: "block", fontWeight: 500 },
    input: {
      width: "100%", background: "#1e293b", border: "1px solid #334155",
      borderRadius: 10, padding: "10px 14px", color: "#e2e8f0", fontSize: 14,
      outline: "none", boxSizing: "border-box",
    },
    sectionTitle: { fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 },
    sectionSub: { fontSize: 13, color: "#64748b", marginBottom: 20, lineHeight: 1.5 },
    tag: {
      display: "inline-flex", alignItems: "center", gap: 4,
      background: "#1e293b", border: "1px solid #334155",
      borderRadius: 99, padding: "4px 10px", fontSize: 11, color: "#94a3b8"
    },
    anim: { transition: "opacity 0.2s, transform 0.2s", opacity: animating ? 0 : 1, transform: animating ? "translateY(8px)" : "translateY(0)" },
  };

  // HOME
  if (screen === "home") return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>🖥</div>
          <div>
            <div style={styles.logoText}>TG270-QC</div>
            <div style={styles.logoSub}>Medical Display Quality Control</div>
          </div>
        </div>
        <span style={styles.tag}>v1.0</span>
      </div>
      <div style={styles.main}>
        <div style={{ ...styles.anim }}>
          <div style={{ marginBottom: 24 }}>
            <div style={styles.sectionTitle}>เลือกชนิดจอภาพ</div>
            <div style={styles.sectionSub}>โปรดเลือกชนิดของจอภาพที่ต้องการทำการประเมิน</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
            {DISPLAY_TYPES.map(d => (
              <button key={d.id} onClick={() => setDisplayType(d.id)} style={{
                ...styles.btn,
                background: displayType === d.id ? "linear-gradient(135deg,#1d4ed8,#0891b2)" : "#0f172a",
                border: displayType === d.id ? "1px solid #3b82f6" : "1px solid #1e293b",
                color: displayType === d.id ? "#fff" : "#94a3b8",
                justifyContent: "flex-start", gap: 12, padding: "14px 18px",
                boxShadow: displayType === d.id ? "0 0 0 1px #3b82f620, 0 4px 20px rgba(59,130,246,0.15)" : "none",
              }}>
                <span style={{ fontSize: 22 }}>{d.icon}</span>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{d.label}</div>
                  <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{d.sublabel}</div>
                </div>
                {displayType === d.id && <span style={{ marginLeft: "auto", color: "#60a5fa" }}>✓</span>}
              </button>
            ))}
          </div>

          {displayType && (
            <div style={{ ...styles.card, marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>ความถี่การประเมิน</div>
              <div style={{ display: "flex", gap: 8 }}>
                {FREQ_MAP[displayType].map(f => (
                  <button key={f} onClick={() => setFrequency(f)} style={{
                    flex: 1, padding: "10px 6px", borderRadius: 10, border: "none",
                    background: frequency === f ? "linear-gradient(135deg,#3b82f6,#06b6d4)" : "#1e293b",
                    color: frequency === f ? "#fff" : "#64748b",
                    fontSize: 12, fontWeight: 600, cursor: "pointer",
                    border: frequency === f ? "none" : "1px solid #334155",
                  }}>
                    <div>{FREQ_LABELS[f].th}</div>
                    <div style={{ fontSize: 10, opacity: 0.8, marginTop: 2 }}>{FREQ_LABELS[f].en}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => go("info")}
            disabled={!displayType || !frequency}
            style={{
              ...styles.btn,
              ...(displayType && frequency ? styles.btnPrimary : { background: "#1e293b", color: "#334155", cursor: "not-allowed" }),
            }}
          >
            ถัดไป — กรอกข้อมูลผู้ประเมิน →
          </button>
        </div>
      </div>
    </div>
  );

  // INFO
  if (screen === "info") return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => go("home")} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 18 }}>←</button>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8" }}>ข้อมูลการประเมิน</div>
        <div style={styles.tag}>{FREQ_LABELS[frequency]?.th}</div>
      </div>
      <div style={styles.main}>
        <div style={styles.anim}>
          <div style={{ ...styles.card }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#3b82f6", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>
                {DISPLAY_TYPES.find(d => d.id === displayType)?.label}
              </div>
              <div style={styles.sectionTitle}>กรอกรายละเอียดการประเมิน</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { key: "hospital", label: "ชื่อโรงพยาบาล", placeholder: "โรงพยาบาล..." },
                { key: "name", label: "ชื่อผู้ประเมิน", placeholder: "ชื่อ-นามสกุล" },
                { key: "model", label: "ชื่อรุ่น / ยี่ห้อ / หมายเลขจอภาพ", placeholder: "รุ่น/ยี่ห้อ/S/N" },
              ].map(f => (
                <div key={f.key}>
                  <label style={styles.label}>{f.label}</label>
                  <input
                    style={styles.input}
                    placeholder={f.placeholder}
                    value={info[f.key]}
                    onChange={e => setInfo(p => ({ ...p, [f.key]: e.target.value }))}
                  />
                </div>
              ))}
              <div>
                <label style={styles.label}>วันที่และเวลาในการทดสอบ</label>
                <div style={{ ...styles.input, color: "#64748b", background: "#0f172a" }}>{info.date}</div>
              </div>
            </div>
          </div>
          <div style={{ ...styles.card, background: "#0c1a2e", border: "1px solid #1d4ed820" }}>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span style={{ fontSize: 16 }}>📋</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#60a5fa", marginBottom: 4 }}>จำนวนหัวข้อทดสอบ</div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>
                  การประเมิน <strong style={{ color: "#e2e8f0" }}>{FREQ_LABELS[frequency]?.th}</strong> ประกอบด้วย <strong style={{ color: "#60a5fa" }}>{tests.length} หัวข้อ</strong>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => go("tips")}
            disabled={!info.hospital || !info.name}
            style={{
              ...styles.btn,
              ...(info.hospital && info.name ? styles.btnPrimary : { background: "#1e293b", color: "#334155", cursor: "not-allowed" })
            }}
          >
            ถัดไป — คำแนะนำก่อนประเมิน →
          </button>
        </div>
      </div>
    </div>
  );

  // TIPS
  if (screen === "tips") return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => go("info")} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 18 }}>←</button>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8" }}>คำแนะนำก่อนการประเมิน</div>
        <div />
      </div>
      <div style={styles.main}>
        <div style={styles.anim}>
          <div style={styles.card}>
            {[
              { icon: "⏱", title: "เปิดหน้าจอล่วงหน้า 30 นาที", desc: "ควรเปิดหน้าจอไว้ก่อน 30 นาทีก่อนเริ่มทดสอบ เพื่อให้หน้าจออุ่นตัวได้เต็มที่" },
              { icon: "📏", title: "ระยะห่างการทดสอบ ~65 ซม.", desc: "ระยะห่างตั้งแต่ระยะสายตาของผู้ทดสอบจนถึงหน้าจอ ควรมีระยะห่างประมาณหนึ่งช่วงแขน (ประมาณ 65 เซนติเมตร)" },
              { icon: "🧹", title: "ทำความสะอาดหน้าจอ", desc: "ทำความสะอาดหน้าจอตามที่บริษัทผู้ผลิตแนะนำก่อนการทดสอบ" },
            ].map((tip, i) => (
              <div key={i} style={{
                display: "flex", gap: 14, padding: "14px 0",
                borderBottom: i < 2 ? "1px solid #1e293b" : "none"
              }}>
                <div style={{
                  width: 40, height: 40, background: "#1e293b", borderRadius: 10,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0
                }}>{tip.icon}</div>
                <div>
                  <div style={{ fontWeight: 600, color: "#e2e8f0", fontSize: 14, marginBottom: 4 }}>{tip.title}</div>
                  <div style={{ fontSize: 13, color: "#64748b", lineHeight: 1.5 }}>{tip.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => { setTestIndex(0); go("test"); }} style={{ ...styles.btn, ...styles.btnPrimary }}>
            เริ่มการประเมิน →
          </button>
        </div>
      </div>
    </div>
  );

  // TEST
  if (screen === "test" && currentTest) {
    const ans = answers[currentTest.id];
    const failed = ans && (ans.value === "no" || ans.value === "fail");

    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={prevTest} disabled={testIndex === 0} style={{
            background: "none", border: "none", color: testIndex === 0 ? "#1e293b" : "#64748b",
            cursor: testIndex === 0 ? "default" : "pointer", fontSize: 18
          }}>←</button>
          <StepDots total={tests.length} current={testIndex} />
          <div style={{ fontSize: 12, color: "#64748b" }}>{testIndex + 1}/{tests.length}</div>
        </div>

        <div style={styles.main}>
          <div style={styles.anim}>
            {/* Pattern Display */}
            <div style={{
              background: "#050a14", border: "1px solid #1e293b", borderRadius: 14,
              height: 180, marginBottom: 16, overflow: "hidden", position: "relative"
            }}>
              <div style={{
                position: "absolute", top: 8, left: 10, fontSize: 10,
                color: "#3b82f6", fontFamily: "monospace", fontWeight: 700, letterSpacing: 1
              }}>TG270-{currentTest.pattern?.toUpperCase()}</div>
              <TestPattern type={currentTest.pattern} />
            </div>

            {/* Question Card */}
            <div style={styles.card}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 10 }}>
                <span style={{
                  background: "#1e3a5f", color: "#60a5fa", fontSize: 11, fontWeight: 700,
                  padding: "2px 8px", borderRadius: 99
                }}>หัวข้อที่ {testIndex + 1}</span>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>{currentTest.title}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12 }}>{currentTest.subtitle}</div>
              <div style={{
                background: "#060f1e", border: "1px solid #1e293b", borderRadius: 10,
                padding: 12, fontSize: 13, color: "#94a3b8", lineHeight: 1.6, marginBottom: 16
              }}>
                {currentTest.desc}
              </div>

              {/* Answer Buttons */}
              {(currentTest.type === "yesno" || currentTest.type === "yesno_count") && (
                <div style={{ display: "flex", gap: 10 }}>
                  {[{ v: "yes", label: "ใช่ ✓", active: "#166534", activeFg: "#4ade80" },
                    { v: "no", label: "ไม่ใช่ ✗", active: "#7f1d1d", activeFg: "#f87171" }].map(opt => (
                    <button key={opt.v} onClick={() => handleAnswer(opt.v)} style={{
                      flex: 1, padding: "12px 8px", borderRadius: 12, border: "none", cursor: "pointer",
                      background: ans?.value === opt.v ? opt.active : "#1e293b",
                      color: ans?.value === opt.v ? opt.activeFg : "#64748b",
                      fontSize: 14, fontWeight: 700,
                      border: ans?.value === opt.v ? `1px solid ${opt.activeFg}40` : "1px solid #334155",
                      transition: "all 0.2s",
                    }}>{opt.label}</button>
                  ))}
                </div>
              )}

              {(currentTest.type === "passno" || currentTest.type === "passno_count") && (
                <div style={{ display: "flex", gap: 10 }}>
                  {[{ v: "pass", label: "ผ่าน ✓", active: "#166534", activeFg: "#4ade80" },
                    { v: "fail", label: "ไม่ผ่าน ✗", active: "#7f1d1d", activeFg: "#f87171" }].map(opt => (
                    <button key={opt.v} onClick={() => handleAnswer(opt.v)} style={{
                      flex: 1, padding: "12px 8px", borderRadius: 12, border: "none", cursor: "pointer",
                      background: ans?.value === opt.v ? opt.active : "#1e293b",
                      color: ans?.value === opt.v ? opt.activeFg : "#64748b",
                      fontSize: 14, fontWeight: 700,
                      border: ans?.value === opt.v ? `1px solid ${opt.activeFg}40` : "1px solid #334155",
                      transition: "all 0.2s",
                    }}>{opt.label}</button>
                  ))}
                </div>
              )}

              {/* Uniformity special */}
              {currentTest.type === "uniformity" && (
                <div style={{ display: "flex", gap: 10 }}>
                  {[{ v: "pass", label: "ผ่าน ✓" }, { v: "fail", label: "ไม่ผ่าน ✗" }].map((opt, i) => (
                    <button key={opt.v} onClick={() => handleAnswer(opt.v)} style={{
                      flex: 1, padding: "12px 8px", borderRadius: 12, border: "none", cursor: "pointer",
                      background: ans?.value === opt.v ? (i === 0 ? "#166534" : "#7f1d1d") : "#1e293b",
                      color: ans?.value === opt.v ? (i === 0 ? "#4ade80" : "#f87171") : "#64748b",
                      fontSize: 14, fontWeight: 700, border: "1px solid #334155", transition: "all 0.2s",
                    }}>{opt.label}</button>
                  ))}
                </div>
              )}

              {/* Count input when failed */}
              {failed && (currentTest.type === "yesno_count" || currentTest.type === "passno_count") && (
                <div style={{ marginTop: 12 }}>
                  <label style={styles.label}>{currentTest.countLabel} (1–{currentTest.countMax})</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {Array.from({ length: currentTest.countMax }, (_, i) => i + 1).map(n => (
                      <button key={n} onClick={() => handleAnswer(ans.value, n)} style={{
                        width: 36, height: 36, borderRadius: 8, border: "none", cursor: "pointer",
                        background: ans?.extra === n ? "#3b82f6" : "#1e293b",
                        color: ans?.extra === n ? "#fff" : "#64748b",
                        fontSize: 13, fontWeight: 600,
                        border: ans?.extra === n ? "1px solid #60a5fa" : "1px solid #334155",
                      }}>{n}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Uniformity count fields */}
              {failed && currentTest.type === "uniformity" && (
                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div>
                    <label style={styles.label}>ระบุจำนวนภาพที่พบเห็นค่า pixel ไม่สม่ำเสมอได้ (1–256)</label>
                    <input style={styles.input} type="number" min={1} max={256} placeholder="จำนวนภาพ..."
                      value={ans?.extra?.count || ""} onChange={e => handleAnswer("fail", { ...ans?.extra, count: e.target.value })} />
                  </div>
                  <div>
                    <label style={styles.label}>ระบุระดับค่า pixel ที่พบเห็นจุดไม่สม่ำเสมอ (เช่น 4, 10, 200)</label>
                    <input style={styles.input} type="text" placeholder="ค่า pixel เช่น 4, 10, 200..."
                      value={ans?.extra?.pixels || ""} onChange={e => handleAnswer("fail", { ...ans?.extra, pixels: e.target.value })} />
                  </div>
                </div>
              )}

              {/* Note */}
              <div style={{ marginTop: 12 }}>
                <label style={styles.label}>หมายเหตุ (ถ้ามี)</label>
                <input style={styles.input} placeholder="บันทึกเพิ่มเติม..."
                  value={notes[currentTest.id] || ""} onChange={e => handleNote(e.target.value)} />
              </div>
            </div>

            <button onClick={nextTest} disabled={!ans} style={{
              ...styles.btn,
              ...(ans ? (testIndex === tests.length - 1 ? styles.btnGreen : styles.btnPrimary) : { background: "#1e293b", color: "#334155", cursor: "not-allowed" })
            }}>
              {testIndex === tests.length - 1 ? "สรุปผลการประเมิน ✓" : "ถัดไป →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RESULT
  if (screen === "result") return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>📊</div>
          <div>
            <div style={styles.logoText}>ผลการประเมิน</div>
            <div style={styles.logoSub}>{FREQ_LABELS[frequency]?.th} — {DISPLAY_TYPES.find(d => d.id === displayType)?.label}</div>
          </div>
        </div>
        <div style={{
          ...styles.tag,
          background: passCount === tests.length ? "#166534" : "#7f1d1d",
          color: passCount === tests.length ? "#4ade80" : "#f87171",
          border: "none", fontWeight: 700
        }}>
          {passCount}/{tests.length} ผ่าน
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.anim}>
          {/* Summary score */}
          <div style={{
            ...styles.card,
            background: passCount === tests.length
              ? "linear-gradient(135deg,#052e16,#0f172a)"
              : "linear-gradient(135deg,#450a0a,#0f172a)",
            border: passCount === tests.length ? "1px solid #166534" : "1px solid #7f1d1d",
            textAlign: "center", padding: "24px 20px", marginBottom: 16
          }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>
              {passCount === tests.length ? "✅" : "⚠️"}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: passCount === tests.length ? "#4ade80" : "#f87171", marginBottom: 4 }}>
              {passCount === tests.length ? "ผ่านเกณฑ์ทั้งหมด" : `ไม่ผ่านเกณฑ์ ${tests.length - passCount} หัวข้อ`}
            </div>
            <div style={{ fontSize: 13, color: "#64748b" }}>{info.hospital} · {info.name}</div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{info.date}</div>
          </div>

          {/* Results table */}
          <div style={styles.card}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#64748b", marginBottom: 14, textTransform: "uppercase", letterSpacing: 1 }}>
              รายละเอียดผลการทดสอบ
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {tests.map((t, i) => {
                const ans = answers[t.id];
                const passed = ans?.value === "pass" || ans?.value === "yes";
                return (
                  <div key={t.id} style={{
                    display: "flex", alignItems: "flex-start", gap: 12,
                    padding: "12px 0",
                    borderBottom: i < tests.length - 1 ? "1px solid #1e293b" : "none"
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: passed ? "#166534" : "#7f1d1d",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 13, flexShrink: 0, marginTop: 2
                    }}>
                      {passed ? "✓" : "✗"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginBottom: 2 }}>{t.title}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{t.subtitle}</div>
                      {ans?.extra && typeof ans.extra === "number" && (
                        <div style={{ fontSize: 11, color: "#f59e0b", marginTop: 3 }}>จำนวนที่ไม่ผ่าน: {ans.extra}</div>
                      )}
                      {ans?.extra?.count && (
                        <div style={{ fontSize: 11, color: "#f59e0b", marginTop: 3 }}>
                          ภาพที่พบ: {ans.extra.count} · pixel: {ans.extra.pixels}
                        </div>
                      )}
                      {notes[t.id] && (
                        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>📝 {notes[t.id]}</div>
                      )}
                    </div>
                    <ResultBadge result={ans?.value} />
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={resetAll} style={{ ...styles.btn, ...styles.btnSecondary, flex: 1 }}>
              🏠 กลับหน้าหลัก
            </button>
            <button onClick={() => window.print()} style={{ ...styles.btn, ...styles.btnPrimary, flex: 1 }}>
              🖨️ พิมพ์รายงาน
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return null;
}
