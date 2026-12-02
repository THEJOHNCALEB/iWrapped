"use client";

import {
  Check,
  CircleAlert,
  Download,
  ImagePlus,
  LockKeyhole,
  Palette,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Upload,
  UserRound,
} from "lucide-react";
import { toPng } from "html-to-image";
import { ChangeEvent, CSSProperties, DragEvent, PointerEvent, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

type Theme = "aurora" | "obsidian";
type EditorTab = "photo" | "details" | "style";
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

const stars = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 47 + 13) % 100}%`,
  top: `${(index * 71 + 19) % 100}%`,
  delay: `${(index % 9) * -0.65}s`,
}));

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
          <stop stopColor="#292A32" />
          <stop offset="1" stopColor="#1C1C22" />
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill={`url(#${gradientId})`} />
      <circle cx="150" cy="112" r="46" fill="#777985" />
      <path d="M60 282c7-62 41-96 90-96s83 34 90 96H60Z" fill="#777985" />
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
        <span className="range-value">{display}</span>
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
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="toggle-row">
      <div className="toggle-copy">
        <strong>{label}</strong>
        {description && <span>{description}</span>}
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
  const instanceId = useId().replace(/:/g, "");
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
  const ribbonGradientId = `ribbon-gradient-${instanceId}-${theme}`;
  const displayedFooterText = footerText || (showSpotifyBranding ? "SPOTIFY.COM/WRAPPED" : "WRAP.THEJOHNCALEB.COM");

  return (
    <div className="story-canvas" ref={storyRef}>
      <div className="story-grain" />
      <div className="story-topline">{topTitle || "TITLE"}</div>
      <article className={`collector-card ${theme} ${tilted ? "" : "is-straight"}`} style={cardStyle}>
        <GlitterDust />
        <svg className="ribbon" viewBox="0 0 890 1295" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            {theme === "aurora" ? (
              <linearGradient id={ribbonGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D9F3F4" />
                <stop offset="52%" stopColor="#9EA6F0" />
                <stop offset="100%" stopColor="#D7EBB8" />
              </linearGradient>
            ) : (
              <linearGradient id={ribbonGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F7CE68" />
                <stop offset="52%" stopColor="#92C5F2" />
                <stop offset="100%" stopColor="#7FD858" />
              </linearGradient>
            )}
          </defs>
          <path d="M742 0H890V1295H772V585C772 554 742 548 742 515V0Z" fill={`url(#${ribbonGradientId})`} />
        </svg>
        <div className="portrait-frame" style={photoStyle} onPointerDown={onPhotoPointerDown} onPointerMove={onPhotoPointerMove} onPointerUp={onPhotoPointerUp} onPointerLeave={onPhotoPointerLeave}>
          {photoUrl ? <img src={photoUrl} alt="Uploaded artist photo" draggable={false} /> : <DefaultPortrait />}
        </div>
        <div className="ribbon-content">
          <div className="ribbon-brand">
            {showSpotifyBranding ? <SpotifyMark className="ribbon-spotify-mark" /> : <SoundwaveMark className="ribbon-spotify-mark" />}
            <span className="ribbon-brand-text">2026WRAPPED</span>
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
            <div className="stat-value">{topFanPercent || "0.1%"}</div>
          </div>
          <div>
            <div className="stat-label">GLOBAL FAN #</div>
            <div className="stat-value">{globalFanNumber || "1,000"}</div>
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

export default function Home() {
  const storyRef = useRef<HTMLDivElement>(null);
  const exportStoryRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragStart = useRef<{ x: number; y: number; photoX: number; photoY: number } | null>(null);
  const objectUrl = useRef<string | null>(null);
  const [scale, setScale] = useState(0.34);
  const [tab, setTab] = useState<EditorTab>("photo");
  const [theme, setTheme] = useState<Theme>("obsidian");
  const [photo, setPhoto] = useState<PhotoState>({ src: null, name: null });
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [grayscale, setGrayscale] = useState(0);
  const [name, setName] = useState("NAME");
  const [topFan, setTopFan] = useState("0.1%");
  const [globalRank, setGlobalRank] = useState("1,000");
  const [tied, setTied] = useState(false);
  const [branded, setBranded] = useState(true);
  const [heading, setHeading] = useState("My Top Artist");
  const [ribbonRank, setRibbonRank] = useState("1ST TOP ARTIST");
  const [serial, setSerial] = useState("001");
  const [footerUrl, setFooterUrl] = useState("");
  const [tilt, setTilt] = useState(true);
  const [glitterIntensity, setGlitterIntensity] = useState(75);
  const [isDragging, setIsDragging] = useState(false);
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
    return () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadPhoto = useCallback(async (file?: File) => {
    setPhotoError("");
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    const isHeic = file.type === "image/heic" || file.type === "image/heif" || extension === "heic" || extension === "heif";
    if (!file.type.startsWith("image/") && !isHeic) {
      setPhotoError("Choose a JPG, PNG, WebP or HEIC image.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setPhotoError("That image is over 25 MB. Choose a smaller file.");
      return;
    }

    try {
      let imageFile = file;
      if (isHeic) {
        const heic2any = (await import("heic2any")).default;
        const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.94 });
        imageFile = Array.isArray(converted)
          ? new File([converted[0]], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" })
          : new File([converted], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" });
      }
      const source = URL.createObjectURL(imageFile);
      const probe = new Image();
      probe.onload = () => {
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = source;
        setPhoto({ src: source, name: file.name });
        setPosition({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
      };
      probe.onerror = () => {
        URL.revokeObjectURL(source);
        setPhotoError("This image could not be opened. Try another file.");
      };
      probe.src = source;
    } catch (error) {
      console.error("Could not decode the selected photo.", error);
      setPhotoError(isHeic ? "This HEIC image could not be converted on this device." : "This image could not be opened. Try another file.");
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
      zoom,
      x: position.x,
      y: position.y,
      rotation,
      grayscale,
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
    return toPng(exportStoryRef.current, {
      cacheBust: true,
      pixelRatio: 1,
      width: 1080,
      height: 1920,
      backgroundColor: "#0C0C10",
      skipAutoScale: true,
    });
  }, []);

  const downloadPng = async () => {
    setIsExporting(true);
    try {
      const dataUrl = await makePng();
      const link = document.createElement("a");
      link.download = "2026-wrapped-card.png";
      link.href = dataUrl;
      link.click();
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
    try {
      const dataUrl = await makePng();
      const response = await fetch(dataUrl);
      const file = new File([await response.blob()], "2026-wrapped-card.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: "My iWrapped story", text: "My top artist in 2026." });
      } else {
        const link = document.createElement("a");
        link.download = file.name;
        link.href = dataUrl;
        link.click();
        setToast("Image sharing is not available here, so your PNG was downloaded.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Could not share the story image.", error);
      setToast("The story could not be shared. Try downloading the PNG instead.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="studio-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-glyph"><Sparkles size={16} strokeWidth={1.7} /></span>
          <span className="brand-word chroma-display">iWrapped</span>
        </div>
        <span className="edition-mark">YOUR YEAR, IN FULL COLOR</span>
      </header>

      <main className="main-layout">
        <section className="preview-column" aria-label="Live story preview">
          <div className="preview-heading">
            <div>
              <h1>Your 2026 story</h1>
              <p>Make it yours, then share it with the world.</p>
            </div>
            <span className="live-indicator">Live preview</span>
          </div>
          <div className="preview-frame" ref={frameRef}>
            <div
              className="preview-scale-shell"
              style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
            >
              <CardPreview storyRef={storyRef} {...cardProps} {...photoPointerProps} />
            </div>
          </div>
        </section>

        <section className="editor-panel" aria-label="Customize your story">
          <div className="editor-header">
            <div className="editor-heading-row">
              <h2>Make it yours</h2>
              <span>Changes save as you go</span>
            </div>
            <p>Your story, your taste. Tune every little detail.</p>
          </div>
          <div className="editor-tabs" role="tablist" aria-label="Editor sections">
            <button type="button" role="tab" aria-selected={tab === "photo"} className={`editor-tab ${tab === "photo" ? "active" : ""}`} onClick={() => setTab("photo")}><UserRound size={13} /> Photo</button>
            <button type="button" role="tab" aria-selected={tab === "details"} className={`editor-tab ${tab === "details" ? "active" : ""}`} onClick={() => setTab("details")}><SlidersHorizontal size={13} /> Details</button>
            <button type="button" role="tab" aria-selected={tab === "style"} className={`editor-tab ${tab === "style" ? "active" : ""}`} onClick={() => setTab("style")}><Palette size={13} /> Style</button>
          </div>
          <div className="editor-body" role="tabpanel">
            {tab === "photo" && (
              <>
                <div className="control-section">
                  <h3 className="section-title">Portrait</h3>
                  <label
                    className={`upload-target ${isDragging ? "dragging" : ""}`}
                    role="button"
                    tabIndex={0}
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
                    <span className="upload-icon"><ImagePlus size={17} /></span>
                    <span className="upload-copy">
                      <strong>{photo.name || "Drop a photo or browse"}</strong>
                      <span>JPG, PNG, WebP or HEIC · up to 25 MB</span>
                    </span>
                    <Upload size={15} color="#9393a1" />
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" hidden onChange={handleFileChange} />
                  </label>
                  {photoError && <p className="upload-error" role="alert">{photoError}</p>}
                  <p style={{ margin: "9px 0 0", color: "#858490", fontSize: 9 }}>Drag the portrait in the preview to reposition it.</p>
                </div>
                <div className="control-section">
                  <h3 className="section-title">Framing</h3>
                  <RangeControl label="Zoom" min={1} max={3} step={0.05} value={zoom} display={`${zoom.toFixed(2)}×`} onChange={setZoom} />
                  <RangeControl label="Horizontal position" min={-40} max={40} value={position.x} display={`${Math.round(position.x)}%`} onChange={(x) => setPosition((previous) => ({ ...previous, x }))} />
                  <RangeControl label="Vertical position" min={-40} max={40} value={position.y} display={`${Math.round(position.y)}%`} onChange={(y) => setPosition((previous) => ({ ...previous, y }))} />
                  <RangeControl label="Rotate" min={-180} max={180} value={rotation} display={`${rotation}°`} onChange={setRotation} />
                  <RangeControl label="Grayscale" min={0} max={100} value={grayscale} display={`${grayscale}%`} onChange={setGrayscale} />
                </div>
              </>
            )}

            {tab === "details" && (
              <>
                <div className="control-section">
                  <h3 className="section-title">Your artist</h3>
                  <TextField label="Artist / person name" value={name} onChange={setName} placeholder="NAME" maxLength={24} />
                </div>
                <div className="control-section">
                  <h3 className="section-title">Your stats</h3>
                  <TextField label="Top fan %" value={topFan} onChange={setTopFan} placeholder="0.01%" maxLength={12} />
                  <div className="chip-row">
                    {["0.001%", "0.1%", "0.5%", "1%", "3%"].map((item) => <button key={item} type="button" className={`chip ${topFan === item ? "selected" : ""}`} onClick={() => setTopFan(item)}>{item}</button>)}
                  </div>
                  <div className="field" style={{ marginTop: 16 }}>
                    <TextField label="Global fan #" value={globalRank} onChange={setGlobalRank} placeholder="1,000" maxLength={14} />
                    <div className="chip-row">
                      {["1", "12", "1,000", "598,884"].map((item) => <button key={item} type="button" className={`chip ${globalRank === item ? "selected" : ""}`} onClick={() => setGlobalRank(item)}>{item}</button>)}
                    </div>
                  </div>
                  <div style={{ marginTop: 13 }}><Toggle label="Show tied badge" description="Add a small pill below your global rank." checked={tied} onChange={() => setTied((current) => !current)} /></div>
                </div>
              </>
            )}

            {tab === "style" && (
              <>
                <div className="control-section">
                  <h3 className="section-title">Card finish</h3>
                  <div className="preset-grid">
                    <button type="button" aria-pressed={theme === "aurora"} className={`preset-button ${theme === "aurora" ? "active" : ""}`} onClick={() => setTheme("aurora")}><span>Chroma blue</span><small>Electric blue and soft white</small></button>
                    <button type="button" aria-pressed={theme === "obsidian"} className={`preset-button obsidian-preset ${theme === "obsidian" ? "active" : ""}`} onClick={() => setTheme("obsidian")}><span>Midnight</span><small>Deep ink with blue edges</small></button>
                  </div>
                  <div style={{ marginTop: 12 }}><Toggle label="Tilted collector card" description="Set the card at a slight angle." checked={tilt} onChange={() => setTilt((current) => !current)} /></div>
                  <RangeControl label="Glitter dust" min={0} max={100} value={glitterIntensity} display={`${glitterIntensity}%`} onChange={setGlitterIntensity} />
                </div>
                <div className="control-section">
                  <h3 className="section-title">Branding & labels</h3>
                  <Toggle label="Spotify branding" description="Use the Spotify mark and wrapped footer." checked={branded} onChange={() => setBranded((current) => {
                    const next = !current;
                    if (!footerUrl || footerUrl === "SPOTIFY.COM/WRAPPED" || footerUrl === "WRAP.THEJOHNCALEB.COM") setFooterUrl(next ? "SPOTIFY.COM/WRAPPED" : "WRAP.THEJOHNCALEB.COM");
                    return next;
                  })} />
                  <div className="field"><TextField label="Story heading" value={heading} onChange={setHeading} placeholder="My Top Artist" maxLength={32} /></div>
                  <div className="field"><TextField label="Ribbon rank" value={ribbonRank} onChange={setRibbonRank} placeholder="1ST TOP ARTIST" maxLength={24} /></div>
                  <div className="inline-fields field">
                    <TextField label="Serial number" value={serial} onChange={setSerial} placeholder="001" maxLength={12} />
                    <TextField label="Footer URL" value={footerUrl || (branded ? "SPOTIFY.COM/WRAPPED" : "WRAP.THEJOHNCALEB.COM")} onChange={setFooterUrl} placeholder="YOUR URL" maxLength={34} />
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="download-dock">
            <button className="download-button" type="button" onClick={downloadPng} disabled={isExporting}>
              {isExporting ? <Sparkles size={15} /> : <Download size={15} />}
              {isExporting ? "Preparing your story…" : "Download PNG"}
            </button>
            <button className="share-button" type="button" aria-label="Share your story" onClick={sharePng} disabled={isExporting}><Share2 size={16} /></button>
          </div>
          <div className="privacy-note"><LockKeyhole size={11} /> Your photo stays on this device</div>
        </section>

      </main>
      <footer className="site-credit">
        <span>Made by <a href="https://wrap.thejohncaleb.com" target="_blank" rel="noreferrer">John Caleb</a></span>
        <span aria-hidden="true">·</span>
        <span><a href="https://wrap.thejohncaleb.com" target="_blank" rel="noreferrer">wrap.thejohncaleb.com</a></span>
        <span aria-hidden="true">·</span>
        <span>Palette inspired by <a href="https://github.com/arewageek/git-recap" target="_blank" rel="noreferrer">Chroma from Git Recap</a></span>
      </footer>
      <div className="export-mirror" aria-hidden="true">
        <CardPreview storyRef={exportStoryRef} {...cardProps} {...photoPointerProps} />
      </div>
      {toast && <div className="toast" role="status">{toast.includes("could not") ? <CircleAlert size={14} /> : <Check size={14} />}{toast}</div>}
    </div>
  );
}
