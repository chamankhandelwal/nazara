import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Nazara Stays Jaipur — Rooftop Stay & Private Terrace Penthouse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #3A231C 0%, #4A2C25 58%, #7A6A4A 100%)",
          color: "#F7EFE3",
          fontFamily: "Georgia, serif",
          border: "8px solid #D9A441",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              background: "#F7EFE3",
              color: "#3A231C",
              padding: "12px 24px",
              borderRadius: "999px",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "4px",
            }}
          >
            NAZARA STAYS · JAIPUR
          </div>
          <div
            style={{
              background: "#1E4E9C",
              color: "#FBF6EE",
              padding: "10px 20px",
              borderRadius: "999px",
              fontSize: "18px",
              border: "2px solid #D9A441",
            }}
          >
            @nazara_stays
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "900px" }}>
          <div style={{ fontSize: "24px", color: "#F2D58A", letterSpacing: "3px" }}>
            ROOFTOP BAR · CITY VIEWS · PRIVATE TERRACE PENTHOUSE
          </div>
          <div style={{ fontSize: "58px", fontWeight: 700, lineHeight: 1.12 }}>
            Where every stay begins with a beautiful feeling.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(217, 164, 65, 0.45)",
            paddingTop: "20px",
            fontSize: "22px",
            color: "#E6D5BE",
          }}
        >
          <span>An Aarambh Group Property · Jaipur, Rajasthan</span>
          <span style={{ color: "#F2D58A" }}>Now Booking</span>
        </div>
      </div>
    ),
    size
  );
}
