/* The smallest Virtari app: a provider and a button. Measured by scripts/measure-bundle.mjs. */
import { registerRootComponent } from "expo";
import { VirtariProvider } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";

registerRootComponent(() => (
  <VirtariProvider>
    <Button onPress={() => {}}>Continue</Button>
  </VirtariProvider>
));
