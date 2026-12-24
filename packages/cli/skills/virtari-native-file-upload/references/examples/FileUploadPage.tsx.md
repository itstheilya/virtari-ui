# Original documentation page

Source ID: `native/apps/example/src/pages/FileUploadPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useEffect, useRef, useState } from "react";
import IconCamera from "@tabler/icons-react-native/IconCamera";
import { Button } from "@virtari-packages/native-button";
import { FileUpload, type UploadFile } from "@virtari-packages/native-file-upload";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const picture = (from: string, to: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="88" height="88" fill="url(#g)"/></svg>`)}`;
// virtari-allow VDN001: drawn into a sample photo
const DUSK = "#7C3AED";
// virtari-allow VDN001: drawn into a sample photo
const SUN = "#F59E0B";
const photo: UploadFile = { uri: picture(DUSK, SUN), name: "sunset-over-the-harbour-final-edit-v2.jpg", type: "image/jpeg", size: 2_840_000 };
const report: UploadFile = { uri: "demo://report", name: "Quarterly report.pdf", type: "application/pdf", size: 812_000 };
const clip: UploadFile = { uri: "demo://clip", name: "walkthrough.mp4", type: "video/mp4", size: 48_200_000 };

interface Upload { progress: number; error?: string }

/** Stands in for a real upload: the first try of every file loses its connection. */
function useDemoUploads(files: UploadFile[]) {
  const [uploads, setUploads] = useState<Record<string, Upload>>({});
  const tries = useRef(new Map<string, number>());
  const timers = useRef(new Map<string, ReturnType<typeof setInterval>>());
  const start = (file: UploadFile) => {
    if (timers.current.has(file.uri)) return;
    const attempt = (tries.current.get(file.uri) ?? 0) + 1;
    tries.current.set(file.uri, attempt);
    let progress = 0;
    timers.current.set(file.uri, setInterval(() => {
      progress = Math.min(100, progress + 9);
      const lost = attempt === 1 && progress > 60;
      setUploads((now) => ({ ...now, [file.uri]: { progress, error: lost ? "Connection lost at 63%" : undefined } }));
      if (lost || progress === 100) stop(file);
    }, 160));
  };
  const stop = (file: UploadFile) => {
    clearInterval(timers.current.get(file.uri));
    timers.current.delete(file.uri);
  };
  useEffect(() => { files.filter((file) => !tries.current.has(file.uri)).forEach(start); });
  useEffect(() => { const running = timers.current; return () => running.forEach((timer) => clearInterval(timer)); }, []);
  return { uploads, start, stop };
}

export function FileUploadPage() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const { uploads, start, stop } = useDemoUploads(files);
  return (
    <>
      <Demo title="Attachments" description="Up to three images or PDFs, 5 MB each. The first try of each upload fails, so you can retry it.">
        <FileUpload.Root multiple maxFiles={3} maxSize={5 * 1024 * 1024} accept={{ "image/*": [], "application/pdf": [".pdf"] }} files={files} onFilesChange={setFiles}>
          <FileUpload.Trigger fullWidth />
          <FileUpload.Errors />
          {files.length ? (
            <FileUpload.List>
              {files.map((file) => {
                const { progress = 0, error } = uploads[file.uri] ?? {};
                return <FileUpload.Item key={file.uri} file={file} progress={progress} error={error} status={!error && progress === 100 ? "success" : undefined} onRetry={start} onRemove={stop} />;
              })}
            </FileUpload.List>
          ) : null}
        </FileUpload.Root>
      </Demo>
      <Demo title="Item states">
        <FileUpload.Root multiple defaultFiles={[photo, report, clip]}>
          <FileUpload.List>
            <FileUpload.Item file={photo} progress={42} />
            <FileUpload.Item file={report} status="success" />
            <FileUpload.Item file={clip} error="The server did not answer. Check your connection." onRetry={() => {}} />
            <FileUpload.Item file={{ ...report, uri: "demo://idle", name: "notes.zip", type: "application/zip" }} />
          </FileUpload.List>
        </FileUpload.Root>
      </Demo>
      <Demo title="Validation" description="This picker returns files that break the rules.">
        <FileUpload.Root multiple maxFiles={1} maxSize={1024 * 1024} accept="image/*" pick={async () => [photo, report, { ...photo, uri: `${photo.uri}#a`, name: "a.jpg", size: 9000 }, { ...photo, uri: `${photo.uri}#b`, name: "b.jpg", size: 9000 }]}>
          <FileUpload.Trigger variant="soft">Add broken files</FileUpload.Trigger>
          <FileUpload.Errors />
          <FileUpload.List />
        </FileUpload.Root>
      </Demo>
      <Demo title="Your own button" description="pick can open a camera or the photo library.">
        <FileUpload.Root pick={async () => [photo]}>
          <FileUpload.Trigger asChild><Button leftSection={<Icon icon={IconCamera} />}>Take a photo</Button></FileUpload.Trigger>
          <FileUpload.List />
        </FileUpload.Root>
      </Demo>
      <Demo title="Input">
        <Text size="2" tone="muted">A single row for forms.</Text>
        <FileUpload.Input accessibilityLabel="Contract" />
        <FileUpload.Input accessibilityLabel="Contract" defaultFiles={[report]} />
        <FileUpload.Input accessibilityLabel="Contract" invalid />
        <FileUpload.Input accessibilityLabel="Contract" disabled />
      </Demo>
    </>
  );
}

```
