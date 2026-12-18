import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/dahomey/ui/select";

const THEMES = [
  { value: "laterite", label: "Latérite" },
  { value: "kente", label: "Kente" },
  { value: "ouidah", label: "Ouidah" },
  { value: "encre", label: "Encre" },
  { value: "custom", label: "Palette personnalisée" },
];

export default function SelectDemo() {
  return (
    <Select items={THEMES} defaultValue="laterite">
      <SelectTrigger aria-label="Thème" className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Thèmes prêts</SelectLabel>
          {THEMES.slice(0, 4).map((theme) => (
            <SelectItem key={theme.value} value={theme.value}>
              {theme.label}
            </SelectItem>
          ))}
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="custom" disabled>
          Palette personnalisée
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
