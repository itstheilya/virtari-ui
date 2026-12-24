import { useState, type ReactNode } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger,
} from "@virtari-packages/react-alert-dialog";
import { Button } from "@virtari-packages/react-button";
import { Command, CommandDialog } from "@virtari-packages/react-command";
import {
  Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, type DialogAnimation,
} from "@virtari-packages/react-dialog";
import {
  Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHandle, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "@virtari-packages/react-drawer";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@virtari-packages/react-dropdown-menu";
import {
  IconBell, IconCalendar, IconCheck, IconCopy, IconFile, IconFolder, IconPlus, IconSearch, IconSettings, IconShare, IconStar, IconTrash, IconUsers,
} from "@virtari-packages/react-icons";
import { Input } from "@virtari-packages/react-input";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@virtari-packages/react-popover";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxOptions, ComboboxTrigger,
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue,
} from "@virtari-packages/react-select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@virtari-packages/react-tooltip";
import { Demo } from "../Demo";
import "./SurfacesSection.css";

const ICON = 16;

function TaskMenu({ label = "Task actions" }: { label?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="soft">{label}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem><IconCheck size={ICON} />Mark as done</DropdownMenuItem>
        <DropdownMenuItem><IconCalendar size={ICON} />Change due date</DropdownMenuItem>
        <DropdownMenuItem><IconCopy size={ICON} />Duplicate</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger><IconFolder size={ICON} />Move to board</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Product</DropdownMenuItem>
            <DropdownMenuItem>Marketing</DropdownMenuItem>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuItem disabled>Archive</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem><IconTrash size={ICON} />Delete task</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const TOOLS = [
  { label: "New note", icon: <IconPlus size={ICON} /> },
  { label: "Share", icon: <IconShare size={ICON} /> },
  { label: "Add to favourites", icon: <IconStar size={ICON} /> },
  { label: "Reminders", icon: <IconBell size={ICON} /> },
];

function Tooltips() {
  return (
    <TooltipProvider>
      <div className="lab-surfaces-row">
        {TOOLS.map(({ label, icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button variant="soft" iconOnly aria-label={label}>{icon}</Button>
            </TooltipTrigger>
            <TooltipContent arrow>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

function RenameDialog({ animation = "scale", children }: { animation?: DialogAnimation; children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="soft">{children}</Button></DialogTrigger>
      <DialogContent size="sm" animation={animation} showCloseButton>
        <DialogHeader>
          <DialogTitle>Rename board</DialogTitle>
          <DialogDescription>Everyone on the team will see the new name.</DialogDescription>
        </DialogHeader>
        <DialogBody><Input aria-label="Board name" defaultValue="Spring launch" /></DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
          <DialogClose asChild><Button>Save</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="soft">Delete file</Button></AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogTitle>Delete invoice-march.pdf?</AlertDialogTitle>
        <AlertDialogDescription>It goes to the trash and is removed after 30 days.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel asChild><Button variant="ghost">Keep file</Button></AlertDialogCancel>
          <AlertDialogAction asChild><Button variant="destructive">Delete</Button></AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const PAYMENTS = [
  ["Studio rent", "€ 850.00"], ["Cloud hosting", "€ 42.10"], ["Team lunch", "€ 63.50"], ["Domain renewal", "€ 14.00"],
  ["Stock photos", "€ 29.00"], ["Train to Utrecht", "€ 18.60"], ["Printer paper", "€ 11.25"], ["Design book", "€ 38.95"],
];

function WalletDrawer({ direction, children }: { direction: "bottom" | "right"; children: ReactNode }) {
  const bottom = direction === "bottom";
  return (
    <Drawer
      direction={direction}
      sizeMode="fixed"
      size={bottom ? "min(75vh, 34rem)" : "min(22rem, 90vw)"}
      openStates={bottom ? [{ id: "half", size: 0.6 }, { id: "full", size: 1 }] : undefined}
      defaultOpenState={bottom ? "half" : undefined}
    >
      <DrawerTrigger asChild><Button variant="soft">{children}</Button></DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerHandle />
          <DrawerTitle>Wallet</DrawerTitle>
          <DrawerDescription>Payments in December</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="lab-surfaces-list">
            {PAYMENTS.map(([name, amount]) => <li key={name}>{name}<span>{amount}</span></li>)}
          </ul>
        </DrawerBody>
        <DrawerFooter><DrawerClose asChild><Button>Done</Button></DrawerClose></DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function Palette() {
  const [open, setOpen] = useState(false);
  const item = (value: string, icon: ReactNode, shortcut?: string) => (
    <Command.Item value={value} leftSection={icon} shortcut={shortcut} onSelect={() => setOpen(false)}>{value}</Command.Item>
  );
  return (
    <>
      <Button variant="soft" onClick={() => setOpen(true)}><IconSearch size={ICON} />Search or run a command</Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search">
        <Command.Input placeholder="Search tasks, notes and files" />
        <Command.List>
          <Command.Empty>Nothing matches that search.</Command.Empty>
          <Command.Group heading="Recent">
            {item("Spring launch plan", <IconFile size={ICON} />)}
            {item("Invoice March", <IconFile size={ICON} />)}
            {item("Weekly review", <IconCalendar size={ICON} />)}
          </Command.Group>
          <Command.Group heading="Actions">
            {item("New task", <IconPlus size={ICON} />, "mod+n")}
            {item("Invite a teammate", <IconUsers size={ICON} />)}
            {item("Open settings", <IconSettings size={ICON} />)}
          </Command.Group>
        </Command.List>
      </CommandDialog>
    </>
  );
}

const PEOPLE = ["Ada Vermeer", "Bram de Wit", "Chloe Martin", "Daan Visser", "Elif Kaya", "Farid Nazari", "Greta Holm", "Hugo Silva", "Ines Lopez"]
  .map((label) => ({ value: label.toLowerCase().replace(" ", "-"), label }));
const INVOICES = Array.from({ length: 2000 }, (_, i) => ({ value: `inv-${i + 1}`, label: `Invoice ${String(i + 1).padStart(4, "0")}` }));

function PersonField() {
  const [people, setPeople] = useState<string[]>(["ada-vermeer"]);
  return (
    <div className="lab-surfaces-field">
      <Combobox items={PEOPLE} value={people} onValueChange={(next) => setPeople(next as string[])} multiple>
        <ComboboxTrigger aria-label="Assignees" placeholder="Assign to" />
        <ComboboxContent>
          <ComboboxInput placeholder="Search people" />
          <ComboboxList>
            <ComboboxOptions>{(item) => <ComboboxItem key={item.value} value={item.value}>{item.label}</ComboboxItem>}</ComboboxOptions>
            <ComboboxEmpty>No one by that name.</ComboboxEmpty>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

function InvoiceField() {
  const [invoice, setInvoice] = useState("");
  return (
    <div className="lab-surfaces-field">
      <Combobox items={INVOICES} value={invoice} onValueChange={(next) => setInvoice(next as string)} virtualized>
        <ComboboxTrigger aria-label="Invoice" placeholder="Pick one of 2,000 invoices" />
        <ComboboxContent>
          <ComboboxInput placeholder="Search invoices" />
          <ComboboxList>
            <ComboboxOptions>{(item) => <ComboboxItem key={item.value} value={item.value}>{item.label}</ComboboxItem>}</ComboboxOptions>
            <ComboboxEmpty>No invoice with that number.</ComboboxEmpty>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

const NOTES = [
  ["Launch notes", "The page goes live on Thursday. Copy is final and the images are in."],
  ["Budget", "We are 4 percent under plan. Hosting went up, printing went down."],
  ["Hiring", "Two talks next week. Send the assignment before Monday."],
  ["Support", "Most questions are about invoices. Add a link to the help page."],
  ["Travel", "Tickets to Utrecht are booked. The hotel is not."],
  ["Research", "Six people tried the new board. Five found the filter at once."],
];

export default function SurfacesSection() {
  return (
    <>
      <Demo title="Menu" hint="Open it, move over the rows, then open Move to board." spec="Grows from its button on the slide spring, in place by 150 ms. Rows 12 ms apart. Leaves in 120 ms.">
        <TaskMenu />
      </Demo>
      <Demo title="Popover" hint="Open it, then press the button again halfway." spec="Scale 0.88 and a 3 px blur, slide spring, in place by 150 ms. Leaves in 120 ms, and turns back from where it is.">
        <Popover>
          <PopoverTrigger asChild><Button variant="soft">Wallet balance</Button></PopoverTrigger>
          <PopoverContent>
            <div className="lab-surfaces-stack">
              <h4>Available now</h4>
              <div className="lab-surfaces-line"><span>Main account</span><b>€ 1,284.40</b></div>
              <div className="lab-surfaces-line"><span>Savings</span><b>€ 6,020.00</b></div>
              <PopoverClose asChild><Button size="sm">Done</Button></PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </Demo>
      <Demo title="Tooltip" hint="Rest on one button, then move along the row." spec="The first grows from its button at scale 0.8 in 190 ms. The next ones switch at once.">
        <Tooltips />
      </Demo>
      <Demo title="Dialog" hint="Open and close it, also quickly." spec="Glide spring 430 ms from scale 0.94, never past its size. Sinks to 0.97 in 140 ms.">
        <RenameDialog>Rename board</RenameDialog>
        <DeleteDialog />
      </Demo>
      <Demo title="Dialog presets" hint="Compare where each one comes from." spec="All glide, only bounce uses the press spring. They leave in 140 ms.">
        <RenameDialog animation="slide-up">Slide up</RenameDialog>
        <RenameDialog animation="slide-down">Slide down</RenameDialog>
        <RenameDialog animation="zoom">Zoom</RenameDialog>
        <RenameDialog animation="bounce">Bounce</RenameDialog>
        <RenameDialog animation="fade">Fade</RenameDialog>
      </Demo>
      <Demo title="Drawer" hint="Drag it by the header, flick it up or down, or catch it while it moves." spec="Opens on the glide spring, 430 ms. After a release it keeps the speed of your hand. Closes in at most 300 ms.">
        <WalletDrawer direction="bottom">From the bottom</WalletDrawer>
        <WalletDrawer direction="right">From the side</WalletDrawer>
      </Demo>
      <Demo title="Select" hint="Open it, then use the arrow keys." spec="Unrolls from the field and folds back in 120 ms. One highlight travels between rows, quick spring 190 ms.">
        <div className="lab-surfaces-field">
          <Select defaultValue="week">
            <SelectTrigger aria-label="Remind me"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Soon</SelectLabel>
                <SelectItem value="hour">In an hour</SelectItem>
                <SelectItem value="day">Tomorrow morning</SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Later</SelectLabel>
                <SelectItem value="week">Next week</SelectItem>
                <SelectItem value="month">Next month</SelectItem>
                <SelectItem value="never" disabled>Never</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </Demo>
      <Demo title="Combobox" hint="Pick a few people, type a name, or scroll the long list." spec="Rows come into focus only as the panel opens. While typing they appear at once.">
        <PersonField />
        <InvoiceField />
      </Demo>
      <Demo title="Command palette" hint="Open it, type, and use the arrow keys." spec="The field arrives first, the results open under it in 200 ms and follow the number of matches.">
        <Palette />
      </Demo>
      <Demo wide title="Over a busy page" hint="Open the panels over the text and check that you can still read them." spec="Glass: 24 px blur, 78 percent fill. Liquid: 14 px blur, 62 percent fill. Both have a lit rim.">
        <div className="lab-surfaces-page">
          <div className="lab-surfaces-row"><TaskMenu label="Note actions" /><RenameDialog>Rename</RenameDialog></div>
          {NOTES.map(([title, text]) => <div key={title}><b>{title}</b>{text}<i /></div>)}
        </div>
      </Demo>
    </>
  );
}
