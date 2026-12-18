"use client";

import * as React from "react";
import { Segmented } from "@/components/home/segmented";
import { CONTINENT_LABELS, type MapEntry } from "@/lib/maps/types";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/registry/dahomey/ui/dialog";
import { Map } from "@/registry/dahomey/ui/maps/map";
import { MAP_PROJECTION_LABELS, MAP_PROJECTIONS, type MapData, type MapProjection } from "@/registry/dahomey/ui/maps/map-core";
import { MapMarkers } from "@/registry/dahomey/ui/maps/map-markers";
import { MapTooltip } from "@/registry/dahomey/ui/maps/map-tooltip";
import { MapActions } from "./map-actions";

const cache = new globalThis.Map<string, Promise<MapData>>();

/** A map's data from the site, fetched once. */
export function loadMap(id: string): Promise<MapData> {
  let hit = cache.get(id);
  if (!hit) {
    hit = fetch(`/maps/data/maps/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<MapData>;
    });
    hit.catch(() => cache.delete(id));
    cache.set(id, hit);
  }
  return hit;
}

export function useMapData(id: string | null): { data: MapData | null; error: boolean } {
  const [state, setState] = React.useState<{ id: string | null; data: MapData | null; error: boolean }>({ id: null, data: null, error: false });
  React.useEffect(() => {
    if (!id) return;
    let live = true;
    loadMap(id).then(
      (data) => live && setState({ id, data, error: false }),
      () => live && setState({ id, data: null, error: true }),
    );
    return () => {
      live = false;
    };
  }, [id]);
  return state.id === id ? { data: state.data, error: state.error } : { data: null, error: false };
}

export const kindLine = (entry: MapEntry) =>
  entry.kind === "country"
    ? `${entry.regions} ${entry.regions > 1 ? "subdivisions" : "subdivision"}`
    : entry.regions > 1
      ? `${entry.regions} pays`
      : "1 territoire";

const PROJECTION_OPTIONS = MAP_PROJECTIONS.map((p) => ({ value: p, label: MAP_PROJECTION_LABELS[p] }));

/** A map's panel: the live map with its projection, the copy and download actions, the install command. */
export function MapPanel({ entry, onClose }: { entry: MapEntry | null; onClose: () => void }) {
  return (
    <Dialog open={entry !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] max-w-[1080px] gap-0 overflow-y-auto p-0 md:grid-cols-[1.45fr_1fr]" data-testid="map-panel">
        {entry && <PanelBody key={entry.id} entry={entry} />}
      </DialogContent>
    </Dialog>
  );
}

function PanelBody({ entry }: { entry: MapEntry }) {
  const { data, error } = useMapData(entry.id);
  const [projection, setProjection] = React.useState<MapProjection>("equal-earth");
  const [labels, setLabels] = React.useState(entry.kind === "country" && entry.regions <= 40);
  const frame = React.useRef<HTMLDivElement>(null);
  const markers = React.useMemo(
    () => (entry.kind === "country" ? (data?.places ?? []).map((p) => ({ id: p.name, name: p.name, lon: p.lon, lat: p.lat, major: p.capital, weight: p.pop })) : []),
    [data, entry.kind],
  );

  return (
    <>
      <div ref={frame} className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 bg-surface-1 p-3 md:rounded-l-lg">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label="Projection" options={PROJECTION_OPTIONS} value={projection} onChange={setProjection} />
          {entry.kind === "country" && (
            <button
              type="button"
              aria-pressed={labels}
              onClick={() => setLabels((l) => !l)}
              className="h-8 rounded-md bg-surface-2 px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground"
            >
              Noms
            </button>
          )}
        </div>
        {data ? (
          <Map data={data} projection={projection} labels={labels} label={`Carte : ${entry.name}`}>
            {markers.length > 0 && <MapMarkers markers={markers} labels={!labels} label="Villes" />}
            <MapTooltip />
          </Map>
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-lg bg-surface-2 text-sm text-muted-foreground" aria-busy={!error}>
            {error ? "La carte n'a pas pu être chargée." : <span className="sr-only">Chargement de la carte</span>}
          </div>
        )}
      </div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 p-5">
        <div>
          <p className="text-xs text-muted-foreground">
            {entry.kind === "world" ? "Monde" : entry.kind === "continent" ? "Continent" : entry.kind === "region" ? "Région" : (CONTINENT_LABELS[entry.continent ?? ""] ?? "Pays")} · {kindLine(entry)}
            {entry.places > 0 && entry.kind === "country" ? ` · ${entry.places} villes` : ""}
          </p>
          <DialogTitle className="mt-1 text-xl font-semibold tracking-[-0.02em]">{entry.name}</DialogTitle>
          <DialogDescription className="mt-1.5 text-sm text-muted-foreground">
            {entry.kind === "country"
              ? "Les subdivisions de premier niveau, les pays voisins en contexte et les principales villes."
              : entry.kind === "world"
                ? "Tous les pays, à l'échelle du monde."
                : "Les pays et, autour, les terres voisines en contexte."}{" "}
            Natural Earth, domaine public.
          </DialogDescription>
          {entry.omitted.length > 0 && (
            <p className="mt-2 text-xs text-muted-foreground" data-testid="map-omitted">
              Hors de la carte, trop loin du territoire principal : {entry.omitted.join(", ")}.
            </p>
          )}
        </div>
        <MapActions id={entry.id} name={entry.name} frame={frame} />
      </div>
    </>
  );
}
