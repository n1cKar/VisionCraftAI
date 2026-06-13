export type DemoImage = {
  id: string;
  title: string;
  prompt: string;
  dataUrl: string;
};

const encodeSvg = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const svgBase = (body: string, accent = "#38d5ff") => `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#101624"/>
      <stop offset=".55" stop-color="#111a1d"/>
      <stop offset="1" stop-color="#171018"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="${accent}"/>
      <stop offset="1" stop-color="#41f0ad"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="24" stdDeviation="22" flood-color="#000" flood-opacity=".42"/>
    </filter>
  </defs>
  <rect width="960" height="640" fill="url(#bg)"/>
  <path d="M0 485 C150 420 250 520 410 462 C590 397 705 422 960 342 V640 H0z" fill="#071019" opacity=".72"/>
  <g stroke="rgba(255,255,255,.12)" stroke-width="1">
    ${Array.from({ length: 20 }, (_, i) => `<path d="M0 ${i * 34}H960"/>`).join("")}
    ${Array.from({ length: 29 }, (_, i) => `<path d="M${i * 34} 0V640"/>`).join("")}
  </g>
  ${body}
</svg>`;

export const DEMO_IMAGES: DemoImage[] = [
  {
    id: "package-box",
    title: "Package Box",
    prompt: "Single front face reconstructed as a generated cuboid.",
    dataUrl: encodeSvg(
      svgBase(
        `<g filter="url(#shadow)" transform="translate(480 322)">
          <rect x="-172" y="-180" width="344" height="360" rx="18" fill="#f8fbff"/>
          <rect x="-145" y="-150" width="290" height="300" rx="12" fill="#38d5ff" opacity=".16"/>
          <path d="M-172-180h344v72H-172z" fill="#41f0ad"/>
          <path d="M-172 108h344v72H-172z" fill="#ffb454"/>
          <path d="M-128-40H128M-128 18H72" stroke="#071019" stroke-width="22" stroke-linecap="round" opacity=".78"/>
          <path d="M-96-112h192" stroke="#071019" stroke-width="18" stroke-linecap="round" opacity=".7"/>
          <path d="M-172-180h344v360H-172z" fill="none" stroke="#071019" stroke-width="18" rx="18"/>
          <path d="M-132-7l44-38 58 61 92-118 70 93" fill="none" stroke="#ff5f8f" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
        </g>`,
        "#38d5ff"
      )
    )
  },
  {
    id: "heart-icon",
    title: "Heart Icon",
    prompt: "Flat illustrated heart for solid relief mesh testing.",
    dataUrl: encodeSvg(
      svgBase(
        `<g filter="url(#shadow)" transform="translate(480 334)">
          <path d="M-42-176c38-36 94-28 123 16 35-39 94-34 128 5 44 51 24 125-28 176L82 122-28 19c-60-56-67-145-14-195z" fill="#ff455d"/>
          <path d="M-42-176c38-36 94-28 123 16 14-16 31-25 49-29-38 60-28 138 42 210L82 122-28 19c-60-56-67-145-14-195z" fill="#ff7182" opacity=".75"/>
          <path d="M-12-112c30 8 52 27 65 58 19-24 46-34 77-30" fill="none" stroke="#090d14" stroke-width="22" stroke-linecap="round"/>
          <path d="M-58-24c28 8 48 27 58 56M33 20c18 18 28 42 30 70M99-2c23 15 38 37 45 66" fill="none" stroke="#090d14" stroke-width="18" stroke-linecap="round"/>
          <path d="M-14-178v-84h38v82M54-154v-102h36v97M125-124l66-28 16 34-68 28" fill="none" stroke="#0c8ff7" stroke-width="20" stroke-linecap="round"/>
          <path d="M-14-178v-84h38v82M54-154v-102h36v97" fill="none" stroke="#090d14" stroke-width="34" stroke-linecap="round" opacity=".95"/>
          <path d="M-14-178v-84h38v82M54-154v-102h36v97" fill="none" stroke="#0c8ff7" stroke-width="18" stroke-linecap="round"/>
        </g>`,
        "#ff5f8f"
      )
    )
  },
  {
    id: "artifact",
    title: "Crystal Artifact",
    prompt: "High-contrast product object with crisp depth edges.",
    dataUrl: encodeSvg(
      svgBase(
        `<g filter="url(#shadow)" transform="translate(480 322)">
          <path d="M0-190 132-72 94 138 0 205-98 139-136-74z" fill="url(#accent)"/>
          <path d="M0-190v395L94 138l38-210z" fill="#dffcff" opacity=".42"/>
          <path d="M0-190-136-74-98 139 0 205z" fill="#080d15" opacity=".32"/>
          <path d="M-82-58 0-141 82-58 58 101 0 150-58 101z" fill="#09101a" opacity=".7"/>
          <path d="M-10-121 58-52 39 80 0 114z" fill="#ffb454" opacity=".48"/>
        </g>`,
        "#38d5ff"
      )
    )
  },
  {
    id: "terrain",
    title: "Relief Terrain",
    prompt: "Layered landscape with depth variation and foreground planes.",
    dataUrl: encodeSvg(
      svgBase(
        `<g filter="url(#shadow)">
          <path d="M135 455 300 205 420 378 540 175 803 455z" fill="url(#accent)"/>
          <path d="M300 205 363 455H135z" fill="#061018" opacity=".35"/>
          <path d="M540 175 620 455H420z" fill="#ffffff" opacity=".28"/>
          <path d="M0 510 C190 430 300 575 480 500 C670 421 770 500 960 425V640H0z" fill="#ffb454" opacity=".65"/>
          <path d="M0 555 C210 498 345 625 540 537 C720 455 820 548 960 492V640H0z" fill="#071019" opacity=".88"/>
        </g>`,
        "#41f0ad"
      )
    )
  },
  {
    id: "mask",
    title: "Studio Mask",
    prompt: "Centered object designed for background removal testing.",
    dataUrl: encodeSvg(
      svgBase(
        `<g filter="url(#shadow)" transform="translate(480 326)">
          <ellipse cx="0" cy="151" rx="178" ry="34" fill="#000" opacity=".35"/>
          <rect x="-126" y="-154" width="252" height="288" rx="30" fill="url(#accent)"/>
          <path d="M-126-40 C-30-92 44-28 126-92V134H-126z" fill="#071019" opacity=".32"/>
          <circle cx="-42" cy="-40" r="42" fill="#ff5f8f" opacity=".86"/>
          <circle cx="56" cy="36" r="54" fill="#ffb454" opacity=".78"/>
          <path d="M-70 108H76" stroke="#eaffff" stroke-width="18" stroke-linecap="round" opacity=".82"/>
        </g>`,
        "#38d5ff"
      )
    )
  }
];
