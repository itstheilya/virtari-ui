# Original documentation page

Source ID: `native/apps/example/src/pages/StepperPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconTruck from "@tabler/icons-react-native/IconTruck";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Stepper, StepperStep, type StepperTone, type StepperVariant } from "@virtari-packages/native-stepper";
import { Demo, DemoRow } from "../Demo";

const VARIANTS: StepperVariant[] = ["default", "soft", "outlined", "minimal", "cards"];
const TONES: StepperTone[] = ["neutral", "success", "warning", "danger", "info", "accent"];

export function StepperPage() {
  const theme = useTheme();
  const [step, setStep] = useState(1);
  return (
    <>
      <Demo title="Checkout" description="Progress crosses the steps in order: a line fills, then the step at its end lights up.">
        <Stepper activeStep={step} orientation="vertical" testID="checkout">
          <StepperStep label="Cart" description="3 items" />
          <StepperStep label="Shipping" description="Address and delivery" indicator={step > 1 ? undefined : <Icon icon={IconTruck} />} />
          <StepperStep label="Payment" description="Card or wallet" />
          <StepperStep label="Review" description="Check and place the order" />
        </Stepper>
        <DemoRow>
          <Button variant="outline" disabled={step === 0} onPress={() => setStep(step - 1)}>Back</Button>
          <Button disabled={step === 4} onPress={() => setStep(step + 1)}>{step >= 3 ? "Place order" : "Continue"}</Button>
          <Button variant="ghost" onPress={() => setStep(step === 0 ? 4 : 0)}>{step === 0 ? "Finish all" : "Start over"}</Button>
        </DemoRow>
      </Demo>
      <Demo title="Horizontal">
        <Stepper activeStep={Math.min(step, 2)}>
          <StepperStep label="Details" />
          <StepperStep label="Verify" description="Code by SMS" />
          <StepperStep label="Done" />
        </Stepper>
      </Demo>
      <Demo title="Many steps" description="collapseAt turns it vertical when its own width is too narrow for the labels.">
        <Stepper activeStep={2} collapseAt={480} accessibilityLabel="Onboarding">
          {["Account", "Company", "Team", "Billing", "Import", "Launch"].map((label) => <StepperStep key={label} label={label} />)}
        </Stepper>
      </Demo>
      <Demo title="Variants">
        <View style={{ gap: theme.space[6] }}>
          {VARIANTS.map((variant) => (
            <Stepper key={variant} variant={variant} activeStep={1}>
              <StepperStep label={variant} />
              <StepperStep label="Current" />
              <StepperStep label="Next" />
            </Stepper>
          ))}
        </View>
      </Demo>
      <Demo title="Tones, sizes and a dashed line">
        <View style={{ gap: theme.space[6] }}>
          {TONES.map((tone, index) => (
            <Stepper key={tone} tone={tone} size={index % 3 === 0 ? "sm" : index % 3 === 1 ? "md" : "lg"} line={index % 2 ? "dashed" : "solid"} activeStep={1}>
              <StepperStep label={tone} />
              <StepperStep label="Current" />
              <StepperStep label="Next" />
            </Stepper>
          ))}
        </View>
      </Demo>
      <Demo title="An error" description="The failed step shows a cross and says so to a screen reader.">
        <Stepper activeStep={1} orientation="vertical" variant="cards">
          <StepperStep label="Upload" description="invoice-march.pdf" />
          <StepperStep label="Scan" description="The file could not be read." status="error" />
          <StepperStep label="Confirm" />
        </Stepper>
      </Demo>
    </>
  );
}

```
