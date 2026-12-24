import { useState, type FormEvent } from "react";
import { Button } from "@virtari-packages/react-button";
import { CheckboxField, PillCheckbox, PillCheckboxItem } from "@virtari-packages/react-checkbox";
import { ColorPicker } from "@virtari-packages/react-color-picker";
import { Calendar, DatePicker } from "@virtari-packages/react-date-picker";
import { InputField } from "@virtari-packages/react-input";
import { Label } from "@virtari-packages/react-label";
import { NumberInputField } from "@virtari-packages/react-number-input";
import { OtpInput } from "@virtari-packages/react-otp-input";
import { PhoneInput } from "@virtari-packages/react-phone-input";
import { RadioField, RadioGroup, SegmentedRadio, SegmentedRadioItem } from "@virtari-packages/react-radio-group";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { TagInput } from "@virtari-packages/react-tag-input";
import { TextareaField } from "@virtari-packages/react-textarea";
import { Demo } from "../Demo";
import "./ControlsSection.css";

const SETTINGS = [
  { id: "due", label: "Remind me before a task is due", on: true },
  { id: "mentions", label: "Notify me about mentions", on: false },
  { id: "weekly", label: "Send a weekly summary", on: true },
];

function Switches() {
  return (
    <div className="lab-controls-panel">
      {SETTINGS.map(({ id, label, on }) => (
        <div key={id} className="lab-controls-row">
          <Label htmlFor={`lab-switch-${id}`}>{label}</Label>
          <Switch id={`lab-switch-${id}`} defaultChecked={on} size="lg" />
        </div>
      ))}
    </div>
  );
}

const TASKS = ["Draft the release notes", "Check the invoice", "Reply to Sara"];

function Choices() {
  const [done, setDone] = useState([true, false, false]);
  const count = done.filter(Boolean).length;
  return (
    <div className="lab-controls-panel">
      <CheckboxField
        label="All tasks"
        checked={count === done.length ? true : count ? "indeterminate" : false}
        onCheckedChange={(next) => setDone(done.map(() => next === true))}
      />
      {TASKS.map((task, i) => (
        <CheckboxField
          key={task}
          label={task}
          checked={done[i]}
          onCheckedChange={(next) => setDone(done.map((was, j) => (j === i ? next === true : was)))}
        />
      ))}
      <RadioGroup defaultValue="week" aria-label="Repeat">
        <RadioField value="day" label="Every day" />
        <RadioField value="week" label="Every week" />
        <RadioField value="month" label="Every month" />
      </RadioGroup>
    </div>
  );
}

function Pills() {
  return (
    <div className="lab-controls-panel">
      <SegmentedRadio defaultValue="list" aria-label="View">
        <SegmentedRadioItem value="list">List</SegmentedRadioItem>
        <SegmentedRadioItem value="board">Board</SegmentedRadioItem>
        <SegmentedRadioItem value="calendar">Calendar</SegmentedRadioItem>
      </SegmentedRadio>
      <PillCheckbox aria-label="Show">
        <PillCheckboxItem defaultChecked>Tasks</PillCheckboxItem>
        <PillCheckboxItem>Notes</PillCheckboxItem>
        <PillCheckboxItem>Files</PillCheckboxItem>
      </PillCheckbox>
    </div>
  );
}

function Sliders() {
  return (
    <div className="lab-controls-panel lab-controls-slider">
      <div className="lab-controls-stack">
        <Label>Upload quality</Label>
        <Slider defaultValue={[60]} showValue={(value) => `${value}%`} aria-label="Upload quality" />
      </div>
      <div className="lab-controls-stack">
        <Label>Working hours</Label>
        <Slider defaultValue={[9, 17]} min={0} max={24} showValue={(value) => `${value}:00`} aria-label="Working hours" />
      </div>
      <div className="lab-controls-stack">
        <Label>Priority, in steps</Label>
        <Slider defaultValue={[2]} min={1} max={5} step={1} showValue aria-label="Priority" />
      </div>
    </div>
  );
}

function Invite() {
  const [email, setEmail] = useState("sara@");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ email?: string; note?: string }>({});
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter an email like name@company.com.",
      note: note.trim() ? undefined : "Write a short note first.",
    };
    setErrors(next);
    setSent(!next.email && !next.note);
  };
  return (
    <form className="lab-controls-panel" onSubmit={submit} noValidate>
      <InputField
        label="Invite to workspace"
        placeholder="name@company.com"
        type="email"
        value={email}
        onChange={(event) => { setEmail(event.target.value); setErrors((was) => ({ ...was, email: undefined })); setSent(false); }}
        clearable
        clearLabel="Clear email"
        error={errors.email}
      />
      <TextareaField
        label="Note"
        size="sm"
        value={note}
        onChange={(event) => { setNote(event.target.value); setErrors((was) => ({ ...was, note: undefined })); setSent(false); }}
        error={errors.note}
      />
      <div className="lab-controls-row">
        <span className="lab-controls-status" role="status">{sent ? "Invite sent." : ""}</span>
        <Button type="submit">Send invite</Button>
      </div>
    </form>
  );
}

function Password() {
  return (
    <div className="lab-controls-panel">
      <InputField label="New password" type="password" defaultValue="tasks" revealable showStrengthMeter autoComplete="new-password" />
      <InputField label="Search notes" type="search" defaultValue="Meeting" clearable clearLabel="Clear search" />
    </div>
  );
}

function Amounts() {
  const [seats, setSeats] = useState<number | undefined>(9);
  return (
    <div className="lab-controls-panel">
      <NumberInputField label="Seats" stepper="inline" size="lg" min={1} max={500} value={seats} onChange={setSeats} />
      <NumberInputField label="Top up wallet" min={0} step={25} defaultValue={975} wheelEnabled />
    </div>
  );
}

function Code() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<"idle" | "wrong" | "right">("idle");
  return (
    <div className="lab-controls-panel" style={{ inlineSize: "fit-content" }}>
      <OtpInput
        label="Sign-in code"
        value={code}
        onChange={(next) => { setCode(next); setResult("idle"); }}
        onComplete={(next) => setResult(next === "123456" ? "right" : "wrong")}
        invalid={result === "wrong"}
        valid={result === "right"}
        size="sm"
      />
      <span className="lab-controls-status" role="status">
        {result === "wrong" ? "That code did not match. Try 123456." : result === "right" ? "Code accepted." : "The code is 123456."}
      </span>
      <div className="lab-controls-row lab-controls-row--start">
        <Button size="sm" variant="soft" onClick={() => { setCode("123456"); setResult("right"); }}>Fill the code</Button>
        <Button size="sm" variant="ghost" onClick={() => { setCode(""); setResult("idle"); }}>Clear</Button>
      </div>
    </div>
  );
}

function Tags() {
  const [tags, setTags] = useState(["design", "invoice", "urgent"]);
  return (
    <div className="lab-controls-panel">
      <div className="lab-controls-stack">
        <Label htmlFor="lab-tags">Labels on this task</Label>
        <TagInput id="lab-tags" value={tags} onChange={setTags} placeholder="Add a label" />
      </div>
    </div>
  );
}

function Phone() {
  const [number, setNumber] = useState<string | undefined>();
  return (
    <div className="lab-controls-panel">
      <div className="lab-controls-stack">
        <Label htmlFor="lab-phone">Phone number</Label>
        <PhoneInput
          id="lab-phone"
          label="Phone number"
          defaultCountry="de"
          preferredCountries={["de", "us", "ir"]}
          onChange={(next) => setNumber(next.isValid ? next.e164 ?? undefined : undefined)}
        />
      </div>
      <span className="lab-controls-status" role="status">{number ? `We will text ${number}.` : "Enter a full number."}</span>
    </div>
  );
}

export default function ControlsSection() {
  return (
    <>
      <Demo title="Switch" hint="Press and hold a knob, drag it past the end, then let go." spec="Down: quick spring, 190 ms, scale 1.26 by 1.12. In Liquid 1.53 by 1.39 and clear. Up: press spring, 340 ms. Travel: slide spring, 330 ms.">
        <Switches />
      </Demo>
      <Demo title="Checkbox and radio" hint="Check a task, then clear it. Pick another repeat." spec="Mark drawn on the quick spring, 190 ms, and lands on the press spring, 340 ms. Leaves in 100 ms.">
        <Choices />
      </Demo>
      <Demo title="Segments and pills" hint="Pick a view and watch the tile travel." spec="Slide spring, 330 ms, 90% there after 134 ms. Press scale 0.96, quick down, press spring up.">
        <Pills />
      </Demo>
      <Demo title="Slider" hint="Hold a thumb, throw it, or click far along the track." spec="Held scale 1.3 on the quick spring, clear in Liquid. Glides on the settle spring, 350 ms, and stretches up to 12%.">
        <Sliders />
      </Demo>
      <Demo title="Failed check" hint="Send the invite as it is, more than once. Then clear the email." spec="Shake: 0, -2, 2, -2, 2, 0 px in 200 ms. Clear button: bud spring, 400 ms, out in 110 ms.">
        <Invite />
      </Demo>
      <Demo title="Password and search" hint="Show the password, make it longer, then clear the search." spec="Icon and strength: press and settle springs. Clear: 110 ms out.">
        <Password />
      </Demo>
      <Demo title="Numbers" hint="Step up from 9, and add to 975." spec="Old digit out in 110 ms, new one on the press spring after 20 ms, 30 ms apart.">
        <Amounts />
      </Demo>
      <Demo title="Sign-in code" hint="Type any six digits, or paste 123456." spec="Digits land on the press spring, 16 ms apart when pasted. Accepted: a 4 px hop in 340 ms, 16 ms apart.">
        <Code />
      </Demo>
      <Demo title="Tags" hint="Add a tag with Enter, then remove the first one." spec="In: bud spring, 400 ms. The rest close the gap on the slide spring, 330 ms.">
        <Tags />
      </Demo>
      <Demo wide title="Calendar" hint="Turn the months back and forth, then open the date field." spec="New month from its own side, 32 px, settle spring, 350 ms. Old month out in 110 ms.">
        <div className="lab-controls-panel lab-controls-panel--fit"><Calendar aria-label="Due date" /></div>
        <div className="lab-controls-panel lab-controls-panel--fit">
          <DatePicker label="Due date" />
        </div>
      </Demo>
      <Demo title="Color" hint="Hold the color thumb and move it. Press a swatch." spec="Held thumb scale 1.35, swatch 0.9. Quick spring down, press spring back, 340 ms.">
        <ColorPicker defaultValue="#6366f1" aria-label="Label color" />
      </Demo>
      <Demo title="Phone number" hint="Open the country list, pick another one, then type a number." spec="Arrow: slide spring, 330 ms. New flag and code land on the press spring, 340 ms.">
        <Phone />
      </Demo>
    </>
  );
}
