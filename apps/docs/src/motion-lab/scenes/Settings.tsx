import { useId, type ReactNode } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@virtari-packages/react-alert-dialog";
import { Button } from "@virtari-packages/react-button";
import { Label } from "@virtari-packages/react-label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { Scene } from "./Scene";

function Row({ label, note, children }: { label: string; note?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="lab-settings__row">
      <div><Label htmlFor={id}>{label}</Label>{note && <p>{note}</p>}</div>
      {children(id)}
    </div>
  );
}

/** A settings sheet: switches, a slider, a select, and one question that must be answered. */
export function Settings() {
  return (
    <Scene title="Settings" hint="Flip a switch and drag the slider.">
      <div className="lab-settings">
        <p className="lab-kicker">Notifications</p>
        <div className="lab-settings__group">
          <Row label="Messages" note="Banners and sounds">{(id) => <Switch id={id} size="lg" defaultChecked />}</Row>
          <Row label="Weekly summary" note="Every Monday by email">{(id) => <Switch id={id} size="lg" />}</Row>
          <Row label="Quiet at night" note="From 22:00 to 7:00">{(id) => <Switch id={id} size="lg" defaultChecked />}</Row>
        </div>
        <p className="lab-kicker">Reading</p>
        <div className="lab-settings__group">
          <div className="lab-settings__row" data-stacked>
            <span>Text size</span>
            <Slider defaultValue={[3]} min={1} max={5} step={1} aria-label="Text size" />
          </div>
          <Row label="Language">{(id) => (
            <div className="lab-settings__select"><Select defaultValue="en">
              <SelectTrigger id={id}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fa">Persian</SelectItem>
                <SelectItem value="de">German</SelectItem>
                <SelectItem value="ja">Japanese</SelectItem>
              </SelectContent>
            </Select></div>
          )}</Row>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild><Button size="lg" variant="soft" color="danger" fullWidth>Sign out of all devices</Button></AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogTitle>Sign out everywhere?</AlertDialogTitle>
            <AlertDialogDescription>Your phone, tablet and two browsers will need your password again.</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel asChild><Button variant="ghost">Stay signed in</Button></AlertDialogCancel>
              <AlertDialogAction asChild><Button variant="destructive">Sign out</Button></AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Scene>
  );
}
