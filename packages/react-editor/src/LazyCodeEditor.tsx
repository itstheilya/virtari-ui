import { useEffect, useState, type ComponentType } from "react";
import type { CodeEditorProps } from "@virtari-packages/react-code";

let Loaded: ComponentType<CodeEditorProps> | undefined;
let loading: Promise<void> | undefined;

function load() {
  loading ??= import("@virtari-packages/react-code").then(
    (module) => {
      Loaded = module.CodeEditor;
    },
    (error: unknown) => {
      // Let the next source view try again after a failed request.
      loading = undefined;
      throw error;
    },
  );
  return loading;
}

/**
 * The code editor of the source views. It is the largest part of the editor
 * and rich text never uses it, so it loads when a source view first opens and
 * renders at once from then on.
 */
export function LazyCodeEditor(props: CodeEditorProps) {
  const [, setLoaded] = useState(Loaded !== undefined);

  useEffect(() => {
    if (Loaded) {
      // Another view may have finished loading it since this one rendered.
      setLoaded(true);
      return;
    }
    let mounted = true;
    load().then(
      () => {
        if (mounted) setLoaded(true);
      },
      () => {},
    );
    return () => {
      mounted = false;
    };
  }, []);

  return Loaded ? <Loaded {...props} /> : null;
}
