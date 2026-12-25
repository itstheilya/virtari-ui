# Original documentation page

Source ID: `native/apps/example/src/pages/ButtonGroupPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import IconAlignCenter from "@tabler/icons-react-native/IconAlignCenter";
import IconAlignLeft from "@tabler/icons-react-native/IconAlignLeft";
import IconAlignRight from "@tabler/icons-react-native/IconAlignRight";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import { Button } from "@virtari-packages/native-button";
import { ButtonGroup } from "@virtari-packages/native-button-group";
import { Icon } from "@virtari-packages/native-icons";
import { Demo } from "../Demo";

export function ButtonGroupPage() {
  return (
    <>
      <Demo title="Separate" description="They wrap when they run out of room.">
        <ButtonGroup accessibilityLabel="Draft"><Button>Publish</Button><Button variant="soft">Save</Button><Button variant="ghost" color="contrast">Discard</Button></ButtonGroup>
      </Demo>
      <Demo title="Attached" description="One bar that presses as one body.">
        <ButtonGroup attached variant="outline" color="contrast" accessibilityLabel="Page"><Button>Back</Button><Button>Today</Button><Button>Next</Button></ButtonGroup>
        <ButtonGroup attached accessibilityLabel="Merge"><Button>Merge</Button><Button accessibilityLabel="More ways to merge"><Icon icon={IconChevronDown} /></Button></ButtonGroup>
        <ButtonGroup attached variant="soft" accessibilityLabel="Align">
          <Button accessibilityLabel="Left"><Icon icon={IconAlignLeft} directional /></Button><Button accessibilityLabel="Center"><Icon icon={IconAlignCenter} /></Button><Button accessibilityLabel="Right"><Icon icon={IconAlignRight} directional /></Button>
        </ButtonGroup>
      </Demo>
      <Demo title="Full width">
        <ButtonGroup fullWidth size="lg" accessibilityLabel="Answer"><Button variant="outline" color="contrast">Decline</Button><Button>Accept</Button></ButtonGroup>
        <ButtonGroup fullWidth attached variant="outline" accessibilityLabel="Zoom"><Button>Out</Button><Button>Fit</Button><Button>In</Button></ButtonGroup>
      </Demo>
      <Demo title="When it does not fit" description="Equal shares stack, and a joined bar becomes a column, once the labels would no longer fit side by side.">
        <ButtonGroup fullWidth accessibilityLabel="Subscription"><Button variant="outline" color="contrast">Keep my current plan</Button><Button>Upgrade to the yearly plan</Button></ButtonGroup>
        <ButtonGroup attached variant="outline" color="contrast" accessibilityLabel="Range"><Button>Last seven days</Button><Button>Last thirty days</Button><Button>This quarter</Button><Button>All time</Button></ButtonGroup>
      </Demo>
      <Demo title="Vertical">
        <ButtonGroup orientation="vertical" attached variant="outline" color="contrast" accessibilityLabel="Order"><Button>Move up</Button><Button>Move down</Button><Button>Remove</Button></ButtonGroup>
      </Demo>
      <Demo title="Disabled"><ButtonGroup disabled attached accessibilityLabel="Disabled"><Button>Approve</Button><Button>Reject</Button></ButtonGroup></Demo>
    </>
  );
}

```
