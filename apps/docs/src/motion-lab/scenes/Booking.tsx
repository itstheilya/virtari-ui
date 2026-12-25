import { useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { Calendar, getLocalTimeZone, today, type DateValue } from "@virtari-packages/react-date-picker";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@virtari-packages/react-dialog";
import { SegmentedRadio, SegmentedRadioItem } from "@virtari-packages/react-radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { Scene } from "./Scene";

const zone = getLocalTimeZone();
const TIMES = ["18:00", "19:30", "21:00"];

/** A table booking: a day, a time, the party, and a dialog that repeats it back. */
export function Booking() {
  const [day, setDay] = useState<DateValue>(() => today(zone).add({ days: 2 }));
  const [time, setTime] = useState("19:30");
  const [guests, setGuests] = useState("2");
  const when = day.toDate(zone).toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });
  return (
    <Scene title="Book a table" hint="Choose a day and a time, then reserve.">
      <div className="lab-booking">
        <div className="lab-booking__day"><Calendar aria-label="Day" value={day} onChange={setDay} minValue={today(zone)} /></div>
        <div className="lab-booking__rest">
          <div>
            <p className="lab-kicker">Osteria Lume</p>
            <p className="lab-booking__when">{when}</p>
          </div>
          <SegmentedRadio value={time} onValueChange={setTime} aria-label="Time">
            {TIMES.map((slot) => <SegmentedRadioItem key={slot} value={slot}>{slot}</SegmentedRadioItem>)}
          </SegmentedRadio>
          <Select value={guests} onValueChange={setGuests}>
            <SelectTrigger size="lg" aria-label="Guests"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["1", "2", "3", "4", "5", "6"].map((count) => <SelectItem key={count} value={count}>{count === "1" ? "1 guest" : `${count} guests`}</SelectItem>)}
            </SelectContent>
          </Select>
          <Dialog>
            <DialogTrigger asChild><Button size="xl" fullWidth>Reserve</Button></DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle>Your table is held</DialogTitle>
                <DialogDescription>{when} at {time}, for {guests === "1" ? "one guest" : `${guests} guests`}. We keep it for 15 minutes.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild><Button variant="ghost">Change</Button></DialogClose>
                <DialogClose asChild><Button>Done</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </Scene>
  );
}
