import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(request: Request) {
  const requested = Number(new URL(request.url).searchParams.get("size"));
  const size = requested === 192 ? 192 : 512;
  return new ImageResponse(
    <div style={{
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#0b1014",
      color: "#47d7c6",
      fontSize: size * 0.5,
      fontWeight: 900,
      letterSpacing: "-0.08em",
      border: `${Math.max(8, size * 0.04)}px solid #1c3538`,
    }}>L</div>,
    { width: size, height: size },
  );
}
