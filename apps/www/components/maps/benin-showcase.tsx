"use client";

import * as React from "react";
import { Segmented } from "@/components/home/segmented";
import { mapBj } from "@/registry/dahomey/ui/maps/data/bj";
import { mapWestAfrica } from "@/registry/dahomey/ui/maps/data/west-africa";
import { Map } from "@/registry/dahomey/ui/maps/map";
import { MAP_ACCENT, MAP_PROJECTION_LABELS, regionsOf, type MapProjection } from "@/registry/dahomey/ui/maps/map-core";
import { MapMarkers, type MapMarker } from "@/registry/dahomey/ui/maps/map-markers";
import { MapTooltip } from "@/registry/dahomey/ui/maps/map-tooltip";
import { MapActions } from "./map-actions";

const nf = new Intl.NumberFormat("fr-FR");

/** Porto-Novo is the capital, Cotonou the seat of government: both are drawn as major places. */
const ROLES: Record<string, string> = { "Porto-Novo": "capitale", Cotonou: "siège du gouvernement" };

const CITIES: MapMarker[] = (mapBj.places ?? []).map((p) => ({
  id: p.name,
  name: p.name,
  lon: p.lon,
  lat: p.lat,
  major: p.name in ROLES,
  weight: p.pop,
  detail: [ROLES[p.name], p.pop ? `${nf.format(p.pop)} hab.` : null].filter(Boolean).join(" · "),
}));

const DEPARTMENTS = regionsOf(mapBj)
  .sort((a, b) => a.name.localeCompare(b.name, "fr"));

const PROJECTIONS = (["equal-earth", "mercator", "orthographic"] as const).map((p) => ({ value: p, label: MAP_PROJECTION_LABELS[p] }));

/** The signature map: Benin's twelve departments, its cities, and where it sits in West Africa. */
export function BeninShowcase() {
  const [selected, setSelected] = React.useState<string[]>([]);
  const [projection, setProjection] = React.useState<MapProjection>("equal-earth");
  const frame = React.useRef<HTMLDivElement>(null);
  const set = React.useMemo(() => new Set(selected), [selected]);
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-2xl bg-[var(--panel)] p-3 sm:p-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" data-testid="benin-showcase">
      <div ref={frame} className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 rounded-xl bg-surface-1 p-3">
        <Segmented label="Projection" options={PROJECTIONS} value={projection} onChange={setProjection} className="justify-self-start" />
        <Map
          data={mapBj}
          projection={projection}
          labels
          aspect={1.62}
          padding={44}
          label="Bénin : les 12 départements"
          regionMode="select"
          selected={set}
          onRegionClick={(r) => toggle(r.id)}
          regionDetail={(r) => (set.has(r.id) ? "Sélectionné" : "Département")}
          list={false}
        >
          <MapMarkers markers={CITIES} cluster={false} labels label="Villes du Bénin" />
          <MapTooltip />
        </Map>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-5 p-1 sm:p-2">
        <div>
          <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Carte signature</p>
          <h2 id="benin-title" className="mt-1.5 text-[26px] leading-tight font-semibold tracking-[-0.03em]">
            Bénin
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            Les {DEPARTMENTS.length} départements, de l&apos;Alibori au Littoral, et {CITIES.length} villes : Porto-Novo, la capitale, Cotonou, siège du gouvernement,
            Abomey, Ouidah, Parakou, Djougou… Cliquez un département, ou choisissez-le ci-dessous.
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-2">
          {[
            ["Départements", DEPARTMENTS.length],
            ["Villes", CITIES.length],
            ["Sélection", selected.length],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-surface-1 px-3 py-2.5">
              <dt className="text-[11px] text-muted-foreground">{label}</dt>
              <dd className="font-mono text-xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium text-muted-foreground">Départements</legend>
          <ul className="flex flex-wrap gap-1" data-testid="benin-departments">
            {DEPARTMENTS.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  aria-pressed={set.has(d.id)}
                  onClick={() => toggle(d.id)}
                  className="h-7 rounded-md bg-surface-1 px-2.5 text-[12px] text-muted-foreground transition-colors outline-none hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground motion-reduce:transition-none"
                >
                  {d.name}
                </button>
              </li>
            ))}
          </ul>
        </fieldset>

        <div className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-3 rounded-xl bg-surface-1 p-2.5">
          <Map
            data={mapWestAfrica}
            zoomable={false}
            regionMode="none"
            context={false}
            list={false}
            aspect={0.78}
            label="Le Bénin en Afrique de l'Ouest"
            regionFill={(r) => (r.id === "BJ" ? MAP_ACCENT : undefined)}
          />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Sur le golfe de Guinée, entre le Togo et le Nigeria. Toute l&apos;Afrique de l&apos;Ouest est aussi une carte, avec les membres de la CEDEAO.
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-surface-1 p-3 sm:p-4 lg:col-span-2">
        <MapActions id="bj" name="Bénin" frame={frame} />
      </div>
    </div>
  );
}
