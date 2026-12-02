"use client";

import {
  Check,
  CircleAlert,
  Download,
  AudioLines,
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
import { ChangeEvent, CSSProperties, DragEvent, PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

type Theme = "aurora" | "obsidian";
type EditorTab = "photo" | "details" | "style";
type PhotoState = {
  src: string | null;
  name: string | null;
};

const glitter = Array.from({ length: 76 }, (_, index) => {
  const x = 4 + ((index * 37 + 17) % 54);
  const y = 8 + ((index * 61 + 23) % 87);
  const radius = index % 8 === 0 ? 1.6 : index % 3 === 0 ? 1 : 0.65;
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

function DefaultPortrait() {
  return (
    <svg className="default-portrait" viewBox="0 0 300 300" role="img" aria-label="Illustrated portrait placeholder">
      <defs>
        <linearGradient id="portraitBg" x1="25" y1="8" x2="263" y2="294" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F4D48A" />
          <stop offset=".48" stopColor="#9F9EE2" />
          <stop offset="1" stopColor="#5E568C" />
        </linearGradient>
        <linearGradient id="portraitCoat" x1="82" y1="180" x2="231" y2="326" gradientUnits="userSpaceOnUse">
          <stop stopColor="#29263D" />
          <stop offset="1" stopColor="#12121B" />
        </linearGradient>
        <linearGradient id="portraitSkin" x1="120" y1="78" x2="194" y2="202" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E9B697" />
          <stop offset="1" stopColor="#BD806E" />
        </linearGradient>
        <filter id="portraitBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
      </defs>
      <rect width="300" height="300" fill="url(#portraitBg)" />
      <circle cx="64" cy="75" r="50" fill="#F9DDA0" fillOpacity=".42" filter="url(#portraitBlur)" />
      <circle cx="255" cy="205" r="68" fill="#7B75CB" fillOpacity=".56" filter="url(#portraitBlur)" />
      <path d="M68 304c5-58 35-93 82-102 49-9 95 18 115 102H68Z" fill="url(#portraitCoat)" />
      <path d="M111 196c13-23 23-38 26-61h48c1 24 11 44 26 60-19 25-77 31-100 1Z" fill="url(#portraitSkin)" />
      <path d="M97 125c0-53 20-84 61-84 45 0 65 34 61 88-4 49-29 82-63 81-33-1-59-35-59-85Z" fill="url(#portraitSkin)" />
      <path d="M96 128c-10-47 4-99 54-108 43-8 78 19 83 64-16-3-31-16-43-28-15 28-51 41-89 42l-5 30Z" fill="#22202D" />
      <path d="M110 119c8-5 17-5 25-1M171 117c9-4 19-4 27 1" stroke="#422F33" strokeWidth="4" strokeLinecap="round" />
      <path d="M129 144c4 2 8 2 12 0M176 144c4 2 8 2 12 0" stroke="#3B2A31" strokeWidth="4" strokeLinecap="round" />
      <path d="M149 147c-2 11-5 21-4 27 4 3 10 3 14 0" stroke="#A6665E" strokeWidth="3" strokeLinecap="round" />
      <path d="M138 171c8 7 20 7 29-1" stroke="#873F4A" strokeWidth="4" strokeLinecap="round" />
      <path d="M83 300c8-48 38-79 66-88 30 18 58 16 81-1 29 13 48 43 55 89H83Z" fill="url(#portraitCoat)" />
      <path d="m132 218 18 27 21-28 17 83h-75l19-82Z" fill="#ECE9F1" />
      <path d="m131 218 19 27-16 20-22-37 19-10ZM171 217l-21 28 17 20 22-38-18-10Z" fill="#7A70AF" />
    </svg>
  );
}

function GlitterDust() {
  return (
    <svg className="glitter-layer" viewBox="0 0 432 653" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="dustFade" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity=".12" />
        </linearGradient>
      </defs>
      {glitter.map(({ x, y, radius, opacity }, index) => {
        const px = (x / 100) * 432;
        const py = (y / 100) * 653;
        return (
          <g key={index} opacity={opacity}>
            <circle cx={px} cy={py} r={radius} fill="url(#dustFade)" />
            {index % 9 === 0 && (
              <path d={`M${px - 3.5} ${py}h7M${px} ${py - 3.5}v7`} stroke="#fff" strokeWidth=".65" strokeLinecap="round" opacity=".8" />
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
  photo,
  name,
  topFan,
  globalRank,
  tied,
  branded,
  heading,
  ribbonRank,
  serial,
  footerUrl,
  tilt,
  glitterIntensity,
  zoom,
  position,
  rotation,
  grayscale,
  onPhotoPointerDown,
  onPhotoPointerMove,
  onPhotoPointerUp,
  onPhotoPointerLeave,
  nameFontSize,
}: {
  storyRef: React.RefObject<HTMLDivElement | null>;
  theme: Theme;
  photo: PhotoState;
  name: string;
  topFan: string;
  globalRank: string;
  tied: boolean;
  branded: boolean;
  heading: string;
  ribbonRank: string;
  serial: string;
  footerUrl: string;
  tilt: boolean;
  glitterIntensity: number;
  zoom: number;
  position: { x: number; y: number };
  rotation: number;
  grayscale: number;
  onPhotoPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPhotoPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPhotoPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onPhotoPointerLeave: (event: PointerEvent<HTMLDivElement>) => void;
  nameFontSize: number;
}) {
  const photoStyle = {
    "--portrait-x": `${position.x}%`,
    "--portrait-y": `${position.y}%`,
    "--portrait-zoom": zoom,
    "--portrait-rotation": `${rotation}deg`,
    "--portrait-gray": `${grayscale}%`,
  } as CSSProperties;
  const cardStyle = { "--glitter": glitterIntensity / 100 } as CSSProperties;

  return (
    <div className="story-canvas" ref={storyRef}>
      <div className="story-grain" />
      <div className="story-topline">{heading || "My Top Artist"}</div>
      <article className={`collector-card ${theme} ${tilt ? "" : "is-straight"}`} style={cardStyle}>
        <GlitterDust />
        <div className="portrait-frame" style={photoStyle} onPointerDown={onPhotoPointerDown} onPointerMove={onPhotoPointerMove} onPointerUp={onPhotoPointerUp} onPointerLeave={onPhotoPointerLeave}>
          {photo.src ? <img src={photo.src} alt={photo.name ? `Portrait: ${photo.name}` : "Uploaded portrait"} draggable={false} /> : <DefaultPortrait />}
        </div>
        <div className="ribbon">
          <div className="ribbon-brand">
            {branded ? <SpotifyMark className="ribbon-spotify-mark" /> : <AudioLines className="ribbon-spotify-mark" strokeWidth={2.2} />}
            <span className="ribbon-brand-text">2026WRAPPED</span>
          </div>
          <div className="ribbon-rank">{ribbonRank || "1ST TOP ARTIST"}</div>
          <div className="ribbon-divider" />
          <div className="ribbon-serial">{serial || "916"}</div>
        </div>
        <div className="card-name" style={{ "--name-size": `${nameFontSize}cqw` } as CSSProperties}>{name || "YOUR NAME"}</div>
        <div className="card-rule" />
        <div className="stats-row">
          <div>
            <div className="stat-label">TOP FAN %</div>
            <div className="stat-value">{topFan || "0.01%"}</div>
          </div>
          <div>
            <div className="stat-label">GLOBAL FAN #</div>
            <div className="stat-value">{globalRank || "7,357"}</div>
            {tied && <span className="tied-badge">TIED</span>}
          </div>
        </div>
      </article>
      <footer className="story-footer">
        {branded ? <SpotifyMark className="footer-mark" /> : <AudioLines className="footer-mark" strokeWidth={1.7} />}
        <span className="footer-url">{footerUrl || (branded ? "SPOTIFY.COM/WRAPPED" : "WRAP.THEJOHNCALEB.COM")}</span>
      </footer>
    </div>
  );
}

export default function Home() {
  const storyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragStart = useRef<{ x: number; y: number; photoX: number; photoY: number } | null>(null);
  const objectUrl = useRef<string | null>(null);
  const [scale, setScale] = useState(0.65);
  const [tab, setTab] = useState<EditorTab>("photo");
  const [theme, setTheme] = useState<Theme>("aurora");
  const [photo, setPhoto] = useState<PhotoState>({ src: null, name: null });
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [grayscale, setGrayscale] = useState(0);
  const [name, setName] = useState("RAYE");
  const [topFan, setTopFan] = useState("0.01%");
  const [globalRank, setGlobalRank] = useState("7,357");
  const [tied, setTied] = useState(false);
  const [branded, setBranded] = useState(true);
  const [heading, setHeading] = useState("My Top Artist");
  const [ribbonRank, setRibbonRank] = useState("1ST TOP ARTIST");
  const [serial, setSerial] = useState("916");
  const [footerUrl, setFooterUrl] = useState("");
  const [tilt, setTilt] = useState(true);
  const [glitterIntensity, setGlitterIntensity] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [toast, setToast] = useState("");

  const nameFontSize = useMemo(() => {
    const characters = Math.max(name.trim().length, 1);
    return Math.max(5.5, Math.min(12.5, 53 / characters));
  }, [name]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 540));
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

  const makePng = useCallback(async () => {
    if (!storyRef.current) throw new Error("The story preview is not ready.");
    if ("fonts" in document) await document.fonts.ready;
    return toPng(storyRef.current, {
      cacheBust: true,
      pixelRatio: 2,
      width: 540,
      height: 960,
      backgroundColor: "#0D0D12",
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
          <span className="brand-word">iWrapped</span>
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
            <div style={{ transform: `scale(${scale})` }}>
              <CardPreview
                storyRef={storyRef}
                theme={theme}
                photo={photo}
                name={name}
                topFan={topFan}
                globalRank={globalRank}
                tied={tied}
                branded={branded}
                heading={heading}
                ribbonRank={ribbonRank}
                serial={serial}
                footerUrl={footerUrl}
                tilt={tilt}
                glitterIntensity={glitterIntensity}
                zoom={zoom}
                position={position}
                rotation={rotation}
                grayscale={grayscale}
                onPhotoPointerDown={pointerDown}
                onPhotoPointerMove={pointerMove}
                onPhotoPointerUp={pointerUp}
                onPhotoPointerLeave={pointerLeave}
                nameFontSize={nameFontSize}
              />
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
                  <TextField label="Artist / person name" value={name} onChange={setName} placeholder="RAYE" maxLength={24} />
                </div>
                <div className="control-section">
                  <h3 className="section-title">Your stats</h3>
                  <TextField label="Top fan %" value={topFan} onChange={setTopFan} placeholder="0.01%" maxLength={12} />
                  <div className="chip-row">
                    {["0.001%", "0.01%", "0.5%", "1%", "3%"].map((item) => <button key={item} type="button" className={`chip ${topFan === item ? "selected" : ""}`} onClick={() => setTopFan(item)}>{item}</button>)}
                  </div>
                  <div className="field" style={{ marginTop: 16 }}>
                    <TextField label="Global fan #" value={globalRank} onChange={setGlobalRank} placeholder="7,357" maxLength={14} />
                    <div className="chip-row">
                      {["1", "12", "7,357", "598,884"].map((item) => <button key={item} type="button" className={`chip ${globalRank === item ? "selected" : ""}`} onClick={() => setGlobalRank(item)}>{item}</button>)}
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
                    <button type="button" aria-pressed={theme === "aurora"} className={`preset-button ${theme === "aurora" ? "active" : ""}`} onClick={() => setTheme("aurora")}><span>Iridescent aurora</span><small>Warm, prismatic light</small></button>
                    <button type="button" aria-pressed={theme === "obsidian"} className={`preset-button obsidian-preset ${theme === "obsidian" ? "active" : ""}`} onClick={() => setTheme("obsidian")}><span>Obsidian</span><small>Carbon with color edge</small></button>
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
                    <TextField label="Serial number" value={serial} onChange={setSerial} placeholder="916" maxLength={12} />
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
        <footer className="site-credits">
          <div className="credit-brand">
            <span className="credit-stamp" aria-hidden="true">iW</span>
            <span>Made by <a href="https://wrap.thejohncaleb.com" target="_blank" rel="noreferrer">John Caleb</a> <span aria-hidden="true">·</span> <a href="https://wrap.thejohncaleb.com" target="_blank" rel="noreferrer">wrap.thejohncaleb.com</a></span>
          </div>
          <span className="inspiration-credit">Color direction inspired by <a href="https://github.com/arewageek/git-recap" target="_blank" rel="noreferrer">Chroma · Git Recap</a></span>
        </footer>
      </main>
      {toast && <div className="toast" role="status">{toast.includes("could not") ? <CircleAlert size={14} /> : <Check size={14} />}{toast}</div>}
    </div>
  );
}
