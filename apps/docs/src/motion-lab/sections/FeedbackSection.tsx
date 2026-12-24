import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@virtari-packages/react-accordion";
import { Alert, AlertClose, AlertContent, AlertDescription, AlertIcon, AlertTitle } from "../../../../../packages/react-alert/src";
import { Avatar } from "@virtari-packages/react-avatar";
import { Button } from "@virtari-packages/react-button";
import { Carousel, CarouselSlide } from "@virtari-packages/react-carousel";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@virtari-packages/react-collapsible";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@virtari-packages/react-empty-state";
import { FileUpload } from "@virtari-packages/react-file-upload";
import { IconInbox, IconInfoCircle, IconTrash } from "@virtari-packages/react-icons";
import { CodeBlock } from "@virtari-packages/react-code";
import { ScrollArea } from "@virtari-packages/react-scroll-area";
import { Progress } from "@virtari-packages/react-progress";
import { Skeleton, SkeletonSwap } from "@virtari-packages/react-skeleton";
import { Spinner } from "@virtari-packages/react-spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@virtari-packages/react-table";
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineIndicator, TimelineItem, TimelineTitle } from "@virtari-packages/react-timeline";
import { toast, Toaster } from "@virtari-packages/react-toast";
import { TreeView, TreeViewItem } from "@virtari-packages/react-tree-view";
import { Demo } from "../Demo";
import "./FeedbackSection.css";

const later = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function FeedbackSection() {
  return (
    <>
      <AccordionDemo />
      <CollapsibleDemo />
      <ToastDemo />
      <CarouselDemo />
      <AutoplayDemo />
      <MarqueeDemo />
      <ProgressDemo />
      <SkeletonDemo />
      <UploadDemo />
      <TableDemo />
      <TreeDemo />
      <AlertDemo />
      <EmptyDemo />
      <WaitingDemo />
      <CodeDemo />
    </>
  );
}

function AccordionDemo() {
  return (
    <Demo title="Accordion" hint="Open a question, then press it again before it has finished." spec="Open: slide spring, 330 ms, 90% there in 134 ms. Words clear in 200 ms. Close: 190 ms, no bounce.">
      <div className="lab-feedback-stack lab-feedback-top lab-feedback-fixed" id="fb-accordion">
        <Accordion type="single" collapsible variant="separated" defaultValue="share">
          <AccordionItem value="share">
            <AccordionTrigger>Who can see my notes?</AccordionTrigger>
            <AccordionContent>Only you, until you share a note. People you invite see that note and nothing else.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="delete">
            <AccordionTrigger>Can I get a deleted file back?</AccordionTrigger>
            <AccordionContent>
              Yes, for 30 days. Open the bin, pick the file and restore it.
              <Accordion type="single" collapsible size="sm">
                <AccordionItem value="after">
                  <AccordionTrigger>And after 30 days?</AccordionTrigger>
                  <AccordionContent>It is removed for good. Export anything you want to keep.</AccordionContent>
                </AccordionItem>
              </Accordion>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </Demo>
  );
}

function CollapsibleDemo() {
  return (
    <Demo title="Collapsible" hint="Show the details, and watch the total below move along." spec="Open: settle spring, 350 ms, 90% there in 150 ms. Close: 190 ms. Turning round half way keeps the height.">
      <div className="lab-feedback-panel lab-feedback-top" id="fb-collapsible">
        <Collapsible>
          <div className="lab-feedback-row lab-feedback-spread">
            <strong>Invoice for March</strong>
            <CollapsibleTrigger asChild><Button size="sm" variant="soft">Details</Button></CollapsibleTrigger>
          </div>
          <CollapsibleContent>
            <p className="lab-feedback-text" style={{ paddingBlockStart: 12 }}>Team plan, 6 seats: €72.00</p>
            <p className="lab-feedback-text">Extra storage, 100 GB: €9.00</p>
            <p className="lab-feedback-text">Tax: €17.01</p>
          </CollapsibleContent>
        </Collapsible>
        <p style={{ paddingBlockStart: 12 }}>Total: €98.01</p>
      </div>
    </Demo>
  );
}

function ToastDemo() {
  const count = useRef(0);
  const save = () => {
    toast.promise(() => later(1600), { loading: "Saving note", success: "Note saved", error: "Note not saved" });
  };
  const archive = () => {
    count.current += 1;
    toast.undo(`Task ${count.current} archived`, "You can find it in the archive.", () => {});
  };
  return (
    <Demo title="Toast" hint="Add a few, hover the stack, then swipe one away, let it go half way or press Escape." spec="Arrive: from 0.8 on the press spring, 340 ms. Restack: settle spring, 350 ms. Leave: 130 ms, in place. Escape closes one.">
      <div className="lab-feedback-row lab-feedback-center">
      <Button onClick={archive}>Archive a task</Button>
      <Button variant="soft" onClick={save}>Save the note</Button>
      <Button variant="soft" color="danger" onClick={() => toast.error("Payment failed", "Your bank declined the card.")}>Pay the invoice</Button>
      <Button variant="ghost" onClick={() => toast.dismiss()}>Clear all</Button>
      </div>
      {/* Out of the stage, which keeps its contents on a layer of their own. */}
      {createPortal(<Toaster position="bottom-right" />, document.body)}
    </Demo>
  );
}

const TIPS = [
  ["Plan the week", "Drag tasks onto a day."],
  ["Write it down", "Notes save as you type."],
  ["Keep files close", "Attach them to a task."],
  ["Watch your budget", "Set a limit for each wallet."],
];

function CarouselDemo() {
  return (
    <Demo title="Carousel" hint="Drag slowly and look at the dots, then flick. Pull past the last slide." spec="Release: glide spring from the speed of your finger, 430 ms, 90% there in 231 ms. Dot: 330 ms.">
      <div style={{ inlineSize: "min(100%, 420px)" }} id="fb-carousel">
        <Carousel pagination navigation variant="inside" size="sm" spaceBetween={12}>
          {TIPS.map(([title, text], i) => (
            <CarouselSlide key={title}>
              <div className="lab-feedback-slide" data-tone={i}><strong>{title}</strong><span>{text}</span></div>
            </CarouselSlide>
          ))}
        </Carousel>
      </div>
    </Demo>
  );
}

function AutoplayDemo() {
  return (
    <Demo title="Slides that move by themselves" hint="Pause them with the button, or hold them by hovering." spec="One slide every 3 s. Hover and keyboard focus wait. Off with reduced motion.">
      <div style={{ inlineSize: "min(100%, 420px)" }} id="fb-autoplay">
        <Carousel autoplay pagination loop variant="inside" size="sm" spaceBetween={12} pauseLabel="Pause the tips" playLabel="Play the tips">
          {TIPS.map(([title, text], i) => (
            <CarouselSlide key={title}>
              <div className="lab-feedback-slide" data-tone={i}><strong>{title}</strong><span>{text}</span></div>
            </CarouselSlide>
          ))}
        </Carousel>
      </div>
    </Demo>
  );
}

const PLACES = ["Lisbon", "Berlin", "Oslo", "Toronto", "Seoul", "Lima", "Nairobi", "Perth"];

function MarqueeDemo() {
  return (
    <Demo title="Moving strip" hint="Stop it with the button. It also waits while you hover it." spec="24 s for one round. With reduced motion it stands still and scrolls by hand.">
      <div style={{ inlineSize: "min(100%, 420px)" }} id="fb-marquee">
        <ScrollArea marquee mask orientation="horizontal" marqueeDuration={24} marqueePauseLabel="Stop the strip" marqueePlayLabel="Move the strip">
          {PLACES.map((place) => <span key={place} className="lab-feedback-place">{place}</span>)}
        </ScrollArea>
      </div>
    </Demo>
  );
}

const SAMPLE = `const total = items
  .filter((item) => item.paid)
  .reduce((sum, item) => sum + item.price, 0);`;

function CodeDemo() {
  return (
    <Demo wide title="Code" hint="Copy it. In Liquid the frame and the header are glass, the code stays calm." spec="Color and focus: 100 ms. Nothing moves.">
      <div style={{ inlineSize: "100%" }} id="fb-code">
        <CodeBlock renderer="static" language="ts" filename="total.ts" code={SAMPLE} showLineNumbers />
      </div>
    </Demo>
  );
}

function ProgressDemo() {
  const [value, setValue] = useState(32);
  return (
    <Demo title="Progress" hint="Change the value, quickly too." spec="Glide spring, 430 ms, 90% there in 231 ms. Never passes the value or 100%.">
      <div className="lab-feedback-stack" id="fb-progress">
        <span className="lab-feedback-figure">{value} of 100 GB</span>
        <Progress value={value} size="lg" aria-label="Storage used" />
        <div className="lab-feedback-row">
          <Button size="sm" variant="soft" onClick={() => setValue((v) => Math.max(0, v - 25))}>Remove 25 GB</Button>
          <Button size="sm" variant="soft" onClick={() => setValue((v) => Math.min(100, v + 25))}>Add 25 GB</Button>
        </div>
      </div>
    </Demo>
  );
}

function SkeletonDemo() {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [loading]);
  return (
    <Demo title="Skeleton to content" hint="Reload the task. Nothing around it moves." spec="Placeholder out: 150 ms. Content in: 200 ms from a 2 px blur, on top of it.">
      <div className="lab-feedback-panel" id="fb-skeleton">
        <SkeletonSwap
          loading={loading}
          placeholder={
            <div className="lab-feedback-task">
              <Skeleton circle width={40} height={40} />
              <Skeleton width="55%" />
              <div className="lab-feedback-lines"><Skeleton height={14} /><Skeleton height={14} width="70%" style={{ marginBlockStart: 8 }} /></div>
            </div>
          }
        >
          <div className="lab-feedback-task">
            <Avatar fallback="SK" />
            <strong>Review the contract</strong>
            <p className="lab-feedback-text">Sara needs your comments by Thursday. The draft is in the shared folder.</p>
          </div>
        </SkeletonSwap>
        <Button size="sm" variant="soft" disabled={loading} onClick={() => setLoading(true)}>Reload</Button>
      </div>
    </Demo>
  );
}

const NAMES = ["Contract.pdf", "Budget.xlsx", "Team photo.jpg", "Meeting notes.txt"];

function UploadDemo() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const next = useRef(0);
  const busy = files.some((file) => (progress[file.name] ?? 0) < 100);

  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => {
      setProgress((all) => Object.fromEntries(files.map((file) => [file.name, Math.min(100, (all[file.name] ?? 0) + 9 + Math.random() * 14)])));
    }, 220);
    return () => clearInterval(timer);
  }, [busy, files]);

  const add = () => {
    const n = next.current++;
    const name = NAMES[n % NAMES.length].replace(".", n < NAMES.length ? "." : ` ${n + 1}.`);
    setFiles((all) => [...all, new File([new Uint8Array(24_000 * (n + 1))], name)]);
  };

  return (
    <Demo title="File upload" hint="Add files, wait for the tick, then remove the first one." spec="Row in: settle spring. Bar to tick: after 280 ms, press spring, 340 ms. Row out: 150 ms.">
      <div className="lab-feedback-stack lab-feedback-top" id="fb-upload">
        <FileUpload.Root multiple files={files} onFilesChange={setFiles}>
          <FileUpload.Dropzone>Drop files here</FileUpload.Dropzone>
          <Button size="sm" variant="soft" onClick={add}>Add a sample file</Button>
          <FileUpload.List>
            {files.map((file) => (
              <FileUpload.Item key={file.name} file={file} progress={progress[file.name] ?? 0}>
                <FileUpload.Item.Name />
                <FileUpload.Item.Progress />
                <FileUpload.Item.Remove />
              </FileUpload.Item>
            ))}
          </FileUpload.List>
        </FileUpload.Root>
      </div>
    </Demo>
  );
}

const PAYMENTS = [
  { id: 1, name: "Studio rent", amount: 840 },
  { id: 2, name: "Coffee beans", amount: 26 },
  { id: 3, name: "Train tickets", amount: 58 },
];

function TableDemo() {
  const [rows, setRows] = useState(PAYMENTS);
  const next = useRef(4);
  const add = () => {
    const id = next.current++;
    setRows((all) => [{ id, name: `New payment ${id}`, amount: 10 + ((id * 37) % 90) }, ...all]);
  };
  return (
    <Demo wide title="Table rows" hint="Add a payment, remove one, or sort by amount." spec="Rows travel on the settle spring. A removed row fades in 150 ms.">
      <div style={{ inlineSize: "100%" }} className="lab-feedback-top" id="fb-table">
        <div className="lab-feedback-row" style={{ paddingBlockEnd: 12 }}>
          <Button size="sm" onClick={add}>Add a payment</Button>
          <Button size="sm" variant="soft" onClick={() => setRows((all) => [...all].sort((a, b) => b.amount - a.amount))}>Sort by amount</Button>
        </div>
        <Table animateRows size="sm" headerCase="sentence" aria-label="Payments">
          <TableHeader><TableRow><TableHead>Payment</TableHead><TableHead numeric>Amount</TableHead><TableHead align="end">Remove</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.name}</TableCell>
                <TableCell numeric>€{row.amount}.00</TableCell>
                <TableCell align="end">
                  <Button size="xs" variant="ghost" aria-label={`Remove ${row.name}`} onClick={() => setRows((all) => all.filter((r) => r.id !== row.id))}><IconTrash size={16} aria-hidden /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Demo>
  );
}

function TreeDemo() {
  return (
    <Demo title="Tree view" hint="Open and close folders, or use the arrow keys." spec="Branch: settle spring, 350 ms. Arrow: press spring, 340 ms. Close: 190 ms.">
      <div className="lab-feedback-panel lab-feedback-top" style={{ minBlockSize: 280 }} id="fb-tree">
        <TreeView aria-label="Files" defaultExpandedIds={["work"]}>
          <TreeViewItem id="work" label="Work">
            <TreeViewItem id="contracts" label="Contracts">
              <TreeViewItem id="lease" label="Lease 2026.pdf" />
              <TreeViewItem id="nda" label="NDA.pdf" />
            </TreeViewItem>
            <TreeViewItem id="budget" label="Budget.xlsx" />
          </TreeViewItem>
          <TreeViewItem id="photos" label="Photos">
            <TreeViewItem id="lisbon" label="Lisbon" />
            <TreeViewItem id="garden" label="Garden" />
          </TreeViewItem>
        </TreeView>
      </div>
    </Demo>
  );
}

function AlertDemo() {
  const [open, setOpen] = useState(true);
  return (
    <Demo title="Alert" hint="Dismiss it and bring it back." spec="Open: settle spring, 350 ms. Close: 190 ms. What is below moves with it.">
      <div className="lab-feedback-stack lab-feedback-top" id="fb-alert">
        <Alert open={open} variant="warning">
          <AlertIcon><IconInfoCircle /></AlertIcon>
          <AlertContent>
            <AlertTitle>Your trial ends in 3 days</AlertTitle>
            <AlertDescription>Choose a plan to keep your shared files.</AlertDescription>
          </AlertContent>
          <AlertClose onClick={() => setOpen(false)} />
        </Alert>
        <div className="lab-feedback-panel" style={{ inlineSize: "100%" }}>
          <div className="lab-feedback-row lab-feedback-spread"><strong>Files</strong><Button size="sm" variant="soft" onClick={() => setOpen((v) => !v)}>{open ? "Hide the alert" : "Show the alert"}</Button></div>
        </div>
      </div>
    </Demo>
  );
}

function EmptyDemo() {
  const [messages, setMessages] = useState(2);
  return (
    <Demo title="Empty state" hint="Clear the inbox." spec="Plays once. Icon: press spring from 0.8. Text and button follow 25 ms apart, all there in 425 ms.">
      <div className="lab-feedback-panel" id="fb-empty" style={{ minBlockSize: 270 }}>
        {messages > 0 ? (
          <div className="lab-feedback-stack">
            <strong>{messages} messages</strong>
            <p className="lab-feedback-text">Sara shared a note with you.</p>
            <p className="lab-feedback-text">Your invoice for March is ready.</p>
            <Button size="sm" onClick={() => setMessages(0)}>Clear the inbox</Button>
          </div>
        ) : (
          <EmptyState size="sm">
            <EmptyStateIcon><IconInbox /></EmptyStateIcon>
            <EmptyStateTitle>Nothing to read</EmptyStateTitle>
            <EmptyStateDescription>New messages show up here.</EmptyStateDescription>
            <EmptyStateActions><Button size="sm" variant="soft" onClick={() => setMessages(2)}>Bring them back</Button></EmptyStateActions>
          </EmptyState>
        )}
      </div>
    </Demo>
  );
}

function WaitingDemo() {
  return (
    <Demo wide title="Waiting" hint="Turn on reduced motion in your system: these stop moving and breathe instead." spec="Reduced motion: opacity only, one breath every 2.4 s.">
      <div className="lab-feedback-panel" id="fb-waiting">
        <div className="lab-feedback-stack">
          <div className="lab-feedback-row">
            {(["ring", "segments", "dots", "bars", "ripple", "orbit"] as const).map((variant) => <Spinner key={variant} variant={variant} label={`Loading, ${variant}`} />)}
          </div>
          <Progress value={null} aria-label="Importing files" />
          <Skeleton />
        </div>
      </div>
      <div className="lab-feedback-panel">
        <Timeline>
          <TimelineItem status="complete">
            <TimelineIndicator /><TimelineConnector />
            <TimelineContent><TimelineTitle>Files received</TimelineTitle></TimelineContent>
          </TimelineItem>
          <TimelineItem status="active" effect="pulse">
            <TimelineIndicator />
            <TimelineContent><TimelineTitle>Checking the contract</TimelineTitle><TimelineDescription>Usually takes a minute.</TimelineDescription></TimelineContent>
          </TimelineItem>
        </Timeline>
      </div>
    </Demo>
  );
}
