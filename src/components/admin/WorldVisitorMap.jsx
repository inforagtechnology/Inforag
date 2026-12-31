import { useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { Minus, Plus, RotateCcw } from "lucide-react";

const MAP_W = 860;
const MAP_H = 440;

const COUNTRIES_GEO = feature(worldAtlas, worldAtlas.objects.countries);

export default function WorldVisitorMap({ darkMode, pins = [], countryCounts = {} }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, px: 0, py: 0 });
  const [hoveredPin, setHoveredPin] = useState(null);
  const [hoveredCountry, setHoveredCountry] = useState(null);

  const { pathGen, projection } = useMemo(() => {
    const proj = geoNaturalEarth1().fitExtent(
      [
        [16, 16],
        [MAP_W - 16, MAP_H - 16],
      ],
      COUNTRIES_GEO
    );
    return { projection: proj, pathGen: geoPath(proj) };
  }, []);

  const maxPinCount = useMemo(() => Math.max(1, ...pins.map((p) => p.count || 1)), [pins]);

  const handleMouseDown = (e) => {
    if (zoom <= 1) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.px + dx, y: dragStartRef.current.py + dy });
  };

  const handleMouseUp = () => setDragging(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const btnCls = darkMode
    ? "border-white/15 bg-[#181818] text-white/85 hover:border-accent hover:text-accent"
    : "border-neutral-200 bg-white text-ink hover:border-accent hover:text-accentDark";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${
        darkMode ? "border-white/10 bg-[#0B0B0D]" : "border-neutral-200 bg-[#EEF1F4]"
      }`}
    >
      {/* Zoom Controls */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(4, +(z + 0.4).toFixed(1)))}
          title="Zoom in"
          aria-label="Zoom in"
          className={`grid h-8 w-8 place-items-center rounded-lg border shadow-sm transition-colors ${btnCls}`}
        >
          <Plus size={14} />
        </button>
        <button
          type="button"
          onClick={() =>
            setZoom((z) => {
              const next = Math.max(1, +(z - 0.4).toFixed(1));
              if (next === 1) setPan({ x: 0, y: 0 });
              return next;
            })
          }
          title="Zoom out"
          aria-label="Zoom out"
          className={`grid h-8 w-8 place-items-center rounded-lg border shadow-sm transition-colors ${btnCls}`}
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={resetView}
          title="Reset map view"
          aria-label="Reset map view"
          className={`grid h-8 w-8 place-items-center rounded-lg border shadow-sm transition-colors ${btnCls}`}
        >
          <RotateCcw size={13} />
        </button>
      </div>

      {/* Live Tooltip */}
      {(hoveredPin || hoveredCountry) && (
        <div
          className={`pointer-events-none absolute left-3 top-3 z-10 rounded-xl border px-3 py-2 text-xs shadow-lg backdrop-blur-md ${
            darkMode
              ? "border-white/15 bg-[#141414]/95 text-white"
              : "border-neutral-200 bg-white/95 text-ink"
          }`}
        >
          {hoveredPin ? (
            <>
              <p className="font-semibold text-accent">{hoveredPin.label}</p>
              <p className="text-[11px] opacity-75">
                {hoveredPin.count} visit{hoveredPin.count === 1 ? "" : "s"}
                {hoveredPin.isp && hoveredPin.isp !== "—" ? ` · ${hoveredPin.isp}` : ""}
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">{hoveredCountry.name}</p>
              <p className="text-[11px] opacity-75">
                {hoveredCountry.count} visit{hoveredCountry.count === 1 ? "" : "s"}
              </p>
            </>
          )}
        </div>
      )}

      {/* Real Natural Earth SVG Map */}
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className={`h-auto w-full select-none ${zoom > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          handleMouseUp();
          setHoveredPin(null);
          setHoveredCountry(null);
        }}
        role="img"
        aria-label="Interactive world visitor map"
      >
        <g
          transform={`translate(${MAP_W / 2 + pan.x}, ${MAP_H / 2 + pan.y}) scale(${zoom}) translate(${-MAP_W / 2}, ${-MAP_H / 2})`}
          style={{ transition: dragging ? "none" : "transform 0.25s cubic-bezier(0.22,1,0.36,1)" }}
        >
          {COUNTRIES_GEO.features.map((geo) => {
            const name = geo.properties?.name || "Unknown";
            const count = countryCounts[name.toLowerCase()] || 0;
            const d = pathGen(geo);
            if (!d) return null;
            const fill =
              count > 0
                ? darkMode
                  ? "rgba(218, 120, 68, 0.42)"
                  : "rgba(218, 120, 68, 0.35)"
                : darkMode
                  ? "#1C1C1F"
                  : "#D8DDE3";
            return (
              <path
                key={geo.id || name}
                d={d}
                fill={fill}
                stroke={darkMode ? "#0B0B0D" : "#EEF1F4"}
                strokeWidth={0.55 / zoom}
                className="transition-colors duration-150 hover:fill-[#DA7844]"
                onMouseEnter={() => setHoveredCountry({ name, count })}
                onMouseLeave={() => setHoveredCountry(null)}
              />
            );
          })}

          {/* Glowing Proportional Visitor Pins */}
          {pins.map((pin) => {
            const coords = projection([pin.lng, pin.lat]);
            if (!coords) return null;
            const [x, y] = coords;
            const rBase = 3.5 + (pin.count / maxPinCount) * 5.5;
            return (
              <g
                key={`${pin.label}-${pin.lat}-${pin.lng}`}
                onMouseEnter={() => setHoveredPin(pin)}
                onMouseLeave={() => setHoveredPin(null)}
                className="cursor-pointer"
              >
                <circle cx={x} cy={y} r={(rBase + 7) / Math.sqrt(zoom)} fill="#DA7844" opacity="0.22">
                  <animate
                    attributeName="r"
                    values={`${rBase / Math.sqrt(zoom)};${(rBase + 10) / Math.sqrt(zoom)};${rBase / Math.sqrt(zoom)}`}
                    dur="2.6s"
                    repeatCount="indefinite"
                  />
                  <animate attributeName="opacity" values="0.35;0.08;0.35" dur="2.6s" repeatCount="indefinite" />
                </circle>
                <circle
                  cx={x}
                  cy={y}
                  r={rBase / Math.sqrt(zoom)}
                  fill="#DA7844"
                  stroke="#FFFFFF"
                  strokeWidth={1.3 / Math.sqrt(zoom)}
                />
              </g>
            );
          })}
        </g>
      </svg>

      <div
        className={`flex items-center justify-between border-t px-3.5 py-2 text-[10px] font-medium ${
          darkMode ? "border-white/10 text-white/45" : "border-neutral-200 text-neutral-500"
        }`}
      >
        <span>Natural Earth Projection · Zoom {zoom.toFixed(1)}×</span>
        <span>{pins.length} active geo cluster{pins.length === 1 ? "" : "s"}</span>
      </div>
    </div>
  );
}
