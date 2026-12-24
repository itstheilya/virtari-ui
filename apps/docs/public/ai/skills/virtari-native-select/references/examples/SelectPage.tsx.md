# Original documentation page

Source ID: `native/apps/example/src/pages/SelectPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxLoading, ComboboxOptions, ComboboxTrigger,
  Select, SelectContent, SelectField, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue, type SelectAppearance, type SelectSize,
} from "@virtari-packages/native-select";
import { Demo } from "../Demo";

const SIZES: SelectSize[] = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
const APPEARANCES: SelectAppearance[] = ["soft", "outline", "filled", "ghost"];
const ROLES = [["admin", "Admin"], ["editor", "Editor"], ["viewer", "Viewer"]] as const;
const ZONES: Record<string, string[]> = {
  Europe: ["Berlin", "Lisbon", "London", "Madrid", "Oslo", "Paris", "Rome", "Zürich"],
  Asia: ["Dubai", "Kabul", "Mumbai", "Seoul", "Singapore", "Tehran", "Tokyo"],
  Americas: ["Bogotá", "Chicago", "Lima", "New York", "São Paulo", "Toronto"],
};
const TOPICS = ["Accessibility", "Animation", "Branding", "Color", "Icons", "Layout", "Motion", "Research", "Typography", "Writing"].map((label) => ({ value: label.toLowerCase(), label }));
const PEOPLE = ["Ada Lovelace", "Alan Turing", "Annie Easley", "Barbara Liskov", "Grace Hopper", "Katherine Johnson", "Margaret Hamilton", "Radia Perlman"].map((label) => ({ value: label, label }));

function Roles({ size, appearance, ...props }: { size?: SelectSize; appearance?: SelectAppearance; disabled?: boolean; loading?: boolean; clearable?: boolean }) {
  return (
    <Select defaultValue="editor">
      <SelectTrigger size={size} appearance={appearance} accessibilityLabel={`Role ${size ?? appearance ?? ""}`} {...props}><SelectValue placeholder="Pick a role" /></SelectTrigger>
      <SelectContent>{ROLES.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function PeopleSearch() {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState(PEOPLE);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => { setFound(PEOPLE.filter((person) => person.label.toLowerCase().includes(query.toLowerCase()))); setLoading(false); }, 700);
    return () => clearTimeout(timer);
  }, [query, loading]);
  return (
    <Combobox items={found} loading={loading} onSearchChange={(next) => { setQuery(next); setLoading(true); }}>
      <ComboboxTrigger placeholder="Search people" clearable />
      <ComboboxContent>
        <ComboboxInput placeholder="Name" />
        <ComboboxList>
          <ComboboxLoading>Searching…</ComboboxLoading>
          <ComboboxOptions>{(item) => <ComboboxItem key={item.value} value={item.value}>{item.label}</ComboboxItem>}</ComboboxOptions>
          <ComboboxEmpty>Nobody by that name</ComboboxEmpty>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export function SelectPage() {
  const theme = useTheme();
  const [plan, setPlan] = useState("");
  const [zone, setZone] = useState("Paris");
  const [topics, setTopics] = useState<string | string[]>(["color", "motion"]);
  const stack = { gap: theme.spacing.slotGap };
  return (
    <>
      <Demo title="In a form" description="A short list is a menu, and you can hold the field and slide to an item. A long list is a sheet with search.">
        <View style={stack}>
          <SelectField label="Plan" required description="You can change it later" error={plan === "free" ? "The free plan is full for now" : undefined}>
            <Select value={plan} onValueChange={setPlan}>
              <SelectTrigger clearable><SelectValue placeholder="Choose a plan" /></SelectTrigger>
              <SelectContent>
                <SelectGroup><SelectLabel>Personal</SelectLabel><SelectItem value="free">Free</SelectItem><SelectItem value="plus">Plus</SelectItem></SelectGroup>
                <SelectSeparator />
                <SelectGroup><SelectLabel>Business</SelectLabel><SelectItem value="team">Team</SelectItem><SelectItem value="enterprise" disabled>Enterprise</SelectItem></SelectGroup>
              </SelectContent>
            </Select>
          </SelectField>
          <SelectField label="Time zone">
            <Select value={zone} onValueChange={setZone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(ZONES).map(([region, cities]) => (
                  <SelectGroup key={region}><SelectLabel>{region}</SelectLabel>{cities.map((city) => <SelectItem key={city} value={city}>{city}</SelectItem>)}</SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </SelectField>
        </View>
      </Demo>
      <Demo title="Combobox" description="Several choices show as chips. What does not fit becomes a count.">
        <View style={stack}>
          <SelectField label="Topics">
            <Combobox items={TOPICS} multiple value={topics} onValueChange={setTopics}>
              <ComboboxTrigger placeholder="Add topics" clearable />
              <ComboboxContent>
                <ComboboxInput placeholder="Search topics" />
                <ComboboxList>
                  <ComboboxOptions>{(item) => <ComboboxItem key={item.value} value={item.value}>{item.label}</ComboboxItem>}</ComboboxOptions>
                  <ComboboxEmpty />
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </SelectField>
          <SelectField label="Assignee" description="Results come from the app, after a moment"><PeopleSearch /></SelectField>
        </View>
      </Demo>
      <Demo title="Appearances"><View style={{ gap: theme.spacing.stackGap }}>{APPEARANCES.map((appearance) => <Roles key={appearance} appearance={appearance} />)}</View></Demo>
      <Demo title="States"><View style={{ gap: theme.spacing.stackGap }}><Roles disabled /><Roles loading /><Roles clearable /></View></Demo>
      <Demo title="Sizes"><View style={{ gap: theme.spacing.stackGap }}>{SIZES.map((size) => <Roles key={size} size={size} clearable />)}</View></Demo>
    </>
  );
}

```
