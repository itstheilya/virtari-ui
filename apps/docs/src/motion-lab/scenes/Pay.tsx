import { useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHandle, DrawerHeader, DrawerTitle, DrawerTrigger } from "@virtari-packages/react-drawer";
import { IconCreditCard, IconLock } from "@virtari-packages/react-icons";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { toast } from "@virtari-packages/react-toast";
import { Scene } from "./Scene";

const ITEMS = [["Linen overshirt, sand", 68], ["Canvas tote", 24]] as const;
const SHIPPING = { standard: 6, express: 14 };
const money = (value: number) => `$${value.toFixed(2)}`;
const later = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** A checkout: choose delivery, open the sheet, pay, and get the answer as a toast. */
export function Pay() {
  const [speed, setSpeed] = useState<keyof typeof SHIPPING>("standard");
  const total = ITEMS.reduce((sum, [, price]) => sum + price, SHIPPING[speed]);
  const pay = () => toast.promise(() => later(1400), { loading: "Paying", success: `Paid ${money(total)}`, error: "Payment failed" });
  return (
    <Scene title="Pay in two taps" hint="Pick a delivery, then pay from the sheet.">
      <div className="lab-pay">
        <p className="lab-kicker">Your order</p>
        <p className="lab-pay__total">{money(total)}</p>
        <dl className="lab-lines">
          {ITEMS.map(([name, price]) => <div key={name}><dt>{name}</dt><dd>{money(price)}</dd></div>)}
          <div><dt>Delivery</dt><dd>{money(SHIPPING[speed])}</dd></div>
        </dl>
        <SegmentedControl fullWidth size="lg" value={speed} onValueChange={(next) => setSpeed(next as keyof typeof SHIPPING)} aria-label="Delivery">
          <SegmentedControlItem value="standard">Thursday</SegmentedControlItem>
          <SegmentedControlItem value="express">Tomorrow</SegmentedControlItem>
        </SegmentedControl>
        <Drawer>
          <DrawerTrigger asChild><Button size="xl" fullWidth>Pay {money(total)}</Button></DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerHandle />
              <DrawerTitle>Confirm payment</DrawerTitle>
              <DrawerDescription>Arrives {speed === "standard" ? "on Thursday" : "tomorrow"} at 12 Marlow Street.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <dl className="lab-lines">
                <div><dt><IconCreditCard size={18} aria-hidden /> Visa ending 4242</dt><dd>{money(total)}</dd></div>
              </dl>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose asChild><Button size="xl" fullWidth onClick={pay}><IconLock size={18} aria-hidden /> Pay now</Button></DrawerClose>
              <DrawerClose asChild><Button size="lg" variant="ghost" fullWidth>Not now</Button></DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </Scene>
  );
}
