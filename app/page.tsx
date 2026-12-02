"use client";

import {
  Check,
  CircleAlert,
  Download,
  Github,
  ImagePlus,
  LockKeyhole,
  LoaderCircle,
  Palette,
  Share2,
  Sparkles,
  Upload,
  UserRound,
} from "lucide-react";
import { toBlob, toPng } from "html-to-image";
import { ChangeEvent, CSSProperties, DragEvent, PointerEvent, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

type Theme = "aurora" | "obsidian";
type PhotoState = {
  src: string | null;
  name: string | null;
};

type PhotoTransform = {
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  grayscale: number;
};

const glitter = Array.from({ length: 76 }, (_, index) => {
  const x = 3 + ((index * 37 + 17) % 54);
  const y = 18 + ((index * 61 + 23) % 77);
  const radius = index % 8 === 0 ? 3.5 : index % 3 === 0 ? 2.5 : 1.5;
  const opacity = 0.34 + ((index * 19) % 60) / 100;
  return { x, y, radius, opacity };
});

function SpotifyMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="currentColor" />
      <path d="M10.4 15.1c6.6-2 14.3-1.3 20.1 2.1" stroke="#171823" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M12.1 20c5.4-1.6 11.6-1 16.4 1.8" stroke="#171823" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13.8 24.7c4.2-1.2 8.8-.6 12.5 1.5" stroke="#171823" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SpotifyRibbonMark({ className }: { className?: string }) {
  const maskId = `spotify-cutouts-${useId().replace(/:/g, "")}`;
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="40" height="40">
          <rect width="40" height="40" fill="#000" />
          <circle cx="20" cy="20" r="19" fill="#fff" />
          <path d="M10.4 15.1c6.6-2 14.3-1.3 20.1 2.1M12.1 20c5.4-1.6 11.6-1 16.4 1.8m-14.7 2.9c4.2-1.2 8.8-.6 12.5 1.5" stroke="#000" strokeWidth="2" strokeLinecap="round" />
        </mask>
      </defs>
      <circle cx="20" cy="20" r="19" fill="#0D0E12" mask={`url(#${maskId})`} />
    </svg>
  );
}

function SoundwaveMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="currentColor" />
      <path d="M11 17v6m4-10v14m5-18v22m5-18v14m4-10v6" stroke="#171823" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function DefaultPortrait() {
  const gradientId = `portrait-bg-${useId().replace(/:/g, "")}`;
  return (
    <svg className="default-portrait" viewBox="0 0 300 300" role="img" aria-label="Upload an artist photo to personalize your card">
      <defs>
        <linearGradient id={gradientId} x1="150" y1="0" x2="150" y2="300" gradientUnits="userSpaceOnUse">
          <stop stopColor="#627C82" />
          <stop offset="1" stopColor="#26373E" />
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill={`url(#${gradientId})`} />
      <path d="M0 228h300" stroke="#C7D4D4" strokeOpacity=".36" strokeWidth="5" />
      <circle cx="150" cy="112" r="46" fill="#93A7A7" />
      <path d="M60 282c7-62 41-96 90-96s83 34 90 96H60Z" fill="#748B8F" />
    </svg>
  );
}

function GlitterDust() {
  const gradientId = `dust-fade-${useId().replace(/:/g, "")}`;
  return (
    <svg className="glitter-layer" viewBox="0 0 890 1295" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity=".12" />
        </linearGradient>
      </defs>
      {glitter.map(({ x, y, radius, opacity }, index) => {
        const px = (x / 100) * 890;
        const py = (y / 100) * 1295;
        return (
          <g key={index} opacity={opacity}>
            <circle cx={px} cy={py} r={radius} fill={`url(#${gradientId})`} />
            {index % 9 === 0 && (
              <path d={`M${px - 4} ${py}h8M${px} ${py - 4}v8`} stroke="#fff" strokeWidth=".9" strokeLinecap="round" opacity=".8" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="range-field">
      <label className="field-label">
        <span>{label}</span>
        <output>{display}</output>
      </label>
      <div className="range-row">
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          style={{ "--range-fill": `${fill}%` } as CSSProperties}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  maxLength?: number;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        className="text-field"
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="toggle-row">
      <div className="toggle-copy">
        <strong>{label}</strong>
      </div>
      <button className="switch" type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} />
    </div>
  );
}

function CardPreview({
  storyRef,
  theme,
  photoUrl,
  photoTransform,
  artistName,
  topTitle,
  topFanPercent,
  globalFanNumber,
  isTied,
  showSpotifyBranding,
  rankLabel,
  serialNumber,
  footerText,
  tilted,
  glitterIntensity,
  onPhotoPointerDown,
  onPhotoPointerMove,
  onPhotoPointerUp,
  onPhotoPointerLeave,
}: {
  storyRef: React.RefObject<HTMLDivElement | null>;
  theme: Theme;
  photoUrl: string | null;
  photoTransform: PhotoTransform;
  artistName: string;
  topTitle: string;
  topFanPercent: string;
  globalFanNumber: string;
  isTied: boolean;
  showSpotifyBranding: boolean;
  rankLabel: string;
  serialNumber: string;
  footerText: string;
  tilted: boolean;
  glitterIntensity: number;
  onPhotoPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPhotoPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPhotoPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onPhotoPointerLeave: (event: PointerEvent<HTMLDivElement>) => void;
}) {
  const characterCount = Math.max(artistName.trim().length, 1);
  const nameFontSize = characterCount <= 6 ? 122 : characterCount <= 10 ? 96 : characterCount <= 15 ? 74 : 58;
  const photoStyle = {
    "--portrait-x": `${photoTransform.x}%`,
    "--portrait-y": `${photoTransform.y}%`,
    "--portrait-zoom": photoTransform.zoom,
    "--portrait-rotation": `${photoTransform.rotation}deg`,
    "--portrait-gray": `${photoTransform.grayscale}%`,
  } as CSSProperties;
  const cardStyle = { "--glitter": glitterIntensity / 100 } as CSSProperties;
  const displayedFooterText = footerText || (showSpotifyBranding ? "SPOTIFY.COM/WRAPPED" : "IWRAP.THEJOHNCALEB.COM");

  return (
    <div className="story-canvas" ref={storyRef}>
      <div className="story-grain" />
      <div className="story-topline">{topTitle || "TITLE"}</div>
      <article className={`collector-card ${theme} ${tilted ? "" : "is-straight"}`} style={cardStyle}>
        <GlitterDust />
        <div className="sidebar-seam" />
        <div className="portrait-frame" style={photoStyle} onPointerDown={onPhotoPointerDown} onPointerMove={onPhotoPointerMove} onPointerUp={onPhotoPointerUp} onPointerLeave={onPhotoPointerLeave}>
          {photoUrl ? <img src={photoUrl} alt="" crossOrigin="anonymous" draggable={false} /> : <DefaultPortrait />}
        </div>
        <div className="ribbon-content">
          <div className="ribbon-brand">
            {showSpotifyBranding ? <SpotifyRibbonMark className="ribbon-spotify-mark" /> : <SoundwaveMark className="ribbon-spotify-mark" />}
          </div>
          <div className="ribbon-brand-text">
            <span className="ribbon-year">2026</span>
            <span className="ribbon-wrapped">WRAPPED</span>
          </div>
          <div className="ribbon-rank">{rankLabel || "1ST TOP ARTIST"}</div>
          <div className="ribbon-divider" />
          <div className="ribbon-serial">{serialNumber || "001"}</div>
        </div>
        <div className="card-name" style={{ "--name-size": `${nameFontSize}px` } as CSSProperties}>{artistName || "NAME"}</div>
        <div className="card-rule" />
        <div className="stats-row">
          <div>
            <div className="stat-label">TOP FAN %</div>
            <div className="stat-value">{topFanPercent || "0%"}</div>
          </div>
          <div>
            <div className="stat-label">GLOBAL FAN #</div>
            <div className="stat-value">{globalFanNumber || "0"}</div>
            {isTied && <span className="tied-badge">TIED</span>}
          </div>
        </div>
      </article>
      <footer className="story-footer">
        {showSpotifyBranding ? <SpotifyMark className="footer-mark" /> : <SoundwaveMark className="footer-mark" />}
        <span className="footer-url">{displayedFooterText}</span>
      </footer>
    </div>
  );
}

async function compositeUploadedPhoto(blob: Blob, story: HTMLDivElement): Promise<Blob> {
  const frame = story.querySelector<HTMLElement>(".portrait-frame");
  const image = frame?.querySelector("img");
  if (!frame || !image) return blob;

  const outputImage = new Image();
  const outputUrl = URL.createObjectURL(blob);
  try {
    await new Promise<void>((resolve, reject) => {
      outputImage.onload = () => resolve();
      outputImage.onerror = () => reject(new Error("The rendered story could not be decoded."));
      outputImage.src = outputUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas rendering is unavailable.");
    context.drawImage(outputImage, 0, 0);

    const storyBounds = story.getBoundingClientRect();
    const frameBounds = frame.getBoundingClientRect();
    const scale = storyBounds.width / story.offsetWidth;
    const imageSize = image.clientWidth;
    if (!scale || !imageSize || !image.naturalWidth || !image.naturalHeight) {
      throw new Error("The uploaded photo could not be positioned in the export.");
    }

    const centerX = (frameBounds.left + frameBounds.width / 2 - storyBounds.left) / scale;
    const centerY = (frameBounds.top + frameBounds.height / 2 - storyBounds.top) / scale;
    const sourceSize = Math.min(image.naturalWidth, image.naturalHeight);
    const sourceX = (image.naturalWidth - sourceSize) / 2;
    const sourceY = (image.naturalHeight - sourceSize) / 2;
    const frameStyle = getComputedStyle(frame);
    const card = frame.closest<HTMLElement>(".collector-card");
    const cardRotation = Number.parseFloat(card ? getComputedStyle(card).getPropertyValue("--card-tilt") : "0") || 0;
    const offsetX = (Number.parseFloat(frameStyle.getPropertyValue("--portrait-x")) / 100) * imageSize || 0;
    const offsetY = (Number.parseFloat(frameStyle.getPropertyValue("--portrait-y")) / 100) * imageSize || 0;

    context.save();
    context.translate(centerX, centerY);
    context.rotate((cardRotation * Math.PI) / 180);
    context.beginPath();
    context.arc(0, 0, frame.clientWidth / 2, 0, Math.PI * 2);
    context.clip();
    context.translate(offsetX, offsetY);
    context.filter = getComputedStyle(image).filter;
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceSize,
      sourceSize,
      -imageSize / 2,
      -imageSize / 2,
      imageSize,
      imageSize,
    );
    context.restore();

    const compositedBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!compositedBlob || compositedBlob.size === 0) {
      throw new Error("The uploaded photo could not be added to the exported image.");
    }
    return compositedBlob;
  } finally {
    URL.revokeObjectURL(outputUrl);
  }
}

export default function Home() {
  const storyRef = useRef<HTMLDivElement>(null);
  const exportStoryRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragStart = useRef<{ x: number; y: number; photoX: number; photoY: number } | null>(null);
  const photoLoadId = useRef(0);
  const [scale, setScale] = useState(0.34);
  const [theme, setTheme] = useState<Theme>("aurora");
  const [photo, setPhoto] = useState<PhotoState>({ src: null, name: null });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [name, setName] = useState("NAME");
  const [topFan, setTopFan] = useState("0%");
  const [globalRank, setGlobalRank] = useState("0");
  const [tied, setTied] = useState(false);
  const [branded, setBranded] = useState(true);
  const [heading, setHeading] = useState("My Top Artist");
  const [ribbonRank, setRibbonRank] = useState("1ST TOP ARTIST");
  const [serial, setSerial] = useState("001");
  const [footerUrl, setFooterUrl] = useState("");
  const [tilt, setTilt] = useState(true);
  const [glitterIntensity, setGlitterIntensity] = useState(48);
  const [isDragging, setIsDragging] = useState(false);
  const [isPhotoLoading, setIsPhotoLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [toast, setToast] = useState("");

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const updateScale = (width = frame.clientWidth, height = frame.clientHeight) => {
      setScale(Math.min(width / 1080, height / 1920));
    };
    const resize = new ResizeObserver(([entry]) => {
      updateScale(entry.contentRect.width, entry.contentRect.height);
    });
    updateScale();
    resize.observe(frame);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadPhoto = useCallback(async (file?: File) => {
    setPhotoError("");
    if (!file) return;
    const loadId = ++photoLoadId.current;
    const extension = file.name.split(".").pop()?.toLowerCase();
    const isHeic = file.type === "image/heic" || file.type === "image/heif" || extension === "heic" || extension === "heif";
    if (!file.type.startsWith("image/") && !isHeic) {
      setPhotoError("Choose a JPG, PNG, WebP or HEIC image.");
      setIsPhotoLoading(false);
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setPhotoError("That image is over 25 MB. Choose a smaller file.");
      setIsPhotoLoading(false);
      return;
    }

    setIsPhotoLoading(true);
    try {
      let imageFile = file;
      if (isHeic) {
        const heic2any = (await import("heic2any")).default;
        const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.94 });
        imageFile = Array.isArray(converted)
          ? new File([converted[0]], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" })
          : new File([converted], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" });
      }
      const sourceDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("The selected photo could not be read."));
        };
        reader.onerror = () => reject(reader.error ?? new Error("The selected photo could not be read."));
        reader.readAsDataURL(imageFile);
      });
      if (loadId !== photoLoadId.current) return;

      const probe = new Image();
      await new Promise<void>((resolve, reject) => {
        probe.onload = () => resolve();
        probe.onerror = () => reject(new Error("This image could not be opened."));
        probe.src = sourceDataUrl;
      });
      if (loadId !== photoLoadId.current) return;

      const maxDimension = 1200;
      const scale = Math.min(1, maxDimension / Math.max(probe.naturalWidth, probe.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(probe.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(probe.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas rendering is unavailable.");
      context.fillStyle = "#1c1c22";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(probe, 0, 0, canvas.width, canvas.height);
      const exportSrc = canvas.toDataURL("image/jpeg", 0.92);
      if (!exportSrc.startsWith("data:image/jpeg")) throw new Error("The photo could not be encoded for export.");
      setPhoto({ src: exportSrc, name: file.name });
      setPosition({ x: 0, y: 0 });
    } catch (error) {
      if (loadId !== photoLoadId.current) return;
      console.error("Could not prepare the selected photo.", error);
      setPhotoError(isHeic ? "This HEIC image could not be converted on this device." : "This image could not be prepared. Try another file.");
    } finally {
      if (loadId === photoLoadId.current) setIsPhotoLoading(false);
    }
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    void loadPhoto(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void loadPhoto(event.dataTransfer.files[0]);
  };

  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!photo.src) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { x: event.clientX, y: event.clientY, photoX: position.x, photoY: position.y };
  };

  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const changeX = ((event.clientX - dragStart.current.x) / bounds.width) * 100;
    const changeY = ((event.clientY - dragStart.current.y) / bounds.height) * 100;
    setPosition({
      x: Math.max(-40, Math.min(40, dragStart.current.photoX + changeX)),
      y: Math.max(-40, Math.min(40, dragStart.current.photoY + changeY)),
    });
  };

  const pointerUp = (event: PointerEvent<HTMLDivElement>) => {
    dragStart.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const pointerLeave = () => {
    dragStart.current = null;
  };

  const cardProps = {
    topTitle: heading,
    artistName: name,
    topFanPercent: topFan,
    globalFanNumber: globalRank,
    isTied: tied,
    rankLabel: ribbonRank,
    serialNumber: serial,
    footerText: footerUrl,
    showSpotifyBranding: branded,
    theme,
    tilted: tilt,
    glitterIntensity,
    photoUrl: photo.src,
    photoTransform: {
      zoom: 1,
      x: position.x,
      y: position.y,
      rotation: 0,
      grayscale: 0,
    },
  };
  const photoPointerProps = {
    onPhotoPointerDown: pointerDown,
    onPhotoPointerMove: pointerMove,
    onPhotoPointerUp: pointerUp,
    onPhotoPointerLeave: pointerLeave,
  };

  const makePng = useCallback(async () => {
    if (!exportStoryRef.current) throw new Error("The story export is not ready.");
    if ("fonts" in document) await document.fonts.ready;
    await Promise.all(
      Array.from(exportStoryRef.current.querySelectorAll("img")).map(async (image) => {
        await image.decode();
        if (!image.naturalWidth || !image.naturalHeight) {
          throw new Error("An image in the story could not be decoded for export.");
        }
      }),
    );
    const options = {
      cacheBust: false,
      pixelRatio: 1,
      width: 1080,
      height: 1920,
      backgroundColor: "#0C0C10",
      skipAutoScale: true,
    };
    let blob: Blob | null = null;
    try {
      blob = await toBlob(exportStoryRef.current, options);
    } catch (error) {
      console.warn("PNG Blob export failed; retrying through a PNG data URL.", error);
    }
    if (!blob || blob.size === 0) {
      const dataUrl = await toPng(exportStoryRef.current, options);
      const response = await fetch(dataUrl);
      if (!response.ok) throw new Error(`Could not read the rendered PNG (${response.status}).`);
      blob = await response.blob();
    }
    if (!blob || blob.size === 0) throw new Error("The story image could not be rendered.");
    return compositeUploadedPhoto(blob, exportStoryRef.current);
  }, []);

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const downloadPng = async () => {
    setIsExporting(true);
    try {
      const blob = await makePng();
      downloadBlob(blob, "2026-wrapped-card.png");
      setToast("Your story is ready to save.");
    } catch (error) {
      console.error("Could not export the story image.", error);
      setToast("The story could not be exported. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const sharePng = async () => {
    setIsExporting(true);
    let blob: Blob | null = null;
    try {
      blob = await makePng();
      const file = new File([blob], "2026-wrapped-card.png", { type: "image/png" });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ files: [file], title: "My iWrap story" });
      } else {
        downloadBlob(file, file.name);
        setToast("Image sharing is not available here, so your PNG was downloaded.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Could not share the story image.", error);
      if (blob) {
        downloadBlob(blob, "2026-wrapped-card.png");
        setToast("The share sheet could not open, so your PNG was downloaded.");
      } else {
        setToast("The story could not be shared or downloaded. Please try again.");
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="studio-shell">
      <div className="hero-watermark chroma-display" aria-hidden="true">26</div>
      <header className="topbar">
        <span className="brand-word chroma-display">iWrap</span>
      </header>

      <div className="page-title-wrap">
        <h1 className="page-title">Make anyone your <span>#1</span> Top Artist this Wrapped season</h1>
      </div>

      <main className="main-layout">
        <div className="editor-column">
          <section className="editor-panel" aria-label="Customize your story">
            <div className="editor-body">
              <div className="control-section photo-section">
                <h3 className="section-title"><ImagePlus size={14} /> Photo</h3>
                <label
                  className={`upload-target ${isDragging ? "dragging" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-busy={isPhotoLoading}
                  onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onKeyDown={(event) => {
                    if ((event.key === "Enter" || event.key === " ") && fileInputRef.current) {
                      event.preventDefault();
                      fileInputRef.current.click();
                    }
                  }}
                >
                  <span className="upload-icon">{isPhotoLoading ? <LoaderCircle className="upload-spinner" size={17} /> : <ImagePlus size={17} />}</span>
                  <span className="upload-copy">
                    <strong>{isPhotoLoading ? "Preparing photo…" : photo.name || "Drop a photo or browse"}</strong>
                    <span>JPG, PNG, WebP or HEIC · up to 25 MB</span>
                  </span>
                  <Upload size={15} className="upload-action-icon" />
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" hidden onChange={handleFileChange} />
                </label>
                {photoError && <p className="upload-error" role="alert">{photoError}</p>}
                <p className="upload-tip">Drag photo in preview to reposition.</p>
              </div>

              <div className="control-section details-section">
                <h3 className="section-title"><UserRound size={14} /> Details</h3>
                <TextField label="Artist / person name" value={name} onChange={setName} placeholder="NAME" maxLength={24} />
                <div className="inline-fields field stats-fields">
                  <TextField label="Top fan %" value={topFan} onChange={setTopFan} placeholder="0.1%" maxLength={12} />
                  <TextField label="Global fan #" value={globalRank} onChange={setGlobalRank} placeholder="1,000" maxLength={14} />
                </div>
                <Toggle label="Tied badge" checked={tied} onChange={() => setTied((current) => !current)} />
              </div>

              <div className="control-section style-section">
                <h3 className="section-title"><Palette size={14} /> Style</h3>
                <div className="preset-grid">
                  <button type="button" aria-pressed={theme === "aurora"} className={`preset-button ${theme === "aurora" ? "active" : ""}`} onClick={() => setTheme("aurora")}><span>Aurora</span></button>
                  <button type="button" aria-pressed={theme === "obsidian"} className={`preset-button obsidian-preset ${theme === "obsidian" ? "active" : ""}`} onClick={() => setTheme("obsidian")}><span>Obsidian</span></button>
                </div>
                <div className="style-toggle"><Toggle label="Tilt" checked={tilt} onChange={() => setTilt((current) => !current)} /></div>
                <RangeControl label="Glitter dust" min={0} max={100} value={glitterIntensity} display={`${glitterIntensity}%`} onChange={setGlitterIntensity} />
              </div>

              <div className="control-section branding-section">
                <h3 className="section-title"><Sparkles size={14} /> Brand</h3>
                <Toggle label="Spotify branding" checked={branded} onChange={() => setBranded((current) => {
                  const next = !current;
                  if (!footerUrl || footerUrl === "SPOTIFY.COM/WRAPPED" || footerUrl === "IWRAP.THEJOHNCALEB.COM") setFooterUrl(next ? "SPOTIFY.COM/WRAPPED" : "IWRAP.THEJOHNCALEB.COM");
                  return next;
                })} />
                <div className="inline-fields field">
                  <TextField label="Story heading" value={heading} onChange={setHeading} placeholder="My Top Artist" maxLength={32} />
                  <TextField label="Ribbon rank" value={ribbonRank} onChange={setRibbonRank} placeholder="1ST TOP ARTIST" maxLength={24} />
                  <TextField label="Serial number" value={serial} onChange={setSerial} placeholder="001" maxLength={12} />
                  <TextField label="Footer URL" value={footerUrl || (branded ? "SPOTIFY.COM/WRAPPED" : "IWRAP.THEJOHNCALEB.COM")} onChange={setFooterUrl} placeholder="YOUR URL" maxLength={34} />
                </div>
              </div>
            </div>
            <div className="download-dock">
              <button className="download-button" type="button" onClick={downloadPng} disabled={isExporting || isPhotoLoading}>
                {isExporting ? <Sparkles size={15} /> : <Download size={15} />}
                {isExporting ? "Exporting…" : "Download PNG"}
              </button>
              <button className="share-button" type="button" aria-label="Share your story" onClick={sharePng} disabled={isExporting || isPhotoLoading}><Share2 size={16} /></button>
            </div>
            <div className="privacy-note"><LockKeyhole size={11} /> Photo stays on device</div>
          </section>
        </div>

        <section className="preview-column" aria-label="Story preview">
          <div className="preview-frame" ref={frameRef}>
            <div
              className="preview-scale-shell"
              style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
            >
              <CardPreview storyRef={storyRef} {...cardProps} {...photoPointerProps} />
            </div>
          </div>
        </section>
      </main>
      <footer className="site-credit">
        <span><a href="https://thejohncaleb.com" target="_blank" rel="noreferrer">John Caleb</a></span>
        <span aria-hidden="true">·</span>
        <span><a href="https://iwrap.thejohncaleb.com" target="_blank" rel="noreferrer">iwrap.thejohncaleb.com</a></span>
        <span aria-hidden="true">·</span>
        <span><a href="https://github.com/arewageek/git-recap" target="_blank" rel="noreferrer">Git Recap Chroma</a> palette</span>
        <span aria-hidden="true">·</span>
        <span><a className="github-star-link" href="https://github.com/THEJOHNCALEB/iWrapped" target="_blank" rel="noreferrer"><Github size={12} /> Star on GitHub</a></span>
      </footer>
      <div className="export-mirror" aria-hidden="true">
        <CardPreview
          storyRef={exportStoryRef}
          {...cardProps}
          {...photoPointerProps}
        />
      </div>
      {toast && <div className="toast" role="status">{toast.includes("could not") ? <CircleAlert size={14} /> : <Check size={14} />}{toast}</div>}
    </div>
  );
}
