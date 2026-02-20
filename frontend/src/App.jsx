import React, { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

// Constants
const SHAPES = ["Rectangle", "Circle", "Triangle"];

const PRESETS = {
  Rectangle: { width: 100, height: 100, radius: 50 },
  Circle:    { width: 100, height: 100, radius: 50 },
  Triangle:  { width: 100, height: 80,  radius: 50 },
};

const SHAPE_ICONS = {
  Rectangle: (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="10" width="30" height="20" rx="1" stroke="currentColor" strokeWidth="2.5" fill="none"/>
    </svg>
  ),
  Circle: (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="2.5" fill="none"/>
    </svg>
  ),
  Triangle: (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="20,6 36,34 4,34" stroke="currentColor" strokeWidth="2.5" fill="none"/>
    </svg>
  ),
};

const COLORS = [
  { label: "Indigo",  fill: "#6366f1", stroke: "#4338ca" },
  { label: "Rose",    fill: "#f43f5e", stroke: "#be123c" },
  { label: "Emerald", fill: "#10b981", stroke: "#047857" },
  { label: "Amber",   fill: "#f59e0b", stroke: "#b45309" },
  { label: "Cyan",    fill: "#06b6d4", stroke: "#0e7490" },
  { label: "Violet",  fill: "#8b5cf6", stroke: "#6d28d9" },
];

// Icons
const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

// Helpers
const calcArea = (type, w, h, r) => {
  if (type === "Rectangle") return (w * h).toFixed(2);
  if (type === "Circle")    return (Math.PI * r * r).toFixed(2);
  if (type === "Triangle")  return ((w * h) / 2).toFixed(2);
};

const calcPerimeter = (type, w, h, r) => {
  if (type === "Rectangle") return (2 * (w + h)).toFixed(2);
  if (type === "Circle")    return (2 * Math.PI * r).toFixed(2);
  if (type === "Triangle") {
    const side = Math.sqrt((w / 2) ** 2 + h ** 2);
    return (w + 2 * side).toFixed(2);
  }
};

// Delete Confirmation Modal
function DeleteModal({ shape, onConfirm, onCancel }) {
  // close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCancel]);

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-icon">
          <TrashIcon />
        </div>
        <h3 className="modal-title" id="modal-title">Delete Shape?</h3>
        <p className="modal-body">
          <strong>{shape.name}</strong> will be permanently removed. This action cannot be undone.
        </p>
        <div className="modal-actions">
          <button className="modal-btn cancel" onClick={onCancel}>Cancel</button>
          <button className="modal-btn confirm" onClick={onConfirm} autoFocus>Delete</button>
        </div>
      </div>
    </div>
  );
}

// Saved Item Row 
function SavedItem({ s, onEdit, onDeleteRequest, isEditing, editName, setEditName, onSaveEdit, onCancelEdit }) {
  const dims = (() => { try { return JSON.parse(s.dimensionData); } catch { return {}; } })();
  const ci   = s.colorIdx ?? 0;
  const a    = calcArea(s.type, dims.width, dims.height, dims.radius);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) inputRef.current.focus();
  }, [isEditing]);

  return (
    <div className={`saved-item ${isEditing ? "editing" : ""}`}>
      <div className="saved-dot" style={{ background: COLORS[ci % COLORS.length].fill }} />

      {isEditing ? (
        /* Inline edit mode */
        <div className="saved-edit-row">
          <input
            ref={inputRef}
            className="saved-edit-input"
            value={editName}
            onChange={e => setEditName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") onSaveEdit(); if (e.key === "Escape") onCancelEdit(); }}
            maxLength={40}
            aria-label="Edit shape name"
          />
          <div className="saved-edit-actions">
            <button
              className="icon-btn confirm-btn"
              onClick={onSaveEdit}
              title="Save name (Enter)"
              aria-label="Save"
            >
              <CheckIcon />
            </button>
            <button
              className="icon-btn cancel-btn"
              onClick={onCancelEdit}
              title="Cancel (Esc)"
              aria-label="Cancel"
            >
              <XIcon />
            </button>
          </div>
        </div>
      ) : (
        /* Default view mode */
        <>
          <div className="saved-info">
            <span className="saved-name">{s.name}</span>
            <span className="saved-meta">{s.type} · {a} px²</span>
          </div>
          <div className="saved-actions">
            <button
              className="icon-btn edit-btn"
              onClick={() => onEdit(s)}
              title="Load into editor"
              aria-label="Edit shape"
            >
              <EditIcon /> Edit
            </button>
            <button
              className="icon-btn delete-btn"
              onClick={() => onDeleteRequest(s)}
              title="Delete shape"
              aria-label="Delete shape"
            >
              <TrashIcon /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// Main Component 
export default function App() {
  const canvasRef  = useRef(null);
  const wrapperRef = useRef(null);

  const [type,      setType]      = useState("Rectangle");
  const [width,     setWidth]     = useState(100);
  const [height,    setHeight]    = useState(100);
  const [radius,    setRadius]    = useState(50);
  const [colorIdx,  setColorIdx]  = useState(0);
  const [opacity,   setOpacity]   = useState(0.85);
  const [saved,     setSaved]     = useState([]);
  const [toast,     setToast]     = useState(null);
  const [animating, setAnimating] = useState(false);
  const [dragging,  setDragging]  = useState(null);
  const [canvasSize, setCanvasSize] = useState({ w: 600, h: 340 });

  // Edit/delete state
  const [deleteTarget, setDeleteTarget] = useState(null); // shape to confirm delete
  const [editingId,    setEditingId]    = useState(null); // id being renamed
  const [editName,     setEditName]     = useState("");
  const [editingShape, setEditingShape] = useState(null); // id loaded into canvas editor

  const color = COLORS[colorIdx];

  // Load saved shapes on mount 
  useEffect(() => {
    fetch("http://localhost:8080/api/shapes")
      .then(res => res.json())
      .then(data => setSaved(data))
      .catch(() => console.log("Backend not reachable"));
  }, []);

  // Sync canvas pixel size to container
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const sync = () => {
      const { width: cw, height: ch } = wrapper.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(cw * dpr);
      const h = Math.round(ch * dpr);
      if (w > 0 && h > 0) setCanvasSize({ w, h });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width  = canvasSize.w;
    canvas.height = canvasSize.h;
  }, [canvasSize]);

  // Draw 
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    const step = Math.max(20, Math.round(W / 30));
    for (let x = 0; x <= W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();

    const scale = Math.min(W, H) / 400;
    const sw = width * scale, sh = height * scale, sr = radius * scale;
    const cx = W / 2, cy = H / 2;

    const grad = ctx.createRadialGradient(cx - sw * 0.2, cy - sh * 0.2, 0, cx, cy, Math.max(sw, sh, sr) * 1.2);
    grad.addColorStop(0, color.fill + "ff");
    grad.addColorStop(1, color.stroke + "bb");

    ctx.globalAlpha  = opacity;
    ctx.fillStyle    = grad;
    ctx.strokeStyle  = color.stroke;
    ctx.lineWidth    = Math.max(2, 3 * scale);
    ctx.shadowColor  = color.fill;
    ctx.shadowBlur   = 24 * scale;

    if (type === "Rectangle") {
      const x = cx - sw / 2, y = cy - sh / 2;
      ctx.beginPath(); ctx.roundRect(x, y, sw, sh, 6 * scale); ctx.fill(); ctx.stroke();
    } else if (type === "Circle") {
      ctx.beginPath(); ctx.arc(cx, cy, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "Triangle") {
      ctx.beginPath();
      ctx.moveTo(cx, cy - sh / 2);
      ctx.lineTo(cx - sw / 2, cy + sh / 2);
      ctx.lineTo(cx + sw / 2, cy + sh / 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.globalAlpha = 1; ctx.shadowBlur = 0;

    const fontSize = Math.max(10, Math.round(11 * scale));
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `500 ${fontSize}px 'DM Mono', monospace`;
    ctx.textAlign = "center";

    if (type === "Rectangle") {
      ctx.fillText(`${width}px`, cx, cy + sh / 2 + fontSize + 4);
      ctx.save(); ctx.translate(cx + sw / 2 + fontSize + 4, cy); ctx.rotate(Math.PI / 2);
      ctx.fillText(`${height}px`, 0, 0); ctx.restore();
    } else if (type === "Circle") {
      ctx.fillText(`r = ${radius}px`, cx, cy + sr + fontSize + 4);
    } else {
      ctx.fillText(`base ${width}px`, cx, cy + sh / 2 + fontSize + 4);
    }
  }, [type, width, height, radius, color, opacity, canvasSize]);

  useEffect(() => { draw(); }, [draw]);

  // Shape type change 
  const changeType = (t) => {
    if (t === type) return;
    setAnimating(true);
    setTimeout(() => {
      setType(t);
      setWidth(PRESETS[t].width);
      setHeight(PRESETS[t].height);
      setRadius(PRESETS[t].radius);
      setAnimating(false);
    }, 220);
  };

  // Save 
  const handleSave = async () => {
    const isUpdate = editingShape !== null;
    const payload = {
      name: isUpdate
        ? (saved.find(s => s.id === editingShape)?.name ?? `${type} #${saved.length + 1}`)
        : `${type} #${saved.length + 1}`,
      type,
      dimensionData: JSON.stringify({ width, height, radius }),
    };

    try {
      const url    = isUpdate ? `http://localhost:8080/api/shapes/${editingShape}` : "http://localhost:8080/api/shapes";
      const method = isUpdate ? "PUT" : "POST";
      const res    = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const shape = await res.json();
        setSaved(prev => isUpdate
          ? prev.map(s => s.id === editingShape ? shape : s)
          : [shape, ...prev]
        );
        setEditingShape(null);
        showToast(isUpdate ? "Shape updated ✓" : "Shape saved ✓", "success");
      } else throw new Error();
    } catch {
      if (isUpdate) {
        setSaved(prev => prev.map(s => s.id === editingShape ? { ...s, ...payload } : s));
        setEditingShape(null);
        showToast("Updated locally (backend offline)", "info");
      } else {
        setSaved(prev => [{ id: Date.now(), ...payload, colorIdx }, ...prev]);
        showToast("Saved locally (backend offline)", "info");
      }
    }
  };

  const showToast = (msg, kind) => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 2800);
  };

  // Edit (load into canvas) 
  const handleEdit = (shape) => {
    const dims = (() => { try { return JSON.parse(shape.dimensionData); } catch { return {}; } })();
    setAnimating(true);
    setTimeout(() => {
      setType(shape.type);
      setWidth(dims.width  || 100);
      setHeight(dims.height || 100);
      setRadius(dims.radius || 50);
      setEditingShape(shape.id);
      setAnimating(false);
    }, 220);
    showToast(`Editing "${shape.name}" — adjust & click Update`, "info");
  };

  const handleCancelEdit = () => {
    setEditingShape(null);
    showToast("Edit cancelled", "info");
  };

  // Inline rename 
  const startRename = (s) => {
    setEditingId(s.id);
    setEditName(s.name);
  };

  const saveRename = async () => {
    if (!editName.trim()) return;
    const target = saved.find(s => s.id === editingId);
    if (!target) return;
    const payload = { ...target, name: editName.trim() };
    try {
      const res = await fetch(`http://localhost:8080/api/shapes/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const updated = res.ok ? await res.json() : payload;
      setSaved(prev => prev.map(s => s.id === editingId ? updated : s));
    } catch {
      setSaved(prev => prev.map(s => s.id === editingId ? payload : s));
    }
    setEditingId(null);
    showToast("Name updated ✓", "success");
  };

  const cancelRename = () => setEditingId(null);

  // Delete 
  const handleDeleteRequest = (shape) => setDeleteTarget(shape);

  const handleDeleteConfirm = async () => {
    const id = deleteTarget.id;
    setDeleteTarget(null);
    try {
      await fetch(`http://localhost:8080/api/shapes/${id}`, { method: "DELETE" });
    } catch (err) { 
      /* offline — still remove locally */ 
    }
    setSaved(prev => prev.filter(s => s.id !== id));
    if (editingShape === id) setEditingShape(null);
    showToast("Shape deleted", "success");
  };

  // Drag-to-resize 
  const onCanvasMouseDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const cx = rect.width / 2, cy = rect.height / 2;
    const scale = Math.min(rect.width, rect.height) / 400;
    const sw = width * scale, sh = height * scale, sr = radius * scale;
    const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
    const hitZone = Math.max(14, 14 * scale);

    if (type === "Circle") {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (Math.abs(dist - sr) < hitZone) setDragging({ prop: "radius", startX: e.clientX, startVal: radius, scale });
    } else if (type === "Rectangle") {
      if (Math.abs(dx - sw / 2) < hitZone) setDragging({ prop: "width",  startX: e.clientX, startVal: width,  scale });
      else if (Math.abs(dy - sh / 2) < hitZone) setDragging({ prop: "height", startX: e.clientY, startVal: height, scale, useY: true });
    } else {
      if (Math.abs(dx - sw / 2) < hitZone) setDragging({ prop: "width", startX: e.clientX, startVal: width, scale });
    }
  };

  const onCanvasMouseMove = useCallback((e) => {
    if (!dragging) return;
    const delta  = (dragging.useY ? e.clientY - dragging.startX : e.clientX - dragging.startX) / (dragging.scale || 1);
    const newVal = Math.max(20, Math.min(280, dragging.startVal + delta));
    if      (dragging.prop === "radius") setRadius(Math.round(newVal));
    else if (dragging.prop === "width")  setWidth(Math.round(newVal));
    else if (dragging.prop === "height") setHeight(Math.round(newVal));
  }, [dragging]);

  const onCanvasMouseUp = () => setDragging(null);

  useEffect(() => {
    if (dragging) {
      window.addEventListener("mousemove", onCanvasMouseMove);
      window.addEventListener("mouseup",   onCanvasMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", onCanvasMouseMove);
      window.removeEventListener("mouseup",   onCanvasMouseUp);
    };
  }, [dragging, onCanvasMouseMove]);

  const onCanvasTouchStart = (e) => {
    const t = e.touches[0];
    onCanvasMouseDown({ ...t, currentTarget: e.currentTarget, clientX: t.clientX, clientY: t.clientY });
  };

  const onCanvasTouchMove = useCallback((e) => {
    if (!dragging) return;
    e.preventDefault();
    const t = e.touches[0];
    onCanvasMouseMove({ clientX: t.clientX, clientY: t.clientY });
  }, [dragging, onCanvasMouseMove]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener("touchmove", onCanvasTouchMove, { passive: false });
    canvas.addEventListener("touchend",  onCanvasMouseUp);
    return () => {
      canvas.removeEventListener("touchmove", onCanvasTouchMove);
      canvas.removeEventListener("touchend",  onCanvasMouseUp);
    };
  }, [onCanvasTouchMove]);

  const area      = calcArea(type, width, height, radius);
  const perimeter = calcPerimeter(type, width, height, radius);

  // Render 
  return (
    <>
      <div className="app">

        {/*  Header */}
        <header className="header">
          <div>
            <div className="header-title">Shape Designer</div>
            <div className="header-sub">GEOMETRIC VISUALIZATION TOOL</div>
          </div>
          <div className="badge">v1.0 · Canvas API</div>
        </header>

        {/* Left Panel */}
        <aside className="panel">

          <div className="card">
            <div className="card-label">Shape Type</div>
            <div className="shape-tabs">
              {SHAPES.map(s => (
                <button key={s} className={`shape-tab ${type === s ? "active" : ""}`} onClick={() => changeType(s)} title={s}>
                  {SHAPE_ICONS[s]}<span>{s}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-label">Dimensions</div>
            <div className="slider-row">
              {type !== "Circle" && (
                <div className="slider-item">
                  <div className="slider-header"><span className="slider-name">Width</span><span className="slider-val">{width}px</span></div>
                  <input type="range" min={20} max={280} value={width} onChange={e => setWidth(+e.target.value)} />
                </div>
              )}
              {(type === "Rectangle" || type === "Triangle") && (
                <div className="slider-item">
                  <div className="slider-header"><span className="slider-name">Height</span><span className="slider-val">{height}px</span></div>
                  <input type="range" min={20} max={280} value={height} onChange={e => setHeight(+e.target.value)} />
                </div>
              )}
              {type === "Circle" && (
                <div className="slider-item">
                  <div className="slider-header"><span className="slider-name">Radius</span><span className="slider-val">{radius}px</span></div>
                  <input type="range" min={10} max={160} value={radius} onChange={e => setRadius(+e.target.value)} />
                </div>
              )}
              <div className="slider-item">
                <div className="slider-header"><span className="slider-name">Opacity</span><span className="slider-val">{Math.round(opacity * 100)}%</span></div>
                <input type="range" min={20} max={100} value={Math.round(opacity * 100)} onChange={e => setOpacity(e.target.value / 100)} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-label">Color</div>
            <div className="swatches">
              {COLORS.map((c, i) => (
                <div key={c.label} className={`swatch ${colorIdx === i ? "active" : ""}`}
                  style={{ background: c.fill }} title={c.label} onClick={() => setColorIdx(i)} />
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-label">Properties</div>
            <div className="stats-grid">
              <div className="stat-box"><div className="stat-title">Area</div><div className="stat-value">{area}<span className="stat-unit">px²</span></div></div>
              <div className="stat-box"><div className="stat-title">Perimeter</div><div className="stat-value">{perimeter}<span className="stat-unit">px</span></div></div>
              {type === "Rectangle" && <div className="stat-box"><div className="stat-title">Aspect</div><div className="stat-value">{(width/height).toFixed(2)}<span className="stat-unit">:1</span></div></div>}
              {type === "Circle"    && <div className="stat-box"><div className="stat-title">Diameter</div><div className="stat-value">{radius * 2}<span className="stat-unit">px</span></div></div>}
              <div className="stat-box"><div className="stat-title">Type</div><div className="stat-value small">{type}</div></div>
            </div>
          </div>

          {/* Save / Update button */}
          {editingShape ? (
            <div className="edit-mode-actions">
              <div className="edit-mode-label">
                <span className="edit-mode-dot" />
                Editing: {saved.find(s => s.id === editingShape)?.name}
              </div>
              <div className="edit-mode-btns">
                <button className="save-btn update-btn" onClick={handleSave}>Update Shape ✓</button>
                <button className="cancel-edit-btn" onClick={handleCancelEdit}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="save-btn" onClick={handleSave}>Save Shape →</button>
          )}

        </aside>

        {/* Right: Canvas + Saved */}
        <div className="canvas-section">

          <div className="canvas-wrapper" ref={wrapperRef}>
            <canvas
              ref={canvasRef}
              className={animating ? "animating" : ""}
              onMouseDown={onCanvasMouseDown}
              onTouchStart={onCanvasTouchStart}
              title="Drag edges to resize"
            />
            {editingShape && <div className="edit-canvas-badge">✎ Edit Mode</div>}
            <div className="canvas-hint">✦ drag edges to resize · touch supported</div>
          </div>

          {/* Saved Shapes */}
          <div className="card">
            <div className="card-label">Saved Shapes ({saved.length})</div>
            {saved.length === 0 ? (
              <div className="empty-state">No shapes saved yet</div>
            ) : (
              <div className="saved-list">
                {saved.map(s => (
                  <SavedItem
                    key={s.id}
                    s={s}
                    onEdit={handleEdit}
                    onDeleteRequest={handleDeleteRequest}
                    isEditing={editingId === s.id}
                    editName={editName}
                    setEditName={setEditName}
                    onSaveEdit={saveRename}
                    onCancelEdit={cancelRename}
                    isActiveEdit={editingShape === s.id}
                  />
                ))}
              </div>
            )}
            
          </div>

        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteModal
          shape={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Toast */}
      {toast && <div className={`toast ${toast.kind}`}>{toast.msg}</div>}
    </>
  );
}