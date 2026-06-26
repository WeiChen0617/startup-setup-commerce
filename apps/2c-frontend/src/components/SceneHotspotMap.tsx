"use client";

import type { HotspotDto } from "@startup-setup-commerce/sandbox-contract";

interface SceneHotspotMapProps {
  imageUrl: string;
  hotspots: HotspotDto[];
  selectedHotspotId: string | null;
  onSelectHotspot: (hotspotId: string) => void;
}

export function SceneHotspotMap({
  imageUrl,
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
}: SceneHotspotMapProps) {
  return (
    <div
      style={{
        borderRadius: "18px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <img
        alt="Scene setup"
        src={imageUrl}
        style={{
          display: "block",
          height: "auto",
          width: "100%",
        }}
      />
      {hotspots.map((hotspot) => {
        const isSelected = hotspot.id === selectedHotspotId;

        return (
          <button
            aria-label={`Select hotspot ${hotspot.title}`}
            aria-pressed={isSelected}
            key={hotspot.id}
            onClick={() => onSelectHotspot(hotspot.id)}
            style={{
              background: isSelected ? "#2563eb" : "#f97316",
              border: "2px solid white",
              borderRadius: "999px",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
              color: "white",
              cursor: "pointer",
              fontWeight: 700,
              left: `${hotspot.xPercent}%`,
              minHeight: "36px",
              minWidth: "36px",
              position: "absolute",
              top: `${hotspot.yPercent}%`,
              transform: "translate(-50%, -50%)",
            }}
            type="button"
          >
            {hotspot.sortOrder}
          </button>
        );
      })}
    </div>
  );
}
